import assert from "node:assert/strict";
import { test } from "node:test";
import cdiDia1 from "../../src/common/mocks/cdi-2026-06-10.json" with { type: "json" };
import ipcaDia1 from "../../src/common/mocks/ipca-2026-06-10.json" with { type: "json" };
import type { Indicador } from "../../src/domain/tipos.ts";
import { validarObservacao } from "../../src/domain/validacao.ts";

const DIA_1 = "2026-06-10";

test("aceita os itens do anexo", () => {
  assert.deepEqual(validarObservacao("cdi", DIA_1, cdiDia1.corpo[0]), {
    indicador: "cdi",
    referencia: "2026-06-10",
    valor: 0.04,
    unidade: "%",
  });
  assert.deepEqual(validarObservacao("ipca", DIA_1, ipcaDia1.corpo[0]), {
    indicador: "ipca",
    referencia: "2026-05",
    valor: 0.35,
    unidade: "%",
  });
});

// Daqui em diante, os itens foram criados por nós; não vêm do anexo.

test("rejeita indicador fora de cdi e ipca", () => {
  const item = { referencia: DIA_1, valor: 0.04, unidade: "%" };
  assert.equal(validarObservacao("selic" as Indicador, DIA_1, item), null);
});

test("referência do CDI precisa ser uma data AAAA-MM-DD que existe", () => {
  const invalidas = ["2026-06", "2026-6-10", "10/06/2026", "2026-02-30", "2026-13-01", ""];
  for (const referencia of invalidas) {
    const item = { referencia, valor: 0.04, unidade: "%" };
    assert.equal(validarObservacao("cdi", DIA_1, item), null, referencia);
  }
});

test("referência do IPCA precisa ser um mês AAAA-MM", () => {
  const invalidas = ["2026-05-01", "2026-5", "2026-13", "2026-00", "05/2026"];
  for (const referencia of invalidas) {
    const item = { referencia, valor: 0.35, unidade: "%" };
    assert.equal(validarObservacao("ipca", DIA_1, item), null, referencia);
  }
});

test("referência não pode ser posterior à data da coleta", () => {
  const cdi = (referencia: string) => ({ referencia, valor: 0.04, unidade: "%" });
  assert.equal(validarObservacao("cdi", DIA_1, cdi("2026-06-11")), null);
  assert.notEqual(validarObservacao("cdi", DIA_1, cdi("2026-06-10")), null);

  const ipca = (referencia: string) => ({ referencia, valor: 0.35, unidade: "%" });
  assert.equal(validarObservacao("ipca", DIA_1, ipca("2026-07")), null);
  assert.notEqual(validarObservacao("ipca", DIA_1, ipca("2026-06")), null);
});

test("valor precisa ser um número finito", () => {
  for (const valor of ["0.04", null, undefined, Number.NaN, Number.POSITIVE_INFINITY]) {
    const item = { referencia: DIA_1, valor, unidade: "%" };
    assert.equal(validarObservacao("cdi", DIA_1, item), null, String(valor));
  }
});

test("valor negativo é aceito, como uma deflação no IPCA", () => {
  const item = { referencia: "2026-05", valor: -0.1, unidade: "%" };
  assert.equal(validarObservacao("ipca", DIA_1, item)?.valor, -0.1);
});

test("unidade precisa ser %", () => {
  for (const unidade of ["bps", "", "% ", undefined]) {
    const item = { referencia: DIA_1, valor: 0.04, unidade };
    assert.equal(validarObservacao("cdi", DIA_1, item), null, String(unidade));
  }
});

test("item que não é objeto é rejeitado", () => {
  for (const item of [null, undefined, "2026-06-10", 0.04, []]) {
    assert.equal(validarObservacao("cdi", DIA_1, item), null, JSON.stringify(item));
  }
});
