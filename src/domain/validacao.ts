import type { Indicador, Observacao } from "./tipos.ts";

/** Devolve a observação, ou null se algum campo do item fugir do contrato. */
export function validarObservacao(
  indicador: Indicador,
  dataColeta: string,
  item: unknown,
): Observacao | null {
  if (typeof item !== "object" || item === null) return null;
  const { referencia, valor, unidade } = item as Record<string, unknown>;

  if (typeof referencia !== "string" || !referenciaValida(indicador, referencia)) return null;
  // Uma referência futura passaria a ser o último valor sem ter sido publicada.
  if (referencia > dataColeta.slice(0, referencia.length)) return null;
  if (typeof valor !== "number" || !Number.isFinite(valor)) return null;
  if (unidade !== "%") return null;

  return { indicador, referencia, valor, unidade };
}

function referenciaValida(indicador: Indicador, referencia: string): boolean {
  if (indicador === "ipca") return /^\d{4}-(0[1-9]|1[0-2])$/.test(referencia);
  if (indicador === "cdi") return dataExiste(referencia);
  return false;
}

/** AAAA-MM-DD de um dia que existe no calendário: 2026-02-30 não passa. */
function dataExiste(referencia: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(referencia)) return false;
  const data = new Date(`${referencia}T00:00:00Z`);
  return !Number.isNaN(data.getTime()) && data.toISOString().startsWith(referencia);
}
