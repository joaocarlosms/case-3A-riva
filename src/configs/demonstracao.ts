import type { Expectativa, RespostaFonte } from "../domain/tipos.ts";

// Roteiro criado por nós para demonstrar a falha persistente e o conflito. Não faz parte do case.

export interface PassoDemonstracao {
  /** Só aparece na saída: as regras dependem da ordem das coletas, e não da hora. */
  hora: string;
  esperada: Expectativa;
  resposta: RespostaFonte;
}

/** A coleta do CDI de 10/06/2026, com a resposta do anexo. */
export const PONTO_DE_PARTIDA: Expectativa = {
  indicador: "cdi",
  referencia: "2026-06-10",
  dataColeta: "2026-06-10",
};

const CDI_11: Expectativa = { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" };
const CDI_12: Expectativa = { indicador: "cdi", referencia: "2026-06-12", dataColeta: "2026-06-12" };
const FORA_DO_AR: RespostaFonte = { statusHttp: 503, corpo: null };

export const PASSOS: PassoDemonstracao[] = [
  { hora: "18:00", esperada: CDI_11, resposta: FORA_DO_AR },
  { hora: "18:30", esperada: CDI_11, resposta: FORA_DO_AR },
  { hora: "19:00", esperada: CDI_11, resposta: FORA_DO_AR },
  { hora: "19:30", esperada: CDI_11, resposta: FORA_DO_AR },
  {
    hora: "20:00",
    esperada: CDI_11,
    resposta: { statusHttp: 200, corpo: [{ referencia: "2026-06-11", valor: 0.041, unidade: "%" }] },
  },
  {
    hora: "18:00",
    esperada: CDI_12,
    resposta: {
      statusHttp: 200,
      corpo: [
        { referencia: "2026-06-12", valor: 0.042, unidade: "%" },
        // A fonte reenvia 11/06 com outro valor.
        { referencia: "2026-06-11", valor: 0.045, unidade: "%" },
      ],
    },
  },
];
