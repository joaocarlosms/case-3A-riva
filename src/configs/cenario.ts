import type { Expectativa, Indicador } from "../domain/tipos.ts";

/** Coletas do case, na ordem em que acontecem. */
export const COLETAS: { indicador: Indicador; dataColeta: string }[] = [
  { indicador: "cdi", dataColeta: "2026-06-10" },
  { indicador: "ipca", dataColeta: "2026-06-10" },
  { indicador: "cdi", dataColeta: "2026-06-11" },
];

/** Fim do dia 2: o CDI do dia já deveria ter chegado, e ainda não se espera um novo IPCA. */
export const FIM_DO_DIA_2: { data: string; esperadas: Expectativa[] } = {
  data: "2026-06-11",
  esperadas: [
    { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" },
    { indicador: "ipca", referencia: "2026-05", dataColeta: "2026-06-10" },
  ],
};
