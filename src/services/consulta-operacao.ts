import { alertasAbertos } from "../domain/alertas.ts";
import type { Alerta, Expectativa, RegistroColeta, Repositorio } from "../domain/tipos.ts";
import { consultar } from "./consulta.ts";

export interface SituacaoOperacao {
  alertas: Alerta[];
  coletas: RegistroColeta[];
}

/** Lê apenas o que está gravado, como a consulta do comercial. */
export async function consultarOperacao(
  repositorio: Repositorio,
  esperadas: Expectativa[],
): Promise<SituacaoOperacao> {
  const situacoes = await consultar(repositorio, esperadas);
  const coletas = await repositorio.listarColetas();
  const observacoes = [];
  for (const { indicador } of esperadas) observacoes.push(...(await repositorio.listarObservacoes(indicador)));

  return { alertas: alertasAbertos(situacoes, coletas, observacoes), coletas };
}
