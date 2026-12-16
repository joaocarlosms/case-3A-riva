import type { Alerta, Observacao, RegistroColeta, SituacaoSerie } from "./tipos.ts";

/**
 * Problemas que exigem ação, com um alerta para cada um.
 * `coletas` vem da mais recente para a mais antiga.
 */
export function alertasAbertos(
  situacoes: SituacaoSerie[],
  coletas: RegistroColeta[],
  observacoes: Observacao[],
): Alerta[] {
  return situacoes.flatMap((situacao) => {
    const { indicador } = situacao;
    return alertasDaSerie(
      situacao,
      coletas.filter((c) => c.indicador === indicador),
      observacoes.filter((o) => o.indicador === indicador),
    );
  });
}

function alertasDaSerie(
  situacao: SituacaoSerie,
  coletas: RegistroColeta[],
  observacoes: Observacao[],
): Alerta[] {
  const { indicador, motivo, esperada } = situacao;
  const alertas: Alerta[] = [];
  const conflitos = conflitosAbertos(situacao, coletas, observacoes);

  // Se a esperada falta por causa de um conflito nela, basta o alerta do conflito.
  const ausente = motivo !== null && !conflitos.some((c) => c.referencia === esperada.referencia);
  if (ausente) {
    alertas.push({ tipo: "referencia_ausente", indicador, situacao, referencia: esperada.referencia, motivo });
  }

  alertas.push(...conflitos);

  const ultimaColeta = coletas[0];
  const jaAvisado = ausente && (motivo === "erro_requisicao" || motivo === "resposta_invalida");
  if (ultimaColeta && fugiuDoContrato(ultimaColeta) && !jaAvisado) {
    alertas.push({ tipo: "erro_de_contrato", indicador, situacao, referencia: null, coleta: ultimaColeta });
  }
  return alertas;
}

/** Um por referência, mesmo que a fonte repita o conflito em várias coletas. */
function conflitosAbertos(
  situacao: SituacaoSerie,
  coletas: RegistroColeta[],
  observacoes: Observacao[],
): Alerta[] {
  const alertas: Alerta[] = [];
  const recebidasPorReferencia = Map.groupBy(coletas.flatMap((c) => c.conflitos), (o) => o.referencia);

  for (const [referencia, todas] of recebidasPorReferencia) {
    const gravada = observacoes.find((o) => o.referencia === referencia) ?? null;
    const recebidas = todas.filter(
      (o, i) => !(gravada && igual(o, gravada)) && todas.findIndex((outra) => igual(o, outra)) === i,
    );
    if (recebidas.length > 0) {
      alertas.push({ tipo: "conflito", indicador: situacao.indicador, situacao, referencia, gravada, recebidas });
    }
  }
  return alertas;
}

function igual(a: Observacao, b: Observacao): boolean {
  return a.valor === b.valor && a.unidade === b.unidade;
}

export function fugiuDoContrato(coleta: RegistroColeta): boolean {
  return (
    coleta.resultado === "erro_requisicao" ||
    coleta.resultado === "resposta_invalida" ||
    coleta.rejeitados > 0
  );
}
