import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { VisaoOperacao } from "../src/components/visao-operacao.tsx";
import { montarPainel } from "../src/containers/painel.ts";
import { consultarOperacaoDoDia2, prepararPainelWeb } from "../src/containers/painel-web.ts";
import { fonteExemplos } from "../src/services/fonte-exemplos.ts";
import { criarRepositorioPglite } from "../src/services/repositorio-pglite.ts";

type Consulta = Parameters<typeof VisaoOperacao>[0]["consultar"];

async function html(consultar: Consulta): Promise<string> {
  return renderToStaticMarkup(await VisaoOperacao({ consultar }));
}

function texto(marcacao: string): string {
  return marcacao.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

async function prepararCenario(t: TestContext) {
  const repositorio = await criarRepositorioPglite();
  t.after(() => repositorio.encerrar());
  await prepararPainelWeb(async () => montarPainel(fonteExemplos, repositorio));
}

describe("alertas na visão da operação", () => {
  it("no fim do dia 2 há só o alerta do CDI, com impacto, motivo e ação", async (t) => {
    await prepararCenario(t);
    const marcacao = await html(consultarOperacaoDoDia2);
    const pagina = texto(marcacao);

    assert.equal(marcacao.split("<article").length - 1, 1);
    assert.match(pagina, /ALERTA ABERTO CDI de 11\/06\/2026/);
    assert.doesNotMatch(pagina, /NOTIFICAÇÃO|simulado/);
    for (const trecho of [
      "Situação no fim do dia 11/06/2026",
      "CDI de 11/06/2026 não foi recebido",
      "Impacto O painel mostra 0,040%, referência 10/06/2026, como atrasado.",
      "Motivo fonte indisponível em 11/06/2026",
      "Ação Verificar a fonte e, se a falha continuar, avisar a equipe comercial.",
    ]) {
      assert.ok(pagina.includes(trecho), `sem "${trecho}": ${pagina}`);
    }
  });

  it("sem problemas, diz isso claramente (dados criados por nós)", async () => {
    const pagina = texto(await html(async () => ({ alertas: [], coletas: [] })));
    assert.match(pagina, /Nenhum problema exige ação agora\./);
    assert.doesNotMatch(pagina, /ALERTA ABERTO/);
  });

  it("consulta com falha não vira 'nenhum problema'", async (t) => {
    const log = t.mock.method(console, "error", () => {});
    const pagina = texto(
      await html(async () => {
        throw new Error("senha do banco recusada");
      }),
    );

    assert.match(pagina, /^Não foi possível consultar os dados agora\./);
    assert.doesNotMatch(pagina, /Nenhum problema|senha|Coletas/);
    assert.equal(log.mock.callCount(), 1);
  });
});

describe("coletas na visão da operação", () => {
  it("mostra as três coletas do case, da mais recente para a mais antiga", async (t) => {
    await prepararCenario(t);
    const marcacao = await html(consultarOperacaoDoDia2);
    const linhas = marcacao.split("<tr").slice(1).map((linha) => texto(`<tr${linha.split("</tr>")[0]}`));

    assert.deepEqual(linhas, [
      "Data Série Resultado Novas Repetidas Conflitos Rejeitadas",
      "11/06/2026 CDI Fonte indisponível 0 0 0 0",
      "10/06/2026 IPCA Sucesso 1 0 0 0",
      "10/06/2026 CDI Sucesso 1 1 0 0",
    ]);
  });
});
