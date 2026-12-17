import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { criarRepositorioMemoria } from "../../src/services/repositorio-memoria.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";
import type { Observacao, RegistroColeta, Repositorio } from "../../src/domain/tipos.ts";

// Do anexo do case: CDI de 10/06/2026.
const cdiDia10: Observacao = { indicador: "cdi", referencia: "2026-06-10", valor: 0.04, unidade: "%" };

/** A classificação é das regras; aqui só interessa o que o banco faz com ela. */
const gravar = (repositorio: Repositorio, registro: RegistroColeta, novas: Observacao[]) =>
  repositorio.gravarColeta(registro.indicador, () => ({ registro, novas }));

function coleta(dataColeta: string, conflitos: Observacao[] = []): RegistroColeta {
  return { indicador: "cdi", dataColeta, resultado: "sucesso", conflitos, rejeitados: 0, novas: 0, repetidas: 0 };
}

const ARMAZENAMENTOS = {
  "banco em memória (PGlite)": criarRepositorioPglite,
  "listas em memória": async () => criarRepositorioMemoria(),
};

for (const [nome, criar] of Object.entries(ARMAZENAMENTOS)) describe(nome, () => {
  test("gravar a mesma observação duas vezes mantém uma linha, com o valor como número", async (t) => {
    const repositorio = await criar();
    t.after(() => repositorio.encerrar());

    await gravar(repositorio, coleta("2026-06-10"), [cdiDia10]);
    await gravar(repositorio, coleta("2026-06-10"), [cdiDia10]);

    assert.deepEqual(await repositorio.listarObservacoes("cdi"), [cdiDia10]);
    assert.deepEqual(await repositorio.listarObservacoes("ipca"), []);
  });

  test("a observação gravada não é alterada por uma gravação posterior", async (t) => {
    const repositorio = await criar();
    t.after(() => repositorio.encerrar());

    // Criado para o teste: outro valor para a mesma referência.
    const outroValor: Observacao = { ...cdiDia10, valor: 0.05 };

    await gravar(repositorio, coleta("2026-06-10"), [cdiDia10]);
    await gravar(repositorio, coleta("2026-06-11"), [outroValor]);

    assert.deepEqual(await repositorio.listarObservacoes("cdi"), [cdiDia10]);
  });

  test("coletaMaisRecente devolve null sem coleta e a de maior id quando há mais de uma", async (t) => {
    const repositorio = await criar();
    t.after(() => repositorio.encerrar());

    assert.equal(await repositorio.coletaMaisRecente("cdi", "2026-06-11"), null);

    // Criado para o teste: duas coletas na mesma data, a primeira com falha.
    const falha: RegistroColeta = { ...coleta("2026-06-11"), resultado: "fonte_indisponivel" };
    await gravar(repositorio, falha, []);
    await gravar(repositorio, coleta("2026-06-11"), []);

    assert.deepEqual(await repositorio.coletaMaisRecente("cdi", "2026-06-11"), coleta("2026-06-11"));
    assert.equal(await repositorio.coletaMaisRecente("ipca", "2026-06-11"), null);
  });

  test("se uma parte da gravação falha, nada fica gravado", async (t) => {
    const repositorio = await criar();
    t.after(() => repositorio.encerrar());

    // Criado para o teste: um valor que o banco recusa, depois de uma observação válida.
    const invalida = { ...cdiDia10, referencia: "2026-06-11", valor: "não é número" } as unknown as Observacao;

    await assert.rejects(gravar(repositorio, coleta("2026-06-11"), [cdiDia10, invalida]));

    assert.deepEqual(await repositorio.listarObservacoes("cdi"), []);
    assert.equal(await repositorio.coletaMaisRecente("cdi", "2026-06-11"), null);
  });

  test("os conflitos e os rejeitados voltam iguais aos gravados", async (t) => {
    const repositorio = await criar();
    t.after(() => repositorio.encerrar());

    // Criado para o teste: dois valores divergentes recebidos para a mesma referência.
    const conflitos: Observacao[] = [
      { ...cdiDia10, referencia: "2026-06-11", valor: 0.04 },
      { ...cdiDia10, referencia: "2026-06-11", valor: 0.05 },
    ];

    const registro = { ...coleta("2026-06-11", conflitos), rejeitados: 3, novas: 2, repetidas: 4 };
    await gravar(repositorio, registro, []);

    assert.deepEqual(await repositorio.coletaMaisRecente("cdi", "2026-06-11"), registro);
    assert.deepEqual(await repositorio.listarObservacoes("cdi"), []);
  });

  test("lista as coletas da mais recente para a mais antiga", async (t) => {
    const repositorio = await criar();
    t.after(() => repositorio.encerrar());
    assert.deepEqual(await repositorio.listarColetas(), []);

    await gravar(repositorio, coleta("2026-06-10"), [cdiDia10]);
    await gravar(repositorio, { ...coleta("2026-06-10"), indicador: "ipca" }, []);
    await gravar(repositorio, coleta("2026-06-11"), []);

    assert.deepEqual(
      (await repositorio.listarColetas()).map((c) => `${c.indicador} ${c.dataColeta}`),
      ["cdi 2026-06-11", "ipca 2026-06-10", "cdi 2026-06-10"],
    );
  });

  test("a classificação recebe só as observações já gravadas da série", async (t) => {
    const repositorio = await criar();
    t.after(() => repositorio.encerrar());
    await gravar(repositorio, coleta("2026-06-10"), [cdiDia10]);

    const recebidas: Observacao[][] = [];
    for (const indicador of ["cdi", "ipca"] as const) {
      const registro = await repositorio.gravarColeta(indicador, (gravadas) => {
        recebidas.push(gravadas);
        return { registro: { ...coleta("2026-06-11"), indicador }, novas: [] };
      });
      assert.equal(registro.indicador, indicador);
    }

    assert.deepEqual(recebidas, [[cdiDia10], []]);
  });
});
