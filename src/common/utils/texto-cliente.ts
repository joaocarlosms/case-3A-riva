import type { SituacaoSerie } from "../../domain/tipos.ts";
import { formatarData, formatarReferencia, formatarValor, nomeDaSerie } from "./formatacao.ts";

/** Frase pronta para o cliente. Leva a ressalva do atraso, mas não o motivo interno da falha. */
export function textoParaCliente({ indicador, ultima, esperada, status }: SituacaoSerie): string | null {
  if (!ultima) return null;

  const serie = nomeDaSerie(indicador).replace(/[()]/g, "");
  const ressalva =
    status === "atrasado"
      ? ` A atualização de ${formatarData(esperada.referencia)} ainda não está disponível.`
      : "";
  return `${serie}: ${formatarValor(ultima)}, referência ${formatarReferencia(ultima)}.${ressalva} (Dados fictícios)`;
}
