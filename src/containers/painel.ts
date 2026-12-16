import { COLETAS } from "../configs/cenario.ts";
import type { Expectativa, Fonte, Indicador, Repositorio } from "../domain/tipos.ts";
import { coletar } from "../services/coletor.ts";
import { consultarOperacao } from "../services/consulta-operacao.ts";
import { consultar } from "../services/consulta.ts";
import { fonteExemplos } from "../services/fonte-exemplos.ts";
import { criarRepositorioPglite } from "../services/repositorio-pglite.ts";

export type Painel = ReturnType<typeof montarPainel>;

/** Liga a fonte e o banco à coleta e à consulta. Trocar de ambiente é trocar os dois argumentos. */
export function montarPainel(fonte: Fonte, repositorio: Repositorio) {
  return {
    coletar: (indicador: Indicador, dataColeta: string) =>
      coletar(fonte, repositorio, indicador, dataColeta),
    consultar: (esperadas: Expectativa[]) => consultar(repositorio, esperadas),
    consultarOperacao: (esperadas: Expectativa[]) => consultarOperacao(repositorio, esperadas),
    encerrar: () => repositorio.encerrar(),
  };
}

/** Ambiente local: respostas do anexo e banco em memória. */
export async function criarPainelLocal() {
  return montarPainel(fonteExemplos, await criarRepositorioPglite());
}

/** Executa as coletas do dia 1 e do dia 2, na ordem do case. */
export async function processarCenario(painel: Painel): Promise<void> {
  for (const { indicador, dataColeta } of COLETAS) await painel.coletar(indicador, dataColeta);
}
