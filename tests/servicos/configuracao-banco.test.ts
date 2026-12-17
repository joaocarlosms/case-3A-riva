import assert from "node:assert/strict";
import { test } from "node:test";
import { exigir, lerConfiguracaoDoBanco } from "../../src/configs/banco.ts";

// Valores criados para o teste.
const COMPLETA = {
  CLOUD_SQL_INSTANCIA: "projeto:regiao:instancia",
  CLOUD_SQL_SENHA_PAINEL: "senha-de-teste",
};

test("sem instância, o painel usa o banco em memória", () => {
  assert.equal(lerConfiguracaoDoBanco({}), null);
  assert.equal(lerConfiguracaoDoBanco({ ...COMPLETA, CLOUD_SQL_INSTANCIA: "" }), null);
});

test("configuração completa, com nome de banco padrão ou informado", () => {
  const esperada = { instancia: "projeto:regiao:instancia", banco: "painel_homologacao", senhaPainel: "senha-de-teste" };
  assert.deepEqual(lerConfiguracaoDoBanco(COMPLETA), esperada);
  assert.deepEqual(lerConfiguracaoDoBanco({ ...COMPLETA, CLOUD_SQL_BANCO: "outro" }), { ...esperada, banco: "outro" });
});

test("configuração incompleta é erro que cita a variável, e não volta para a memória", () => {
  assert.throws(() => lerConfiguracaoDoBanco({ ...COMPLETA, CLOUD_SQL_SENHA_PAINEL: "" }), /CLOUD_SQL_SENHA_PAINEL/);
  assert.throws(() => exigir({}, "CLOUD_SQL_SENHA_ADMIN"), /CLOUD_SQL_SENHA_ADMIN/);
});

test("instância fora do formato é erro que não mostra o valor", () => {
  assert.throws(
    () => lerConfiguracaoDoBanco({ ...COMPLETA, CLOUD_SQL_INSTANCIA: "203.0.113.7" }),
    (erro: Error) => /CLOUD_SQL_INSTANCIA/.test(erro.message) && !erro.message.includes("203.0.113.7"),
  );
});
