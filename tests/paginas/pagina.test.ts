import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { SituacaoAtual } from "../../src/components/situacao-atual.tsx";
import { montarPainel } from "../../src/containers/painel.ts";
import { consultarFimDoDia2, iniciarServidor, prepararPainelWeb } from "../../src/containers/painel-web.ts";
import type { Fonte, SituacaoSerie } from "../../src/domain/tipos.ts";
import { fonteExemplos } from "../../src/services/fonte-exemplos.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";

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
    assert.match(ipca, /Este é o dado mais recente esperado até agora\./);
    assert.doesNotMatch(cdi, /mais recente esperado/);
    assert.match(cdi, /A atualização de 11\/06\/2026 ainda não está disponível\. \(Dados fictícios\) Copiar texto do CDI/);
    assert.match(ipca, /IPCA mensal: 0,35%, referência 05\/2026\. \(Dados fictícios\) Copiar texto do IPCA/);
    assert.match(marcacao, /role="status"/);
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

describe("leitura sem depender de cor ou de visão", () => {
  it("cada série é uma seção identificada pelo título, com rótulo junto de cada valor", async (t) => {
    await prepararCenario(t);
    const marcacao = await html(consultarFimDoDia2);

    assert.match(marcacao, /<section[^>]*aria-labelledby="serie-cdi"[^>]*><h2 id="serie-cdi">CDI \(diário\)<\/h2>/);
    assert.match(marcacao, /<section[^>]*aria-labelledby="serie-ipca"[^>]*><h2 id="serie-ipca">IPCA \(mensal\)<\/h2>/);
    assert.match(marcacao, /<dt[^>]*>Valor<\/dt><dd[^>]*>0,040%<\/dd>/);
    assert.match(marcacao, /<dt[^>]*>Referência<\/dt><dd[^>]*>10\/06\/2026<\/dd>/);
    assert.match(texto(marcacao), /Status: ATRASADO/);
    assert.match(texto(marcacao), /Status: VIGENTE/);
  });
});

// Todos os dados abaixo foram criados por nós; não vêm do anexo.
describe("falhas e falta de dados", () => {
  const CDI_SEM_DADOS: SituacaoSerie = {
    indicador: "cdi",
    status: "sem_dados",
    ultima: null,
    esperada: { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" },
    motivo: "coleta_nao_executada",
  };
  const IPCA_VIGENTE: SituacaoSerie = {
    indicador: "ipca",
    status: "vigente",
    ultima: { indicador: "ipca", referencia: "2026-05", valor: 0.35, unidade: "%" },
    esperada: { indicador: "ipca", referencia: "2026-05", dataColeta: "2026-06-10" },
    motivo: null,
  };
  const MENSAGEM =
    "Não foi possível consultar os dados agora. Recarregue a página em alguns instantes. Se continuar, avise a operação.";
  const falhar = async () => {
    throw new Error("senha do banco recusada");
  };

  it("consulta com erro mostra só a mensagem e registra o erro no log", async (t) => {
    const log = t.mock.method(console, "error", () => {});
    const marcacao = await html(falhar);

    assert.equal(texto(marcacao), MENSAGEM);
    assert.match(marcacao, /role="alert"/);
    assert.equal(log.mock.callCount(), 1);
  });

  it("recarregar depois da falha volta a mostrar os dados", async (t) => {
    t.mock.method(console, "error", () => {});
    await prepararCenario(t);

    assert.equal(texto(await html(falhar)), MENSAGEM);
    assert.match(texto(await html(consultarFimDoDia2)), /0,040%/);
  });

  it("sem preparação, o servidor continua de pé e a página mostra a mensagem", async (t) => {
    t.mock.method(console, "error", () => {});
    await prepararCenario(t);
    await iniciarServidor(async () => {
      throw new Error("banco não abriu");
    });

    assert.equal(texto(await html(consultarFimDoDia2)), MENSAGEM);
  });

  it("série sem dados não inventa valor nem esconde a outra", async () => {
    const [cdi, ipca] = cartoes(await html(async () => [CDI_SEM_DADOS, IPCA_VIGENTE]));

    assert.match(cdi, /SEM DADOS/);
    assert.match(cdi, /sem valor confiável/);
    assert.match(cdi, /Não há valor confiável para informar ao cliente\./);
    assert.doesNotMatch(cdi, /%|Copiar/);
    assert.match(ipca, /0,35%/);
  });

  it("outro motivo de atraso aparece com o texto do terminal", async () => {
    const divergente: SituacaoSerie = {
      ...CDI_SEM_DADOS,
      status: "atrasado",
      ultima: { indicador: "cdi", referencia: "2026-06-10", valor: 0.04, unidade: "%" },
      motivo: "conflito_de_valores",
    };
    const [cdi] = cartoes(await html(async () => [divergente]));

    assert.match(cdi, /valores divergentes recebidos em 11\/06\/2026/);
  });
});
