import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { montarPainel } from "../../src/containers/painel.ts";
import type { Expectativa, RespostaFonte } from "../../src/domain/tipos.ts";
import type { Evento } from "../../src/services/registro.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";

// Todos os dados deste arquivo foram criados por nós.
const CDI: Expectativa = { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" };
const FALHA: RespostaFonte = { statusHttp: 503, corpo: null };
const RECUSADA: RespostaFonte = { statusHttp: 400, corpo: null };
const cdi = (...valores: number[]): RespostaFonte => ({
  statusHttp: 200,
  corpo: valores.map((valor) => ({ referencia: "2026-06-11", valor, unidade: "%" })),
});

async function executarTodas(
  t: TestContext,
  respostas: RespostaFonte[],
  { fimDaJanela = false, registrar }: { fimDaJanela?: boolean; registrar?: (e: Evento) => void } = {},
) {
  const repositorio = await criarRepositorioPglite();
  t.after(() => repositorio.encerrar());
  let proxima = 0;
  const painel = montarPainel({ buscar: async () => respostas[proxima++] }, repositorio, registrar);

  const resultados = [];
  for (let i = 0; i < respostas.length; i++) {
    resultados.push(await painel.executar(CDI, fimDaJanela && i === respostas.length - 1));
  }
  return resultados;
}

type Resultados = Awaited<ReturnType<typeof executarTodas>>;
const novos = (resultados: Resultados) => resultados.map((r) => r.novos.map((a) => a.tipo).join());
const encerrados = (resultados: Resultados) => resultados.map((r) => r.encerrados.map((a) => a.tipo).join());

describe("execução da coleta com alertas", () => {
  it("avisa só na terceira falha e encerra quando o dado chega", async (t) => {
    const resultados = await executarTodas(t, [FALHA, FALHA, FALHA, FALHA, cdi(0.041)]);

    assert.deepEqual(novos(resultados), ["", "", "referencia_ausente", "", ""]);
    assert.deepEqual(encerrados(resultados), ["", "", "", "", "referencia_ausente"]);
    assert.deepEqual(resultados.map((r) => r.falhasSeguidas), [1, 2, 3, 4, 0]);
    assert.deepEqual(resultados.map((r) => r.abertos.length), [0, 0, 1, 1, 0]);
    assert.equal(resultados[3].coleta.resultado, "fonte_indisponivel");
    assert.equal(resultados[4].situacao.status, "vigente");
  });

  it("o fim da janela não repete o alerta", async (t) => {
    const resultados = await executarTodas(t, [FALHA, FALHA, FALHA, FALHA], { fimDaJanela: true });
    assert.deepEqual(novos(resultados), ["", "", "referencia_ausente", ""]);
  });

  it("o fim da janela avisa o que ainda não foi avisado", async (t) => {
    assert.deepEqual(novos(await executarTodas(t, [FALHA, FALHA], { fimDaJanela: true })), ["", "referencia_ausente"]);
    assert.deepEqual(novos(await executarTodas(t, [cdi()], { fimDaJanela: true })), ["referencia_ausente"]);
  });

  it("se a fonte passa a recusar a chamada, não há outro alerta para o mesmo dado", async (t) => {
    const resultados = await executarTodas(t, [FALHA, FALHA, FALHA, RECUSADA, FALHA]);
    assert.deepEqual(novos(resultados), ["", "", "referencia_ausente", "", ""]);
    assert.deepEqual(encerrados(resultados), ["", "", "", "", ""]);
    assert.equal(resultados[3].situacao.motivo, "erro_requisicao");
  });

  it("o dado que chega com valores divergentes vira conflito, e não alerta encerrado", async (t) => {
    const resultados = await executarTodas(t, [FALHA, FALHA, FALHA, cdi(0.041, 0.045)]);
    assert.deepEqual(novos(resultados), ["", "", "referencia_ausente", "conflito"]);
    assert.deepEqual(encerrados(resultados), ["", "", "", ""]);
  });

  it("cada alerta novo gera um registro, e sem registrador nada é escrito", async (t) => {
    const log = t.mock.method(console, "log", () => {});
    const eventos: string[] = [];
    const respostas = [FALHA, FALHA, FALHA, FALHA];
    await executarTodas(t, respostas, { registrar: (e) => eventos.push(e.evento) });
    await executarTodas(t, respostas);

    assert.deepEqual(eventos, ["coleta", "coleta", "coleta", "alerta", "coleta"]);
    assert.equal(log.mock.callCount(), 0);
  });
});
