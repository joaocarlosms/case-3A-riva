import assert from "node:assert/strict";
import { test } from "node:test";
import { montarPainel, processarCenario } from "../../src/containers/painel.ts";
import { FIM_DO_DIA_2 } from "../../src/configs/cenario.ts";
import { fonteExemplos } from "../../src/services/fonte-exemplos.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";
import { responderSaude } from "../../src/services/saude.ts";

test("responde 200 no fim do dia 2, mesmo com o CDI atrasado", async (t) => {
  const repositorio = await criarRepositorioPglite();
  t.after(() => repositorio.encerrar());
  const painel = montarPainel(fonteExemplos, repositorio);
  await processarCenario(painel);
  const consultar = () => painel.consultar(FIM_DO_DIA_2.esperadas);
  assert.equal((await consultar())[0].status, "atrasado");

  const resposta = await responderSaude(consultar);
  assert.equal(resposta.status, 200);
  assert.equal(resposta.headers.get("cache-control"), "no-store");
  assert.equal(await resposta.text(), '{"status":"ok"}');
});

test("responde 503 quando a leitura falha, sem detalhe técnico (falha criada por nós)", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const resposta = await responderSaude(async () => {
    throw new Error("senha do banco recusada");
  });

  assert.equal(resposta.status, 503);
  assert.equal(await resposta.text(), '{"status":"indisponivel"}');
  assert.equal(log.mock.callCount(), 1);
});
