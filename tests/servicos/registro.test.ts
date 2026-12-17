import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it, type TestContext } from "node:test";
import { montarPainel } from "../../src/containers/painel.ts";
import { consultarFimDoDia2, consultarOperacaoDoDia2, prepararPainelWeb } from "../../src/containers/painel-web.ts";
import type { Fonte } from "../../src/domain/tipos.ts";
import { fonteExemplos } from "../../src/services/fonte-exemplos.ts";
import { registrarNoLog, type Evento } from "../../src/services/registro.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";

const contrato = readFileSync(
  new URL("../../specs/003-visoes-comercial-operacao/contracts/registro.md", import.meta.url),
  "utf8",
);
const [COLETA_DO_CONTRATO, ALERTA_DO_CONTRATO] = [...contrato.matchAll(/```json\n(.*)\n```/g)].map((m) => m[1]);

async function abrirRepositorio(t: TestContext) {
  const repositorio = await criarRepositorioPglite();
  t.after(() => repositorio.encerrar());
  return repositorio;
}

describe("registro estruturado", () => {
  it("o cenário gera três linhas de coleta e uma de alerta, e as consultas não geram nenhuma", async (t) => {
    const repositorio = await abrirRepositorio(t);
    const eventos: Evento[] = [];
    await prepararPainelWeb(async () => montarPainel(fonteExemplos, repositorio, (e) => eventos.push(e)));
    await consultarFimDoDia2();
    await consultarOperacaoDoDia2();

    assert.deepEqual(
      eventos.map((e) => `${e.severity} ${e.evento} ${e.indicador}`),
      ["INFO coleta cdi", "INFO coleta ipca", "WARNING coleta cdi", "ERROR alerta cdi"],
    );
    assert.equal(JSON.stringify(eventos[2]), COLETA_DO_CONTRATO);
    assert.equal(JSON.stringify(eventos[3]), ALERTA_DO_CONTRATO);
  });

  it("itens rejeitados aparecem só como quantidade (dados criados por nós)", async (t) => {
    const eventos: Evento[] = [];
    const corpo = [
      { referencia: "2026-06-10", valor: 0.04, unidade: "%" },
      { referencia: "texto\nestranho", valor: 1, unidade: "%" },
    ];
    const fonte: Fonte = { buscar: async () => ({ statusHttp: 200, corpo }) };
    await montarPainel(fonte, await abrirRepositorio(t), (e) => eventos.push(e)).coletar("cdi", "2026-06-10");

    const linha = JSON.stringify(eventos[0]);
    assert.match(linha, /"severity":"WARNING".*"novas":1.*"rejeitados":1/);
    assert.doesNotMatch(linha, /estranho/);
  });

  it("sem registrador, como no comando de terminal, nada é escrito", async (t) => {
    const log = t.mock.method(console, "log", () => {});
    await montarPainel(fonteExemplos, await abrirRepositorio(t)).coletar("cdi", "2026-06-10");
    assert.equal(log.mock.callCount(), 0);
  });

  it("cada evento ocupa uma linha", (t) => {
    const log = t.mock.method(console, "log", () => {});
    registrarNoLog(JSON.parse(ALERTA_DO_CONTRATO));
    assert.deepEqual(log.mock.calls.map((c) => c.arguments), [[ALERTA_DO_CONTRATO]]);
  });
});
