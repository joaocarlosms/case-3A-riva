import { COLETAS, FIM_DO_DIA_2 } from "../configs/cenario.ts";
import type { Fonte, Repositorio } from "../domain/tipos.ts";
import type { Registrar } from "../services/registro.ts";
import { montarPainel } from "./painel.ts";

/**
 * Uma execução do agendador: repete as três coletas do case, porque a fonte só tem esses dias.
 * A falha da fonte fica registrada e não é erro. Erro é não conseguir gravar.
 */
export async function executarColeta(
  fonte: Fonte,
  repositorio: Repositorio,
  registrar: Registrar,
): Promise<void> {
  const painel = montarPainel(fonte, repositorio, registrar);
  const erros: string[] = [];
  for (const { indicador, dataColeta } of COLETAS) {
    try {
      await painel.coletar(indicador, dataColeta);
    } catch (erro) {
      erros.push((erro as Error).message);
    }
  }
  if (erros.length > 0) {
    throw new Error(`${erros.length} de ${COLETAS.length} coletas não foram gravadas: ${erros.join("; ")}`);
  }
  await painel.registrarAlertas(FIM_DO_DIA_2.esperadas);
}
