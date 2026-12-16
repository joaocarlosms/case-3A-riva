import assert from "node:assert/strict";
import { test } from "node:test";
import { fonteExemplos } from "../../src/services/fonte-exemplos.ts";

test("devolve a resposta do anexo para a série e a data", async () => {
  assert.equal((await fonteExemplos.buscar("ipca", "2026-06-10")).statusHttp, 200);
  assert.equal((await fonteExemplos.buscar("cdi", "2026-06-11")).statusHttp, 503);
});

test("pedir um exemplo que não existe é erro, não fonte indisponível", async () => {
  await assert.rejects(fonteExemplos.buscar("ipca", "2026-06-11"), /Não há exemplo/);
});
