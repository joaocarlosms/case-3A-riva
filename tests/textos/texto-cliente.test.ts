import assert from "node:assert/strict";
import { test } from "node:test";
import { textoParaCliente } from "../../src/common/utils/texto-cliente.ts";
import type { MotivoSituacao, SituacaoSerie } from "../../src/domain/tipos.ts";

const CDI_ATRASADO: SituacaoSerie = {
  indicador: "cdi",
  status: "atrasado",
  ultima: { indicador: "cdi", referencia: "2026-06-10", valor: 0.04, unidade: "%" },
  esperada: { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" },
  motivo: "fonte_indisponivel",
};
const TEXTO_CDI =
  "CDI diário: 0,040%, referência 10/06/2026. A atualização de 11/06/2026 ainda não está disponível. (Dados fictícios)";

test("série atrasada leva a referência e a ressalva", () => {
  assert.equal(textoParaCliente(CDI_ATRASADO), TEXTO_CDI);
});

test("série vigente leva a referência, sem ressalva", () => {
  const ipca: SituacaoSerie = {
    indicador: "ipca",
    status: "vigente",
    ultima: { indicador: "ipca", referencia: "2026-05", valor: 0.35, unidade: "%" },
    esperada: { indicador: "ipca", referencia: "2026-05", dataColeta: "2026-06-10" },
    motivo: null,
  };
  assert.equal(textoParaCliente(ipca), "IPCA mensal: 0,35%, referência 05/2026. (Dados fictícios)");
});

test("o motivo interno não muda o texto (motivos criados por nós)", () => {
  const motivos: MotivoSituacao[] = ["erro_requisicao", "resposta_invalida", "conflito_de_valores", "coleta_nao_executada"];
  for (const motivo of motivos) assert.equal(textoParaCliente({ ...CDI_ATRASADO, motivo }), TEXTO_CDI);
});

test("série sem dados não tem texto (dado criado por nós)", () => {
  assert.equal(textoParaCliente({ ...CDI_ATRASADO, status: "sem_dados", ultima: null }), null);
});
