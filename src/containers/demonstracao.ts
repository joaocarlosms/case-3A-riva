import { AVISO, textoDaExecucao, textoDoInicio } from "../common/utils/texto-demonstracao.ts";
import { PASSOS, PONTO_DE_PARTIDA } from "../configs/demonstracao.ts";
import type { Fonte, Repositorio, RespostaFonte, ResultadoExecucao } from "../domain/tipos.ts";
import { fonteExemplos } from "../services/fonte-exemplos.ts";
import { criarRepositorioMemoria } from "../services/repositorio-memoria.ts";
import { montarPainel } from "./painel.ts";

export interface Momento {
  /** `null` no ponto de partida. */
  hora: string | null;
  resultado: ResultadoExecucao;
}

/** Coletor e regras são os do painel. A fonte, os horários e o armazenamento são simulados. */
export async function percorrerRoteiro(
  repositorio: Repositorio = criarRepositorioMemoria(),
): Promise<Momento[]> {
  const { indicador, dataColeta } = PONTO_DE_PARTIDA;
  const respostaDoAnexo = await fonteExemplos.buscar(indicador, dataColeta);
  const fonte = fonteDoRoteiro([respostaDoAnexo, ...PASSOS.map((passo) => passo.resposta)]);
  const painel = montarPainel(fonte, repositorio);

  try {
    const momentos: Momento[] = [{ hora: null, resultado: await painel.executar(PONTO_DE_PARTIDA) }];
    for (const { hora, esperada } of PASSOS) {
      momentos.push({ hora, resultado: await painel.executar(esperada) });
    }
    return momentos;
  } finally {
    await painel.encerrar();
  }
}

/** A saída do comando de terminal. */
export async function demonstrar(): Promise<string> {
  const textos = (await percorrerRoteiro()).map(({ hora, resultado }) =>
    hora === null ? textoDoInicio(resultado) : textoDaExecucao(hora, resultado),
  );
  return [AVISO, ...textos].join("\n\n");
}

/** Entrega as respostas na ordem, uma por coleta. */
function fonteDoRoteiro(respostas: RespostaFonte[]): Fonte {
  const fila = respostas.values();
  return {
    async buscar() {
      const { value, done } = fila.next();
      if (done) throw new Error("O roteiro da demonstração acabou");
      return value;
    },
  };
}
