import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test, type TestContext } from "node:test";
import { COLETAS, FIM_DO_DIA_2 } from "../../src/configs/cenario.ts";
import { montarPainel } from "../../src/containers/painel.ts";
import type { Fonte } from "../../src/domain/tipos.ts";
import { fonteExemplos } from "../../src/services/fonte-exemplos.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";

const DIA_1 = "2026-06-10";
const DIA_2 = "2026-06-11";
const CDI_DIA_1 = { indicador: "cdi", referencia: DIA_1, valor: 0.04, unidade: "%" };
const IPCA_MAIO = { indicador: "ipca", referencia: "2026-05", valor: 0.35, unidade: "%" };

async function abrirRepositorio(t: TestContext) {
  const repositorio = await criarRepositorioPglite();
  t.after(() => repositorio.encerrar());
  return repositorio;
}

/** Leva o banco até o fim do dia 2 com as respostas do anexo. */
async function fimDoDia2(t: TestContext) {
  const repositorio = await abrirRepositorio(t);
  const painel = montarPainel(fonteExemplos, repositorio);
  for (const { indicador, dataColeta } of COLETAS) await painel.coletar(indicador, dataColeta);
  return repositorio;
}

/** Fonte com uma resposta 200 criada por nós; não vem do anexo. */
function fonteCriadaPorNos(corpo: unknown): Fonte {
  return { buscar: async () => ({ statusHttp: 200, corpo }) };
}

test("a falha conserva o último CDI com aviso de atraso, e o IPCA segue vigente", async (t) => {
  const repositorio = await abrirRepositorio(t);
  const painel = montarPainel(fonteExemplos, repositorio);

  await painel.coletar("cdi", DIA_1);
  await painel.coletar("ipca", DIA_1);
  assert.deepEqual(await repositorio.listarObservacoes("cdi"), [CDI_DIA_1]);

  await painel.coletar("cdi", DIA_2); // 503
  assert.deepEqual(await repositorio.listarObservacoes("cdi"), [CDI_DIA_1]);
  assert.deepEqual(await repositorio.listarObservacoes("ipca"), [IPCA_MAIO]);

  const [cdi, ipca] = await painel.consultar(FIM_DO_DIA_2.esperadas);
  assert.equal(cdi.status, "atrasado");
  assert.equal(cdi.motivo, "fonte_indisponivel");
  assert.deepEqual(cdi.ultima, CDI_DIA_1);
  assert.equal(ipca.status, "vigente");
  assert.deepEqual(ipca.ultima, IPCA_MAIO);
});

test("o comando de terminal imprime o texto do contrato", () => {
  const contrato = readFileSync("specs/001-ultimo-valor-confiavel/contracts/saida-terminal.md", "utf8");
  const esperado = contrato.match(/```text\n([\s\S]*?)```/)?.[1];

  assert.equal(execFileSync("node", ["scripts/saida-dia-2.ts"], { encoding: "utf8" }), esperado);
});

test("conflito e resposta inválida não mudam o CDI exibido", async (t) => {
  const repositorio = await fimDoDia2(t);
  const divergente = [{ referencia: DIA_1, valor: 0.05, unidade: "%" }];
  const invalida = [{ referencia: DIA_2, valor: "0.041", unidade: "%" }];

  await montarPainel(fonteCriadaPorNos(divergente), repositorio).coletar("cdi", DIA_2);
  assert.equal((await repositorio.coletaMaisRecente("cdi", DIA_2))?.conflitos.length, 1);

  const painel = montarPainel(fonteCriadaPorNos(invalida), repositorio);
  await painel.coletar("cdi", DIA_2);

  const [cdi] = await painel.consultar(FIM_DO_DIA_2.esperadas);
  assert.deepEqual(cdi.ultima, CDI_DIA_1);
  assert.equal(cdi.status, "atrasado");
  assert.equal(cdi.motivo, "resposta_invalida");
});

test("quando a fonte volta, só a referência que faltava é acrescentada e o CDI fica vigente", async (t) => {
  const repositorio = await fimDoDia2(t);
  const painel = montarPainel(
    fonteCriadaPorNos([
      { referencia: DIA_1, valor: 0.04, unidade: "%" },
      { referencia: DIA_2, valor: 0.041, unidade: "%" },
    ]),
    repositorio,
  );

  await painel.coletar("cdi", DIA_2);

  assert.deepEqual(await repositorio.listarObservacoes("cdi"), [
    CDI_DIA_1,
    { ...CDI_DIA_1, referencia: DIA_2, valor: 0.041 },
  ]);
  const [cdi] = await painel.consultar(FIM_DO_DIA_2.esperadas);
  assert.equal(cdi.status, "vigente");
});
