import type { Expectativa, MotivoSituacao, Observacao, RegistroColeta, SituacaoSerie } from "./tipos.ts";

/**
 * O status compara a última referência gravada com a esperada, nunca a idade do dado.
 * `coletaPrevista` é a coleta de `esperada.dataColeta`: só explica o motivo, não muda o status.
 */
export function situacaoDaSerie(
  esperada: Expectativa,
  observacoes: Observacao[],
  coletaPrevista: RegistroColeta | null,
): SituacaoSerie {
  const indicador = esperada.indicador;
  const ultima = ultimaObservacao(observacoes.filter((o) => o.indicador === indicador));

  // Dentro da mesma série, o texto AAAA-MM-DD (ou AAAA-MM) ordena como a data.
  if (ultima && ultima.referencia >= esperada.referencia) {
    return { indicador, status: "vigente", ultima, esperada, motivo: null };
  }

  return {
    indicador,
    status: ultima ? "atrasado" : "sem_dados",
    ultima,
    esperada,
    motivo: motivoDoAtraso(esperada, coletaPrevista),
  };
}

function ultimaObservacao(observacoes: Observacao[]): Observacao | null {
  let ultima: Observacao | null = null;
  for (const observacao of observacoes) {
    if (!ultima || observacao.referencia > ultima.referencia) ultima = observacao;
  }
  return ultima;
}

/** Segue a ordem da tabela de motivos de data-model.md. */
function motivoDoAtraso(esperada: Expectativa, coleta: RegistroColeta | null): MotivoSituacao {
  if (!coleta) return "coleta_nao_executada";
  if (coleta.resultado !== "sucesso") return coleta.resultado;
  // Conflito em outra referência não explica a falta da esperada.
  if (coleta.conflitos.some((o) => o.referencia === esperada.referencia)) return "conflito_de_valores";
  // A esperada pode estar entre os itens descartados.
  if (coleta.rejeitados > 0) return "resposta_invalida";
  return "referencia_nao_publicada";
}
