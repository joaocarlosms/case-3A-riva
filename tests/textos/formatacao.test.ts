import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  formatarData,
  formatarMotivo,
  formatarPainel,
  formatarReferencia,
  formatarStatus,
  formatarValor,
  nomeDaSerie,
  orientacao,
} from "../../src/common/utils/formatacao.ts";
import { FIM_DO_DIA_2 } from "../../src/configs/cenario.ts";
import type { Observacao, SituacaoSerie } from "../../src/domain/tipos.ts";

// Os blocos ```text do contrato: o fim do dia 2 e a série sem dados.
const contrato = readFileSync(
  new URL("../../specs/001-ultimo-valor-confiavel/contracts/saida-terminal.md", import.meta.url),
  "utf8",
);
const [FIM_DO_DIA_2_CONTRATO, SEM_DADOS_CONTRATO] = [...contrato.matchAll(/```text\n([\s\S]*?)\n```/g)].map(
  (bloco) => bloco[1],
);

// Dados do anexo do case.
const CDI_10_06: Observacao = { indicador: "cdi", referencia: "2026-06-10", valor: 0.04, unidade: "%" };
const IPCA_05: Observacao = { indicador: "ipca", referencia: "2026-05", valor: 0.35, unidade: "%" };
const [CDI_ESPERADO, IPCA_ESPERADO] = FIM_DO_DIA_2.esperadas;

const CDI_ATRASADO: SituacaoSerie = {
  indicador: "cdi",
  status: "atrasado",
  ultima: CDI_10_06,
  esperada: CDI_ESPERADO,
  motivo: "fonte_indisponivel",
};
const IPCA_VIGENTE: SituacaoSerie = {
  indicador: "ipca",
  status: "vigente",
  ultima: IPCA_05,
  esperada: IPCA_ESPERADO,
  motivo: null,
};
// Situação hipotética do contrato, não acontece no case.
const CDI_SEM_DADOS: SituacaoSerie = { ...CDI_ATRASADO, status: "sem_dados", ultima: null };

describe("formatacao", () => {
  it("datas e referências a partir do texto", () => {
    assert.equal(formatarData("2026-06-11"), "11/06/2026");
    assert.equal(formatarData("2026-05"), "05/2026");
  });

  it("valor com 3 casas no CDI, 2 no IPCA, vírgula e unidade", () => {
    assert.equal(formatarValor(CDI_10_06), "0,040%");
    assert.equal(formatarValor(IPCA_05), "0,35%");
    assert.equal(formatarValor(null), "sem valor confiável");
  });

  it("valor negativo do IPCA (dado criado por nós)", () => {
    assert.equal(formatarValor({ ...IPCA_05, valor: -0.1 }), "-0,10%");
  });

  it("referência da última observação, ou traço", () => {
    assert.equal(formatarReferencia(CDI_10_06), "10/06/2026");
    assert.equal(formatarReferencia(IPCA_05), "05/2026");
    assert.equal(formatarReferencia(null), "-");
  });

  it("textos do motivo, conforme o contrato", () => {
    const data = "2026-06-11";
    assert.equal(formatarMotivo("fonte_indisponivel", data), "fonte indisponível em 11/06/2026");
    assert.equal(formatarMotivo("erro_requisicao", data), "erro na chamada à fonte em 11/06/2026");
    assert.equal(formatarMotivo("resposta_invalida", data), "resposta da fonte fora do contrato em 11/06/2026");
    assert.equal(formatarMotivo("conflito_de_valores", data), "valores divergentes recebidos em 11/06/2026");
    assert.equal(formatarMotivo("coleta_nao_executada", data), "coleta não executada");
    assert.equal(formatarMotivo("referencia_nao_publicada", data), "referência não publicada pela fonte");
  });

  it("orientação só quando a série não está vigente", () => {
    assert.equal(
      orientacao(CDI_ATRASADO),
      "A atualização de 11/06/2026 não chegou. Ao usar este valor, informe a data de referência.",
    );
    assert.equal(orientacao(CDI_SEM_DADOS), "Não há valor confiável para informar ao cliente.");
    assert.equal(orientacao(IPCA_VIGENTE), null);
  });

  it("texto do fim do dia 2 igual ao do contrato", () => {
    assert.equal(formatarPainel(FIM_DO_DIA_2.data, [CDI_ATRASADO, IPCA_VIGENTE]), FIM_DO_DIA_2_CONTRATO);
  });

  it("série sem dados igual ao contrato (situação hipotética)", () => {
    const [, serie] = formatarPainel(FIM_DO_DIA_2.data, [CDI_SEM_DADOS]).split("\n\n");

    assert.equal(serie, SEM_DADOS_CONTRATO);
  });
});

it("nome da série e status têm o mesmo texto no terminal e na página", () => {
  assert.equal(nomeDaSerie("cdi"), "CDI (diário)");
  assert.equal(nomeDaSerie("ipca"), "IPCA (mensal)");
  assert.deepEqual(
    (["vigente", "atrasado", "sem_dados"] as const).map(formatarStatus),
    ["VIGENTE", "ATRASADO", "SEM DADOS"],
  );
});
