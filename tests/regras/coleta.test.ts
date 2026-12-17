import assert from "node:assert/strict";
import { describe, test } from "node:test";
import cdiDia1 from "../../src/common/mocks/cdi-2026-06-10.json" with { type: "json" };
import cdiDia2 from "../../src/common/mocks/cdi-2026-06-11.json" with { type: "json" };
import { processarColeta } from "../../src/domain/coleta.ts";
import type { Observacao, RespostaFonte } from "../../src/domain/tipos.ts";

const DIA_1 = "2026-06-10";
const DIA_2 = "2026-06-11";
const CDI_DIA_1: Observacao = { indicador: "cdi", referencia: DIA_1, valor: 0.04, unidade: "%" };

/** Resposta 200 que não vem do anexo: criada por nós para o teste. */
function criadaPorNos(corpo: unknown): RespostaFonte {
  return { statusHttp: 200, corpo };
}

describe("US2: receber o mesmo registro sem duplicar", () => {
  test("dois registros iguais na mesma resposta geram uma única observação", () => {
    const coleta = processarColeta([], "cdi", DIA_1, cdiDia1);

    assert.equal(coleta.registro.resultado, "sucesso");
    assert.deepEqual(coleta.novas, [CDI_DIA_1]);
    assert.deepEqual(coleta.repetidas, [CDI_DIA_1]);
    assert.deepEqual(coleta.registro.conflitos, []);
  });

  test("processar a mesma resposta de novo não cria observações", () => {
    const primeira = processarColeta([], "cdi", DIA_1, cdiDia1);
    const segunda = processarColeta(primeira.novas, "cdi", DIA_1, cdiDia1);

    assert.equal(segunda.registro.resultado, "sucesso");
    assert.deepEqual(segunda.novas, []);
    assert.deepEqual(segunda.repetidas, [CDI_DIA_1, CDI_DIA_1]);
    assert.deepEqual(segunda.registro.conflitos, []);
  });

  test("mesmo valor do dia anterior em outra referência é uma nova observação", () => {
    const corpo = [{ referencia: DIA_2, valor: 0.04, unidade: "%" }];
    const coleta = processarColeta([CDI_DIA_1], "cdi", DIA_2, criadaPorNos(corpo));

    assert.deepEqual(coleta.novas, [{ ...CDI_DIA_1, referencia: DIA_2 }]);
    assert.deepEqual(coleta.repetidas, []);
  });
});

describe("classificação do código HTTP", () => {
  test("503 do anexo é fonte indisponível e não gera observações", () => {
    const coleta = processarColeta([CDI_DIA_1], "cdi", DIA_2, cdiDia2);

    assert.deepEqual(coleta.registro, {
      indicador: "cdi",
      dataColeta: DIA_2,
      resultado: "fonte_indisponivel",
      conflitos: [],
      rejeitados: 0,
      novas: 0,
      repetidas: 0,
    });
    assert.deepEqual(coleta.novas, []);
    assert.deepEqual(coleta.repetidas, []);
  });

  // Códigos criados por nós: o anexo só traz o 503.
  test("429 é fonte indisponível e 400 é erro na requisição", () => {
    const resultado = (statusHttp: number) =>
      processarColeta([], "cdi", DIA_2, { statusHttp, corpo: {} }).registro.resultado;

    assert.equal(resultado(429), "fonte_indisponivel");
    assert.equal(resultado(400), "erro_requisicao");
  });
});

