import { formatarData, formatarResultado, siglaDaSerie } from "../common/utils/formatacao.ts";
import { textoDoAlerta } from "../common/utils/texto-alerta.ts";
import type { Alerta, Indicador, RegistroColeta } from "../domain/tipos.ts";

/** `severity` e `message` são os nomes que o Cloud Logging reconhece. */
export interface Evento {
  severity: "INFO" | "WARNING" | "ERROR";
  message: string;
  evento: "coleta" | "alerta";
  indicador: Indicador;
  [campo: string]: unknown;
}

export type Registrar = (evento: Evento) => void;

/** Uma linha JSON por evento. */
export const registrarNoLog: Registrar = (evento) => console.log(JSON.stringify(evento));

export function eventoDeColeta(coleta: RegistroColeta): Evento {
  const { indicador, dataColeta, resultado, novas, repetidas, conflitos, rejeitados } = coleta;
  const semProblemas = resultado === "sucesso" && conflitos.length === 0 && rejeitados === 0;

  return {
    severity: semProblemas ? "INFO" : "WARNING",
    message: `Coleta do ${siglaDaSerie(indicador)} de ${formatarData(dataColeta)}: ${formatarResultado(resultado).toLowerCase()}`,
    evento: "coleta",
    indicador,
    dataColeta,
    resultado,
    novas,
    repetidas,
    conflitos: conflitos.length,
    rejeitados,
  };
}

export function eventoDeAlerta(alerta: Alerta): Evento {
  const { problema, ...detalhes } = textoDoAlerta(alerta);
  return {
    severity: "ERROR",
    message: problema,
    evento: "alerta",
    tipo: alerta.tipo,
    indicador: alerta.indicador,
    referencia: alerta.referencia,
    ...detalhes,
  };
}
