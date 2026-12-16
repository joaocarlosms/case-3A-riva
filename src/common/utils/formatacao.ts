import type { Indicador, MotivoSituacao, Observacao, ResultadoColeta, SituacaoSerie, StatusSerie } from "../../domain/tipos.ts";

const NOMES: Record<Indicador, string> = { cdi: "CDI (diário)", ipca: "IPCA (mensal)" };
const CASAS_DECIMAIS: Record<Indicador, number> = { cdi: 3, ipca: 2 };
const STATUS: Record<StatusSerie, string> = { vigente: "VIGENTE", atrasado: "ATRASADO", sem_dados: "SEM DADOS" };

const TEXTOS_DO_MOTIVO: Record<MotivoSituacao, string> = {
  fonte_indisponivel: "fonte indisponível em {data}",
  erro_requisicao: "erro na chamada à fonte em {data}",
  resposta_invalida: "resposta da fonte fora do contrato em {data}",
  conflito_de_valores: "valores divergentes recebidos em {data}",
  coleta_nao_executada: "coleta não executada",
  referencia_nao_publicada: "referência não publicada pela fonte",
};

const RESULTADOS: Record<ResultadoColeta, string> = {
  sucesso: "Sucesso",
  fonte_indisponivel: "Fonte indisponível",
  erro_requisicao: "Erro na chamada à fonte",
  resposta_invalida: "Resposta fora do contrato",
};

export function formatarResultado(resultado: ResultadoColeta): string {
  return RESULTADOS[resultado];
}

/** AAAA-MM-DD vira DD/MM/AAAA e AAAA-MM vira MM/AAAA, sem `Date`, para não mudar o dia por fuso. */
export function formatarData(texto: string): string {
  return texto.split("-").reverse().join("/");
}

/** Nome com a periodicidade, como "CDI (diário)". */
export function nomeDaSerie(indicador: Indicador): string {
  return NOMES[indicador];
}

/** Só a sigla, como "CDI". */
export function siglaDaSerie(indicador: Indicador): string {
  return indicador.toUpperCase();
}

export function formatarStatus(status: StatusSerie): string {
  return STATUS[status];
}

export function formatarValor(ultima: Observacao | null): string {
  if (!ultima) return "sem valor confiável";
  const numero = ultima.valor.toFixed(CASAS_DECIMAIS[ultima.indicador]).replace(".", ",");
  return numero + ultima.unidade;
}

export function formatarReferencia(ultima: Observacao | null): string {
  return ultima ? formatarData(ultima.referencia) : "-";
}

/** `dataColeta` é a data da coleta prevista, em AAAA-MM-DD. */
export function formatarMotivo(motivo: MotivoSituacao, dataColeta: string): string {
  return TEXTOS_DO_MOTIVO[motivo].replace("{data}", formatarData(dataColeta));
}

/** Orientação para a equipe comercial; não há quando a série está vigente. */
export function orientacao(situacao: SituacaoSerie): string | null {
  if (situacao.status === "atrasado") {
    const esperada = formatarData(situacao.esperada.referencia);
    return `A atualização de ${esperada} não chegou. Ao usar este valor, informe a data de referência.`;
  }
  if (situacao.status === "sem_dados") return "Não há valor confiável para informar ao cliente.";
  return null;
}

/** Texto de contracts/saida-terminal.md, sem quebra de linha no final. */
export function formatarPainel(data: string, situacoes: SituacaoSerie[]): string {
  const cabecalho = ["Painel de indicadores (dados fictícios do case)", `Situação no fim do dia ${formatarData(data)}`];
  return [cabecalho.join("\n"), ...situacoes.map(formatarSerie)].join("\n\n");
}

function formatarSerie(situacao: SituacaoSerie): string {
  let status = formatarStatus(situacao.status);
  if (situacao.motivo) status += ` (${formatarMotivo(situacao.motivo, situacao.esperada.dataColeta)})`;

  const linhas = [
    nomeDaSerie(situacao.indicador),
    `  Valor:      ${formatarValor(situacao.ultima)}`,
    `  Referência: ${formatarReferencia(situacao.ultima)}`,
    `  Status:     ${status}`,
  ];
  const texto = orientacao(situacao);
  if (texto) linhas.push(`  Orientação: ${texto}`);
  return linhas.join("\n");
}
