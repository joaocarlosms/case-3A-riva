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
    ...encerrados.flatMap(linhaDoEncerramento),
    ...novos.flatMap(linhasDoAlerta),
  ];
  if (falhasSeguidas > 0 && novos.length === 0) {
    linhas.push(
      falhasSeguidas < LIMITE_DE_FALHAS
        ? `  Falha ${falhasSeguidas} de ${LIMITE_DE_FALHAS}: só registra`
        : "  Continua falhando: já avisado, não repete",
    );
  }
  return linhas.join("\n");
}

function linhaDoPainel({ indicador, ultima, status }: SituacaoSerie): string {
  const valor = ultima ? `${formatarValor(ultima)}, referência ${formatarReferencia(ultima)}, ` : "";
  return `  Painel: ${siglaDaSerie(indicador)} ${valor}${formatarStatus(status)}`;
}

function linhaDoEncerramento(alerta: Alerta): string[] {
  if (alerta.tipo !== "referencia_ausente") return [];
  return [`  Alerta encerrado: o ${siglaDaSerie(alerta.indicador)} de ${formatarData(alerta.referencia)} chegou`];
}

function linhasDoAlerta(alerta: Alerta): string[] {
  const { problema, impacto, motivo, acao } = textoDoAlerta(alerta);
  return [`  ALERTA: ${problema}`, `    Impacto: ${impacto}`, `    Motivo: ${motivo}`, `    Ação: ${acao}`];
}