describe("US3: não exibir dado duvidoso", () => {
  test("outro valor para referência gravada mantém a gravada e registra o conflito", () => {
    const divergente = { referencia: DIA_1, valor: 0.05, unidade: "%" };
    const corpo = [{ referencia: DIA_1, valor: 0.04, unidade: "%" }, divergente];
    const coleta = processarColeta([CDI_DIA_1], "cdi", DIA_1, criadaPorNos(corpo));

    assert.equal(coleta.registro.resultado, "sucesso");
    assert.deepEqual(coleta.novas, []);
    assert.deepEqual(coleta.repetidas, [CDI_DIA_1]);
    assert.deepEqual(coleta.registro.conflitos, [{ indicador: "cdi", ...divergente }]);
  });

  test("valores diferentes para referência nova: nenhum é gravado e todos viram conflito", () => {
    const valoresPorResposta = [
      [0.04, 0.05],
      [0.05, 0.04],
      [0.04, 0.04, 0.05],
      [0.04, 0.05, 0.04],
      [0.05, 0.04, 0.04],
      [0.04, 0.05, 0.06],
    ];

    for (const valores of valoresPorResposta) {
      const corpo = valores.map((valor) => ({ referencia: DIA_1, valor, unidade: "%" }));
      const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos(corpo));
      const recebidas = valores.map((valor) => ({ ...CDI_DIA_1, valor }));

      assert.equal(coleta.registro.resultado, "sucesso", String(valores));
      assert.deepEqual(coleta.novas, [], String(valores));
      assert.deepEqual(coleta.repetidas, [], String(valores));
      assert.deepEqual(coleta.registro.conflitos, recebidas, String(valores));
    }
  });

  test("conflito em uma referência nova não impede gravar outra da mesma resposta", () => {
    const corpo = [
      { referencia: "2026-06-09", valor: 0.04, unidade: "%" },
      { referencia: "2026-06-09", valor: 0.05, unidade: "%" },
      { referencia: DIA_1, valor: 0.04, unidade: "%" },
    ];
    const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos(corpo));

    assert.deepEqual(coleta.novas, [CDI_DIA_1]);
    assert.equal(coleta.registro.conflitos.length, 2);
  });

  // Todos fora do contrato, por motivos diferentes.
  const INVALIDOS = [
    { referencia: "2026-06", valor: 0.04, unidade: "%" },
    { referencia: "2026-02-30", valor: 0.04, unidade: "%" },
    { referencia: DIA_2, valor: 0.04, unidade: "%" }, // posterior à coleta
    { referencia: DIA_1, valor: "0.04", unidade: "%" },
    { referencia: DIA_1, valor: 0.04, unidade: "bps" },
  ];

  test("9 itens válidos e 1 com unidade errada: os 9 são aproveitados e 1 é rejeitado", () => {
    const validos = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((dia) => ({
      referencia: `2026-06-0${dia}`,
      valor: 0.04,
      unidade: "%",
    }));
    const corpo = [...validos, { referencia: DIA_1, valor: 0.04, unidade: "bps" }];
    const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos(corpo));

    assert.equal(coleta.registro.resultado, "sucesso");
    assert.equal(coleta.registro.rejeitados, 1);
    assert.deepEqual(coleta.novas, validos.map((item) => ({ indicador: "cdi", ...item })));
  });

  test("cada tipo de item inválido é descartado sem afetar o válido", () => {
    for (const invalido of INVALIDOS) {
      const valido = { referencia: DIA_1, valor: 0.04, unidade: "%" };
      const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos([invalido, valido]));

      assert.deepEqual(coleta.novas, [CDI_DIA_1], JSON.stringify(invalido));
      assert.equal(coleta.registro.rejeitados, 1);
    }
  });

  test("sem nenhum item válido, a resposta é inválida e nada é gravado", () => {
    const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos(INVALIDOS));

    assert.equal(coleta.registro.resultado, "resposta_invalida");
    assert.equal(coleta.registro.rejeitados, INVALIDOS.length);
    assert.deepEqual(coleta.novas, []);
  });

  test("lista vazia é sucesso sem observações", () => {
    const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos([]));

    assert.equal(coleta.registro.resultado, "sucesso");
    assert.deepEqual(coleta.novas, []);
  });

  test("resposta muito grande não interrompe a coleta", () => {
    for (const divergente of [0.04, 0.05]) {
      const corpo = Array.from({ length: 200_000 }, () => ({ referencia: DIA_1, valor: 0.04, unidade: "%" }));
      corpo[0].valor = divergente;
      const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos(corpo));

      assert.equal(coleta.registro.resultado, "sucesso");
      assert.equal(coleta.novas.length, divergente === 0.04 ? 1 : 0);
    }
  });

  test("corpo 200 que não é uma lista é resposta inválida", () => {
    const coleta = processarColeta([], "cdi", DIA_1, criadaPorNos(cdiDia2.corpo));
    assert.equal(coleta.registro.resultado, "resposta_invalida");
  });
});

test("as quantidades da coleta somam os itens recebidos (dados criados por nós)", () => {
  const item = (referencia: string, valor: unknown) => ({ referencia, valor, unidade: "%" });
  const corpo = [
    item("2026-06-08", 0.04), // nova
    item("2026-06-08", 0.04), // repetida na mesma resposta
    item(DIA_1, 0.04), // repetida: já gravada
    item(DIA_1, 0.05), // conflito com a gravada
    item("2026-06-09", "0.04"), // rejeitada
  ];
  const { registro } = processarColeta([CDI_DIA_1], "cdi", DIA_1, criadaPorNos(corpo));

  assert.equal(registro.novas, 1);
  assert.equal(registro.repetidas, 2);
  assert.equal(registro.conflitos.length, 1);
  assert.equal(registro.rejeitados, 1);
  assert.equal(registro.novas + registro.repetidas + registro.conflitos.length + registro.rejeitados, corpo.length);
});
