import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { alertasAbertos } from "../../src/domain/alertas.ts";
import { alertasDaJanela, falhasSeguidas } from "../../src/domain/alertas-janela.ts";
import { situacaoDaSerie } from "../../src/domain/situacao.ts";
import type { Expectativa, Observacao, RegistroColeta } from "../../src/domain/tipos.ts";

// Todos os dados deste arquivo foram criados por nós.
const CDI_10: Observacao = { indicador: "cdi", referencia: "2026-06-10", valor: 0.04, unidade: "%" };
const CDI: Expectativa = { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" };

function coleta(dados: Partial<RegistroColeta> = {}): RegistroColeta {
  return {
    indicador: "cdi",
    dataColeta: "2026-06-11",
    resultado: "sucesso",
    conflitos: [],
    rejeitados: 0,
    novas: 0,
    repetidas: 0,
    ...dados,
  };
}

const FALHA = coleta({ resultado: "fonte_indisponivel" });
const SEM_O_DADO = coleta({ repetidas: 1 });

/** `coletas` na ordem em que aconteceram; as regras recebem a mais recente primeiro. */
function tiposNaJanela(coletas: RegistroColeta[], observacoes = [CDI_10]): string[] {
  const recentes = coletas.toReversed();
  const daSerie = recentes.find((c) => c.indicador === "cdi" && c.dataColeta === CDI.dataColeta);
  const situacao = situacaoDaSerie(CDI, observacoes, daSerie ?? null);
  return alertasDaJanela(alertasAbertos([situacao], recentes, observacoes), recentes).map((a) => a.tipo);
}

describe("falhas seguidas da fonte", () => {
  it("só a terceira exige ação", () => {
    assert.deepEqual(tiposNaJanela([FALHA]), []);
    assert.deepEqual(tiposNaJanela([FALHA, FALHA]), []);
    assert.deepEqual(tiposNaJanela([FALHA, FALHA, FALHA]), ["referencia_ausente"]);
  });

  it("uma resposta no meio recomeça a contagem", () => {
    assert.equal(falhasSeguidas([FALHA, SEM_O_DADO, FALHA, FALHA], CDI), 1);
    assert.deepEqual(tiposNaJanela([FALHA, FALHA, SEM_O_DADO, FALHA]), []);
  });

  it("depois da terceira, uma resposta sem o dado não encerra o alerta", () => {
    assert.deepEqual(tiposNaJanela([FALHA, FALHA, FALHA, SEM_O_DADO]), ["referencia_ausente"]);
  });

  it("não soma falhas de outra série nem de outra data", () => {
    const ipca = { ...FALHA, indicador: "ipca" } as const;
    const ontem = { ...FALHA, dataColeta: "2026-06-10" };
    assert.deepEqual(tiposNaJanela([ontem, FALHA, ipca, FALHA]), []);
    assert.deepEqual(tiposNaJanela([FALHA, ipca, FALHA, ipca, FALHA]), ["referencia_ausente"]);
  });
});

describe("o que alerta na hora e o que espera o fim da janela", () => {
  it("chamada recusada, resposta inválida, item rejeitado e conflito alertam na primeira vez", () => {
    assert.deepEqual(tiposNaJanela([coleta({ resultado: "erro_requisicao" })]), ["referencia_ausente"]);
    assert.deepEqual(tiposNaJanela([coleta({ resultado: "resposta_invalida" })]), ["referencia_ausente"]);
    assert.deepEqual(tiposNaJanela([coleta({ rejeitados: 1 })]), ["referencia_ausente"]);
    assert.deepEqual(tiposNaJanela([coleta({ conflitos: [{ ...CDI_10, valor: 0.05 }] })]), ["conflito"]);
  });

  it("problema de contrato com a série vigente também alerta", () => {
    const vigente = [CDI_10, { ...CDI_10, referencia: "2026-06-11" }];
    assert.deepEqual(tiposNaJanela([coleta({ novas: 1, rejeitados: 1 })], vigente), ["erro_de_contrato"]);
  });

  it("coleta não executada e referência não publicada esperam", () => {
    assert.deepEqual(tiposNaJanela([]), []);
    assert.deepEqual(tiposNaJanela([SEM_O_DADO]), []);
  });
});
