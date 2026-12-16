import cdiDia1 from "../common/mocks/cdi-2026-06-10.json" with { type: "json" };
import cdiDia2 from "../common/mocks/cdi-2026-06-11.json" with { type: "json" };
import ipcaDia1 from "../common/mocks/ipca-2026-06-10.json" with { type: "json" };
import type { Fonte, RespostaFonte } from "../domain/tipos.ts";

const EXEMPLOS: Record<string, RespostaFonte> = {
  "cdi 2026-06-10": cdiDia1,
  "ipca 2026-06-10": ipcaDia1,
  "cdi 2026-06-11": cdiDia2,
};

/** Ocupa o lugar da API: devolve as respostas do anexo, sem acessar a rede. */
export const fonteExemplos: Fonte = {
  async buscar(indicador, dataColeta) {
    const resposta = EXEMPLOS[`${indicador} ${dataColeta}`];
    if (!resposta) throw new Error(`Não há exemplo de ${indicador} para a coleta de ${dataColeta}`);
    return resposta;
  },
};
