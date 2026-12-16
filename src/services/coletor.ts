import { processarColeta } from "../domain/coleta.ts";
import type { Fonte, Indicador, Repositorio } from "../domain/tipos.ts";
import { eventoDeColeta, type Registrar } from "./registro.ts";

/** Busca na fonte, aplica as regras e grava o resultado, inclusive quando a fonte falha. */
export async function coletar(
  fonte: Fonte,
  repositorio: Repositorio,
  indicador: Indicador,
  dataColeta: string,
  registrar?: Registrar,
): Promise<void> {
  const resposta = await fonte.buscar(indicador, dataColeta);
  const gravadas = await repositorio.listarObservacoes(indicador);
  const { registro, novas } = processarColeta(gravadas, indicador, dataColeta, resposta);
  await repositorio.gravarColeta(registro, novas);
  registrar?.(eventoDeColeta(registro));
}
