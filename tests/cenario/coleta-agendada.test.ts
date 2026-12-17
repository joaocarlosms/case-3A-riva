import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { test, type TestContext } from "node:test";
import { FIM_DO_DIA_2 } from "../../src/configs/cenario.ts";
import { executarColeta } from "../../src/containers/coleta-agendada.ts";
import { montarPainel } from "../../src/containers/painel.ts";
import type { Fonte } from "../../src/domain/tipos.ts";
import { fonteExemplos } from "../../src/services/fonte-exemplos.ts";
import { criarFonteHttp } from "../../src/services/fonte-http.ts";
import { criarFonteSimulada } from "../../src/services/fonte-simulada.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";

const semRegistro = () => {};

async function abrirFonte(t: TestContext) {
  const servidor = criarFonteSimulada();
  await new Promise<void>((pronto) => servidor.listen(0, "127.0.0.1", pronto));
  t.after(() => {
    servidor.closeAllConnections();
    servidor.close();
  });
  return `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
}

test("a fonte simulada responde o anexo, se identifica e recusa o resto", async (t) => {
  const endereco = await abrirFonte(t);
  for (const [indicador, data] of [["cdi", "2026-06-10"], ["ipca", "2026-06-10"], ["cdi", "2026-06-11"]] as const) {
    const resposta = await fetch(`${endereco}/v1/series/${indicador}/observacoes?dataColeta=${data}`);
    const esperada = await fonteExemplos.buscar(indicador, data);
    assert.deepEqual({ statusHttp: resposta.status, corpo: await resposta.json() }, esperada);
    assert.equal(resposta.headers.get("x-fonte-simulada"), "true");
  }
  for (const caminho of [
    "/",
    "/v1/series/cdi/observacoes",
    "/v1/series/cdi/observacoes?dataColeta=2026-06-12",
    "/v1/series/outra/observacoes?dataColeta=2026-06-10",
    "/cdi?dataColeta=2026-06-10",
  ]) {
    assert.equal((await fetch(endereco + caminho)).status, 404);
  }
});

test("três execuções por HTTP deixam 9 coletas e as mesmas 2 observações", async (t) => {
  const fonte = criarFonteHttp(await abrirFonte(t), { esperasMs: [1, 1] });
  const repositorio = await criarRepositorioPglite();
  for (let i = 0; i < 3; i++) await executarColeta(fonte, repositorio, semRegistro);

  assert.equal((await repositorio.listarColetas()).length, 9);
  const cdi = await repositorio.listarObservacoes("cdi");
  const ipca = await repositorio.listarObservacoes("ipca");
  assert.deepEqual([...cdi, ...ipca].map((o) => [o.referencia, o.valor]), [["2026-06-10", 0.04], ["2026-05", 0.35]]);

  const situacoes = await montarPainel(fonte, repositorio).consultar(FIM_DO_DIA_2.esperadas);
  assert.deepEqual(situacoes.map((s) => [s.indicador, s.status]), [["cdi", "atrasado"], ["ipca", "vigente"]]);
});

test("um erro inesperado em uma série não impede as outras, mas a execução falha", async () => {
  const fonte: Fonte = {
    async buscar(indicador, data) {
      if (indicador === "cdi") throw new Error("erro de teste");
      return fonteExemplos.buscar(indicador, data);
    },
  };
  const repositorio = await criarRepositorioPglite();
  await assert.rejects(executarColeta(fonte, repositorio, semRegistro), /2 de 3 coletas/);
  assert.equal((await repositorio.listarObservacoes("ipca")).length, 1);
});
