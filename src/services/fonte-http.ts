import type { Fonte, RespostaFonte } from "../domain/tipos.ts";

const LIMITE_BYTES = 1_000_000;

interface Opcoes {
  prazoMs?: number;
  /** Espera antes de cada nova tentativa. Duas esperas são três tentativas. */
  esperasMs?: number[];
}

/** Chama a API da fonte, no contrato do anexo. Só repete o que pode se resolver sozinho: rede, 429 e 5xx. */
export function criarFonteHttp(
  endereco: string,
  { prazoMs = 10_000, esperasMs = [1_000, 2_000] }: Opcoes = {},
): Fonte {
  return {
    async buscar(indicador, dataColeta) {
      const url = new URL(`/v1/series/${indicador}/observacoes?dataColeta=${dataColeta}`, endereco);
      let resposta = await tentar(url, prazoMs);
      for (const espera of esperasMs) {
        if (!temporaria(resposta)) break;
        await new Promise((continuar) => setTimeout(continuar, espera));
        resposta = await tentar(url, prazoMs);
      }
      return resposta;
    },
  };
}

async function tentar(url: URL, prazoMs: number): Promise<RespostaFonte> {
  try {
    const resposta = await fetch(url, { signal: AbortSignal.timeout(prazoMs), redirect: "manual" });
    return { statusHttp: resposta.status, corpo: await lerJson(resposta) };
  } catch {
    // Sem resposta completa: a fonte está indisponível para quem coleta.
    return { statusHttp: 503, corpo: null };
  }
}

/** `null` para o que não é JSON ou passa do limite: as regras tratam como fora do contrato. */
async function lerJson(resposta: Response): Promise<unknown> {
  const partes: Uint8Array[] = [];
  let tamanho = 0;
  const leitor = resposta.body?.getReader();
  for (let parte = await leitor?.read(); parte?.value; parte = await leitor?.read()) {
    tamanho += parte.value.length;
    if (tamanho > LIMITE_BYTES) {
      await leitor?.cancel();
      return null;
    }
    partes.push(parte.value);
  }
  try {
    return JSON.parse(Buffer.concat(partes).toString("utf8"));
  } catch {
    return null;
  }
}

function temporaria({ statusHttp }: RespostaFonte): boolean {
  return statusHttp === 429 || statusHttp >= 500;
}
