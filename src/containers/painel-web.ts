import { FIM_DO_DIA_2 } from "../configs/cenario.ts";
import type { SituacaoSerie } from "../domain/tipos.ts";
import { criarPainelLocal, processarCenario, type Painel } from "./painel.ts";

// O Next.js pode carregar a inicialização e a página em cópias separadas deste módulo.
// O globalThis é o mesmo para as duas.
const servidor = globalThis as typeof globalThis & { painelDoCase?: Painel };

/** Processa o cenário uma vez, quando o servidor inicia. Só a execução local precisa disso. */
export async function prepararPainelWeb(criar: () => Promise<Painel> = criarPainelLocal): Promise<void> {
  const painel = await criar();
  await processarCenario(painel);
  servidor.painelDoCase = painel;
}

/** É o único acesso da página aos dados: só lê o que já foi gravado. */
export async function consultarFimDoDia2(): Promise<SituacaoSerie[]> {
  if (!servidor.painelDoCase) throw new Error("O cenário do case não foi preparado");
  return servidor.painelDoCase.consultar(FIM_DO_DIA_2.esperadas);
}
