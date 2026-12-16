import { situacaoDaSerie } from "../domain/situacao.ts";
import type { Expectativa, Repositorio, SituacaoSerie } from "../domain/tipos.ts";

/** Lê apenas o que está gravado. Não recebe a fonte, então não tem como chamá-la. */
export async function consultar(
  repositorio: Repositorio,
  esperadas: Expectativa[],
): Promise<SituacaoSerie[]> {
  const situacoes: SituacaoSerie[] = [];
  for (const esperada of esperadas) {
    const observacoes = await repositorio.listarObservacoes(esperada.indicador);
    const coleta = await repositorio.coletaMaisRecente(esperada.indicador, esperada.dataColeta);
    situacoes.push(situacaoDaSerie(esperada, observacoes, coleta));
  }
  return situacoes;
}
