import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { situacaoDaSerie } from "../../src/domain/situacao.ts";
import type { Expectativa, Observacao, RegistroColeta } from "../../src/domain/tipos.ts";

// Dados do anexo do case.
const CDI_10_06: Observacao = { indicador: "cdi", referencia: "2026-06-10", valor: 0.04, unidade: "%" };
const IPCA_05: Observacao = { indicador: "ipca", referencia: "2026-05", valor: 0.35, unidade: "%" };

// Referências esperadas no fim do dia 2 (premissa do cenário).
const CDI_ESPERADO: Expectativa = { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" };
const IPCA_ESPERADO: Expectativa = { indicador: "ipca", referencia: "2026-05", dataColeta: "2026-06-10" };

function coleta(esperada: Expectativa, resultado: RegistroColeta["resultado"], conflitos: Observacao[] = []): RegistroColeta {
  return { indicador: esperada.indicador, dataColeta: esperada.dataColeta, resultado, conflitos, rejeitados: 0, novas: 0, repetidas: 0 };
}

describe("situacaoDaSerie", () => {
  it("IPCA de 05/2026 é vigente em 11/06/2026: vale a referência, não a idade do dado", () => {
    const situacao = situacaoDaSerie(IPCA_ESPERADO, [CDI_10_06, IPCA_05], coleta(IPCA_ESPERADO, "sucesso"));

    assert.deepEqual(situacao, {
      indicador: "ipca",
      status: "vigente",
      ultima: IPCA_05,
      esperada: IPCA_ESPERADO,
      motivo: null,
    });
  });

  it("CDI fica atrasado com o valor de 10/06/2026 quando a fonte falha em 11/06/2026", () => {
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06, IPCA_05], coleta(CDI_ESPERADO, "fonte_indisponivel"));

    assert.deepEqual(situacao, {
      indicador: "cdi",
      status: "atrasado",
      ultima: CDI_10_06,
      esperada: CDI_ESPERADO,
      motivo: "fonte_indisponivel",
    });
  });

  it("sem observações da série, fica sem dados, mesmo havendo de outra série", () => {
    const situacao = situacaoDaSerie(CDI_ESPERADO, [IPCA_05], coleta(CDI_ESPERADO, "fonte_indisponivel"));

    assert.equal(situacao.status, "sem_dados");
    assert.equal(situacao.ultima, null);
    assert.equal(situacao.motivo, "fonte_indisponivel");
  });

  it("sem a coleta prevista, o motivo é coleta não executada", () => {
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06], null);

    assert.equal(situacao.status, "atrasado");
    assert.equal(situacao.motivo, "coleta_nao_executada");
  });

  it("coleta com sucesso sem a referência esperada: referência não publicada", () => {
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06], coleta(CDI_ESPERADO, "sucesso"));

    assert.equal(situacao.status, "atrasado");
    assert.equal(situacao.motivo, "referencia_nao_publicada");
  });

  it("outras falhas da coleta viram o próprio motivo", () => {
    for (const resultado of ["erro_requisicao", "resposta_invalida"] as const) {
      const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06], coleta(CDI_ESPERADO, resultado));

      assert.equal(situacao.status, "atrasado");
      assert.equal(situacao.motivo, resultado);
    }
  });

  it("a coleta prevista não muda o status de uma série vigente", () => {
    const situacao = situacaoDaSerie(IPCA_ESPERADO, [IPCA_05], coleta(IPCA_ESPERADO, "fonte_indisponivel"));

    assert.equal(situacao.status, "vigente");
    assert.equal(situacao.motivo, null);
  });

  // Dados criados por nós, não vêm do anexo do case.
  const CDI_09_06: Observacao = { indicador: "cdi", referencia: "2026-06-09", valor: 0.04, unidade: "%" };
  const CDI_11_06: Observacao = { indicador: "cdi", referencia: "2026-06-11", valor: 0.041, unidade: "%" };
  const CDI_12_06: Observacao = { indicador: "cdi", referencia: "2026-06-12", valor: 0.042, unidade: "%" };

  it("a última é a de maior referência, em qualquer ordem (dado criado por nós)", () => {
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06, CDI_09_06], null);

    assert.equal(situacao.ultima, CDI_10_06);
  });

  it("referência posterior à esperada também é vigente (dado criado por nós)", () => {
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_12_06, CDI_10_06], coleta(CDI_ESPERADO, "sucesso"));

    assert.equal(situacao.status, "vigente");
    assert.equal(situacao.ultima, CDI_12_06);
  });

  it("conflito na referência esperada: valores divergentes (dado criado por nós)", () => {
    const conflitos = [CDI_11_06, { ...CDI_11_06, valor: 0.05 }];
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06], coleta(CDI_ESPERADO, "sucesso", conflitos));

    assert.equal(situacao.status, "atrasado");
    assert.equal(situacao.motivo, "conflito_de_valores");
  });

  it("conflito só em outra referência: referência não publicada (dado criado por nós)", () => {
    const conflitos = [{ ...CDI_10_06, valor: 0.05 }];
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06], coleta(CDI_ESPERADO, "sucesso", conflitos));

    assert.equal(situacao.motivo, "referencia_nao_publicada");
  });

  it("sem a esperada e com itens rejeitados: resposta fora do contrato (dado criado por nós)", () => {
    const comRejeitados = { ...coleta(CDI_ESPERADO, "sucesso"), rejeitados: 1 };
    const situacao = situacaoDaSerie(CDI_ESPERADO, [CDI_10_06], comRejeitados);

    assert.equal(situacao.status, "atrasado");
    assert.equal(situacao.motivo, "resposta_invalida");
  });
});
