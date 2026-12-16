import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { textoDoAlerta } from "../../src/common/utils/texto-alerta.ts";
import { alertasAbertos } from "../../src/domain/alertas.ts";
import type { MotivoSituacao, Observacao, RegistroColeta, SituacaoSerie } from "../../src/domain/tipos.ts";

const CDI_10: Observacao = { indicador: "cdi", referencia: "2026-06-10", valor: 0.04, unidade: "%" };
const CDI_ESPERADO = { indicador: "cdi", referencia: "2026-06-11", dataColeta: "2026-06-11" } as const;

const ATRASADO: SituacaoSerie = {
  indicador: "cdi",
  status: "atrasado",
  ultima: CDI_10,
  esperada: CDI_ESPERADO,
  motivo: "fonte_indisponivel",
};
const VIGENTE: SituacaoSerie = {
  ...ATRASADO,
  status: "vigente",
  ultima: { ...CDI_10, referencia: "2026-06-11" },
  motivo: null,
};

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

// O primeiro caso é o do case; os demais dados foram criados por nós.
describe("referência que não chegou", () => {
  it("fim do dia 2: um alerta, com impacto, motivo e ação", () => {
    const alertas = alertasAbertos([ATRASADO], [FALHA], [CDI_10]);

    assert.deepEqual(alertas.map(textoDoAlerta), [
      {
        problema: "CDI de 11/06/2026 não foi recebido",
        impacto: "O painel mostra 0,040%, referência 10/06/2026, como atrasado.",
        motivo: "fonte indisponível em 11/06/2026",
        acao: "Verificar a fonte e, se a falha continuar, avisar a equipe comercial.",
      },
    ]);
  });

  it("some quando a referência chega, mesmo com a falha anterior registrada", () => {
    assert.deepEqual(alertasAbertos([VIGENTE], [coleta({ novas: 1 }), FALHA], [CDI_10]), []);
  });

  it("a ação muda conforme o motivo", () => {
    const acoes: [MotivoSituacao, RegExp][] = [
      ["erro_requisicao", /última versão publicada/],
      ["resposta_invalida", /última versão publicada/],
      ["coleta_nao_executada", /por que o coletor não rodou/],
      ["referencia_nao_publicada", /quando a referência será publicada/],
    ];
    for (const [motivo, acao] of acoes) {
      const [alerta] = alertasAbertos([{ ...ATRASADO, motivo }], [], [CDI_10]);
      assert.match(textoDoAlerta(alerta).acao, acao);
    }
  });

  it("série sem dados diz que o painel não mostra valor", () => {
    const [alerta] = alertasAbertos([{ ...ATRASADO, status: "sem_dados", ultima: null }], [FALHA], []);
    assert.equal(textoDoAlerta(alerta).impacto, "O painel não mostra valor para esta série.");
  });
});

describe("conflito de valores", () => {
  const divergente = { ...CDI_10, valor: 0.05 };

  it("mostra o gravado e o recebido, uma vez só, mesmo repetido em várias coletas", () => {
    const conflito = coleta({ conflitos: [divergente] });
    const alertas = alertasAbertos([VIGENTE], [conflito, conflito], [CDI_10]);

    assert.deepEqual(alertas.map(textoDoAlerta), [
      {
        problema: "CDI de 10/06/2026 tem valores divergentes",
        impacto: "O painel mantém 0,040% para 10/06/2026 até alguém conferir.",
        motivo: "a fonte enviou 0,040% e depois 0,050% para a mesma referência",
        acao: "Conferir na publicação oficial qual valor está correto.",
      },
    ]);
  });

  it("uma diferença pequena não some no arredondamento", () => {
    const conflito = coleta({ conflitos: [{ ...CDI_10, valor: 0.0404 }] });
    const [alerta] = alertasAbertos([VIGENTE], [conflito], [CDI_10]);
    assert.equal(textoDoAlerta(alerta).motivo, "a fonte enviou 0,040% e depois 0,0404% para a mesma referência");
  });

  it("na referência esperada, substitui o alerta de ausência", () => {
    const conflitos = [0.04, 0.05].map((valor) => ({ ...CDI_10, referencia: "2026-06-11", valor }));
    const alertas = alertasAbertos(
      [{ ...ATRASADO, motivo: "conflito_de_valores" }],
      [coleta({ conflitos })],
      [CDI_10],
    );

    assert.deepEqual(alertas.map((a) => a.tipo), ["conflito"]);
    const texto = textoDoAlerta(alertas[0]);
    assert.equal(texto.impacto, "Nenhum valor dessa referência foi gravado.");
    assert.equal(texto.motivo, "recebido 0,040% e 0,050%");
  });

  it("em outra referência, não esconde a ausência", () => {
    const alertas = alertasAbertos([ATRASADO], [FALHA, coleta({ conflitos: [divergente] })], [CDI_10]);
    assert.deepEqual(alertas.map((a) => a.tipo), ["referencia_ausente", "conflito"]);
  });

  it("deixa de existir se o valor gravado passa a ser o recebido", () => {
    assert.deepEqual(alertasAbertos([VIGENTE], [coleta({ conflitos: [divergente] })], [divergente]), []);
  });
});

describe("problema no contrato", () => {
  it("itens rejeitados alertam mesmo com a série vigente", () => {
    const [alerta, ...outros] = alertasAbertos([VIGENTE], [coleta({ novas: 1, rejeitados: 1 })], [CDI_10]);

    assert.deepEqual(outros, []);
    assert.deepEqual(textoDoAlerta(alerta), {
      problema: "CDI: resposta da fonte com problema",
      impacto: "O painel mostra 0,040%, referência 11/06/2026, como vigente.",
      motivo: "1 item fora do contrato em 11/06/2026",
      acao: "Verificar a última versão publicada e se o contrato da fonte mudou.",
    });
  });

  it("chamada recusada e resposta inválida têm o motivo da coleta", () => {
    const motivo = (dados: Partial<RegistroColeta>) =>
      textoDoAlerta(alertasAbertos([VIGENTE], [coleta(dados)], [])[0]).motivo;

    assert.equal(motivo({ resultado: "erro_requisicao" }), "erro na chamada à fonte em 11/06/2026");
    assert.equal(
      motivo({ resultado: "resposta_invalida", rejeitados: 2 }),
      "resposta da fonte fora do contrato em 11/06/2026",
    );
    assert.equal(motivo({ rejeitados: 2 }), "2 itens fora do contrato em 11/06/2026");
  });

  it("só a coleta mais recente conta, e não repete o alerta de ausência", () => {
    const invalida = coleta({ resultado: "resposta_invalida" });

    assert.deepEqual(alertasAbertos([VIGENTE], [coleta(), invalida], []), []);
    assert.deepEqual(
      alertasAbertos([{ ...ATRASADO, motivo: "resposta_invalida" }], [invalida], []).map((a) => a.tipo),
      ["referencia_ausente"],
    );
  });

  it("uma série não usa as coletas da outra", () => {
    assert.deepEqual(alertasAbertos([VIGENTE], [coleta({ indicador: "ipca", rejeitados: 1 })], []), []);
  });
});
