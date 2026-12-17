import { LIMITE_DE_FALHAS } from "../../domain/alertas-janela.ts";
import type { Alerta, ResultadoExecucao, SituacaoSerie } from "../../domain/tipos.ts";
import {
  formatarData,
  formatarReferencia,
  formatarResultado,
  formatarStatus,
  formatarValor,
  siglaDaSerie,
} from "./formatacao.ts";
import { textoDoAlerta } from "./texto-alerta.ts";

export const AVISO =
  "DEMONSTRAÇÃO: os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós e não fazem parte do case.";

export function textoDoInicio({ situacao }: ResultadoExecucao): string {
  return ["Ponto de partida, com a resposta do anexo", linhaDoPainel(situacao)].join("\n");
}

export function textoDaExecucao(hora: string, resultado: ResultadoExecucao): string {
  const { coleta, situacao, falhasSeguidas, novos, encerrados } = resultado;
  const linhas = [
    `${formatarData(coleta.dataColeta)} ${hora} - ${formatarResultado(coleta.resultado)}`,
    linhaDoPainel(situacao),
    ...encerrados.flatMap(textoDoEncerramento).map((linha) => `  ${linha}`),
    ...novos.flatMap(linhasDoAlerta),
  ];
  if (falhasSeguidas > 0 && novos.length === 0) {
    linhas.push(`  ${falhaSemAlertaNovo(falhasSeguidas)}`);
  }
  return linhas.join("\n");
}

/** Na página: o título do momento. */
export function tituloDoMomento(hora: string | null, { coleta }: ResultadoExecucao): string {
  if (hora === null) return "Início: resposta do anexo";
  return `${formatarData(coleta.dataColeta)} ${hora}: ${formatarResultado(coleta.resultado).toLowerCase()}`;
}

/** Na linha do tempo: dia e hora do momento. */
export function quandoFoi(hora: string | null, { coleta }: ResultadoExecucao): string {
  const dia = diaEMes(coleta.dataColeta);
  return hora === null ? dia : `${dia} ${hora}`;
}

/** Na linha do tempo: o momento em poucas palavras. */
export function resumoDoMomento(hora: string | null, resultado: ResultadoExecucao): string {
  const { coleta, situacao, falhasSeguidas, novos } = resultado;
  if (hora === null) return "Resposta do anexo";
  if (novos.some((alerta) => alerta.tipo === "conflito")) return "Valor divergente: alerta";
  if (falhasSeguidas > 0) {
    if (novos.length === 0 && falhasSeguidas >= LIMITE_DE_FALHAS) return "Continua falhando";
    return `Falha ${falhasSeguidas} de ${LIMITE_DE_FALHAS}${novos.length > 0 ? ": alerta" : ""}`;
  }
  return `O ${siglaDaSerie(situacao.indicador)} de ${diaEMes(coleta.dataColeta)} chegou`;
}

/** Na página: o que a execução mudou. */
export function fraseDoMomento(hora: string | null, resultado: ResultadoExecucao): string {
  const { situacao, falhasSeguidas, novos, encerrados } = resultado;
  if (hora === null) {
    return `O ${siglaDaSerie(situacao.indicador)} de ${formatarReferencia(situacao.ultima)} está gravado.`;
  }
  const conflito = novos.find((alerta) => alerta.tipo === "conflito");
  if (conflito) {
    const sigla = siglaDaSerie(situacao.indicador);
    return (
      `O ${sigla} de ${formatarReferencia(situacao.ultima)} chegou. ` +
      `A fonte também reenviou o de ${formatarData(conflito.referencia)} com outro valor: alerta na hora`
    );
  }
  if (falhasSeguidas > 0) {
    return novos.length > 0
      ? `Falha ${falhasSeguidas} de ${LIMITE_DE_FALHAS}: alerta para a operação`
      : falhaSemAlertaNovo(falhasSeguidas);
  }
  return encerrados.flatMap(textoDoEncerramento).join(" ");
}

function diaEMes(data: string): string {
  return formatarData(data).slice(0, 5);
}

function falhaSemAlertaNovo(falhas: number): string {
  return falhas < LIMITE_DE_FALHAS
    ? `Falha ${falhas} de ${LIMITE_DE_FALHAS}: só registra`
    : "Continua falhando: já avisado, não repete";
}

function linhaDoPainel({ indicador, ultima, status }: SituacaoSerie): string {
  const valor = ultima ? `${formatarValor(ultima)}, referência ${formatarReferencia(ultima)}, ` : "";
  return `  Painel: ${siglaDaSerie(indicador)} ${valor}${formatarStatus(status)}`;
}

function textoDoEncerramento(alerta: Alerta): string[] {
  if (alerta.tipo !== "referencia_ausente") return [];
  return [`Alerta encerrado: o ${siglaDaSerie(alerta.indicador)} de ${formatarData(alerta.referencia)} chegou`];
}

function linhasDoAlerta(alerta: Alerta): string[] {
  const { problema, impacto, motivo, acao } = textoDoAlerta(alerta);
  return [`  ALERTA: ${problema}`, `    Impacto: ${impacto}`, `    Motivo: ${motivo}`, `    Ação: ${acao}`];
}
