import { FIM_DO_DIA_2 } from "../configs/cenario.ts";
import type { SituacaoSerie } from "../domain/tipos.ts";
import type { SituacaoOperacao } from "../services/consulta-operacao.ts";
import { registrarNoLog } from "../services/registro.ts";
import { criarPainelLocal, processarCenario, type Painel } from "./painel.ts";

// O Next.js pode carregar a inicialização e a página em cópias separadas deste módulo.
// O globalThis é o mesmo para as duas.
const servidor = globalThis as typeof globalThis & { painelDoCase?: Painel };

/** Processa o cenário uma vez, quando o servidor inicia. Só a execução local precisa disso. */
export async function prepararPainelWeb(
  criar: () => Promise<Painel> = () => criarPainelLocal(registrarNoLog),
): Promise<void> {
  servidor.painelDoCase = undefined;
  const painel = await criar();
  await processarCenario(painel);
  await painel.registrarAlertas(FIM_DO_DIA_2.esperadas);
  servidor.painelDoCase = painel;
}

/** Uma falha na preparação não derruba o servidor: a página avisa que a consulta está indisponível. */
export async function iniciarServidor(criar?: () => Promise<Painel>): Promise<void> {
  try {
    await prepararPainelWeb(criar);
    console.log("Cenário do case preparado");
  } catch (erro) {
    console.error("Falha ao preparar o cenário. Corrija a causa e reinicie o servidor.", erro);
  }
}

// As páginas só têm acesso às funções abaixo, que leem o que já foi gravado.

export async function consultarFimDoDia2(): Promise<SituacaoSerie[]> {
  return painelPreparado().consultar(FIM_DO_DIA_2.esperadas);
}

export async function consultarOperacaoDoDia2(): Promise<SituacaoOperacao> {
  return painelPreparado().consultarOperacao(FIM_DO_DIA_2.esperadas);
}

function painelPreparado(): Painel {
  if (!servidor.painelDoCase) throw new Error("O cenário do case não foi preparado");
  return servidor.painelDoCase;
}
