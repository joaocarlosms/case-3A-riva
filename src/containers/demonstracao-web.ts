import { percorrerRoteiro, type Momento } from "./demonstracao.ts";

// Como em painel-web.ts: a inicialização e a página podem usar cópias separadas deste módulo.
const servidor = globalThis as typeof globalThis & { momentosDaDemonstracao?: Momento[] };

/** Roda uma vez, quando o servidor inicia. Uma falha aqui só afeta a página de demonstração. */
export async function iniciarDemonstracao(
  percorrer: () => Promise<Momento[]> = percorrerRoteiro,
): Promise<void> {
  servidor.momentosDaDemonstracao = undefined;
  try {
    servidor.momentosDaDemonstracao = await percorrer();
  } catch (erro) {
    console.error("Falha ao preparar a demonstração. O restante do painel não foi afetado.", erro);
  }
}

/** Só lê o que foi calculado na inicialização. */
export async function consultarDemonstracao(): Promise<Momento[]> {
  if (!servidor.momentosDaDemonstracao) throw new Error("A demonstração não foi preparada");
  return servidor.momentosDaDemonstracao;
}
