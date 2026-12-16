import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SituacaoAtual } from "../src/components/situacao-atual.tsx";
import { montarPainel } from "../src/containers/painel.ts";
import { consultarFimDoDia2, prepararPainelWeb } from "../src/containers/painel-web.ts";
import type { Fonte, SituacaoSerie } from "../src/domain/tipos.ts";
import { fonteExemplos } from "../src/services/fonte-exemplos.ts";
import { criarRepositorioPglite } from "../src/services/repositorio-pglite.ts";

async function html(consultar: () => Promise<SituacaoSerie[]>): Promise<string> {
  return renderToStaticMarkup(await SituacaoAtual({ consultar }));
}

/** O que a pessoa lê: sem marcação e com os espaços normalizados. */
function texto(marcacao: string): string {
  return marcacao.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

/** Separa a página em uma parte por série. */
function cartoes(marcacao: string): string[] {
  return marcacao.split("<section").slice(1).map((parte) => texto(`<section${parte}`));
}

/** Prepara o painel do servidor com os exemplos do anexo, contando as chamadas à fonte. */
async function prepararCenario(t: TestContext) {
  const chamadas: string[] = [];
  const fonte: Fonte = {
    buscar(indicador, dataColeta) {
      chamadas.push(`${indicador} ${dataColeta}`);
      return fonteExemplos.buscar(indicador, dataColeta);
    },
  };
  const repositorio = await criarRepositorioPglite();
  t.after(() => repositorio.encerrar());
  await prepararPainelWeb(async () => montarPainel(fonte, repositorio));
  return { chamadas, repositorio };
}

describe("página com o cenário do fim do dia 2", () => {
  it("mostra os campos do contrato para CDI e IPCA", async (t) => {
    await prepararCenario(t);
    const marcacao = await html(consultarFimDoDia2);
    const [cdi, ipca] = cartoes(marcacao);

    assert.match(texto(marcacao), /Situação no fim do dia 11\/06\/2026/);
    for (const campo of [
      "CDI (diário)",
      "ATRASADO",
      "0,040%",
      "10/06/2026",
      "fonte indisponível em 11/06/2026",
      "A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência.",
    ]) {
      assert.ok(cdi.includes(campo), `CDI sem "${campo}": ${cdi}`);
    }
    for (const campo of ["IPCA (mensal)", "VIGENTE", "0,35%", "05/2026"]) {
      assert.ok(ipca.includes(campo), `IPCA sem "${campo}": ${ipca}`);
    }
    assert.doesNotMatch(ipca, /Motivo|não chegou/);
  });

  it("10 visitas não chamam a fonte de novo nem alteram as observações", async (t) => {
    const { chamadas, repositorio } = await prepararCenario(t);
    const antes = await repositorio.listarObservacoes("cdi");
    const primeira = await html(consultarFimDoDia2);

    for (let visita = 2; visita <= 10; visita++) {
      assert.equal(await html(consultarFimDoDia2), primeira);
    }

    assert.equal(chamadas.length, 3);
    assert.deepEqual(await repositorio.listarObservacoes("cdi"), antes);
  });
});
