import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import pg from "pg";
import { FIM_DO_DIA_2 } from "../../src/configs/cenario.ts";
import { consultarFimDoDia2, usarBancoGravado } from "../../src/containers/painel-web.ts";
import { criarPainelLocal, montarPainel, processarCenario } from "../../src/containers/painel.ts";
import { prepararBanco, type AbrirBanco } from "../../src/containers/preparacao-banco.ts";
import type { Fonte, Observacao } from "../../src/domain/tipos.ts";
import { fonteExemplos } from "../../src/services/fonte-exemplos.ts";
import { criarRepositorioPostgres } from "../../src/services/repositorio-postgres.ts";
import { responderSaude } from "../../src/services/saude.ts";

// Precisa de um Postgres local e vazio: TESTE_POSTGRES_URL=postgres://postgres:senha@127.0.0.1:porta/postgres
const endereco = new URL(process.env.TESTE_POSTGRES_URL ?? "postgres://postgres:teste@127.0.0.1:5432/postgres");
assert.ok(["127.0.0.1", "localhost"].includes(endereco.hostname), "Este teste só roda em um banco local.");

const BANCO = `teste_${process.pid}`;
const SENHAS = { admin: endereco.password, painel: "senha'do painel", coletor: "senha-do-coletor" };

const abrir: AbrirBanco = async ({ usuario, senha, banco }) => {
  const pool = new pg.Pool({
    host: endereco.hostname,
    port: Number(endereco.port || 5432),
    user: usuario,
    password: senha,
    database: banco,
    max: 5,
  });
  return { pool, encerrar: () => pool.end() };
};

const comoPainel = () => abrir({ usuario: "painel", senha: SENHAS.painel, banco: BANCO });
const comoColetor = () => abrir({ usuario: "coletor", senha: SENHAS.coletor, banco: BANCO });

/** Fonte com um valor criado por nós; não vem do anexo. */
const fonteCom = (referencia: string, valor: number): Fonte => ({
  buscar: async () => ({ statusHttp: 200, corpo: [{ referencia, valor, unidade: "%" }] }),
});

describe("Postgres real", () => {
  const leitura = criarRepositorioPostgres(comoPainel);
  const gravacao = criarRepositorioPostgres(comoColetor);
  const preparar = async () => {
    const linhas: string[] = [];
    await prepararBanco(abrir, { banco: BANCO, senhas: SENHAS }, (linha) => linhas.push(linha));
    return linhas;
  };

  before(async () => {
    assert.deepEqual(await preparar(), [
      `Banco ${BANCO} pronto`,
      "Tabelas e acessos prontos",
      "Coleta do CDI de 10/06/2026: sucesso",
      "Coleta do IPCA de 10/06/2026: sucesso",
      "Coleta do CDI de 11/06/2026: fonte indisponível",
      "Observações gravadas: 2",
    ]);
  });

  after(async () => {
    await leitura.encerrar();
    await gravacao.encerrar();
    const { pool, encerrar } = await abrir({ usuario: "postgres", senha: SENHAS.admin, banco: "postgres" });
    await pool.query(`DROP DATABASE ${BANCO} WITH (FORCE)`);
    await pool.query("DROP ROLE painel");
    await pool.query("DROP ROLE coletor");
    await encerrar();
  });

  it("as visões são iguais às do banco em memória, e abri-las não grava", async (t) => {
    const local = await criarPainelLocal();
    t.after(() => local.encerrar());
    await processarCenario(local);
    const gravado = montarPainel(fonteExemplos, leitura);

    usarBancoGravado(leitura);
    for (let visita = 1; visita <= 10; visita++) {
      assert.deepEqual(await consultarFimDoDia2(), await local.consultar(FIM_DO_DIA_2.esperadas));
      assert.deepEqual(
        await gravado.consultarOperacao(FIM_DO_DIA_2.esperadas),
        await local.consultarOperacao(FIM_DO_DIA_2.esperadas),
      );
    }
    assert.equal((await leitura.listarColetas()).length, 3);
  });

  it("preparar de novo mantém as observações e soma as coletas ao histórico", async () => {
    const antes = [...(await leitura.listarObservacoes("cdi")), ...(await leitura.listarObservacoes("ipca"))];
    assert.equal((await preparar()).at(-1), "Observações gravadas: 2");

    assert.deepEqual([...(await leitura.listarObservacoes("cdi")), ...(await leitura.listarObservacoes("ipca"))], antes);
    assert.equal((await leitura.listarColetas()).length, 6);
  });

  it("o painel só lê; o coletor lê e inclui; nenhum altera, apaga, cria ou administra", async (t) => {
    const incluir = `INSERT INTO observacoes (indicador, referencia, valor, unidade) VALUES ('cdi', '2026-01-02', 1, '%')`;
    const proibidos = [
      "UPDATE observacoes SET valor = 1",
      "DELETE FROM observacoes",
      "TRUNCATE observacoes",
      "UPDATE coletas SET novas = 9",
      "DELETE FROM coletas",
      "DROP TABLE observacoes",
      "CREATE TABLE outra (id int)",
      "CREATE ROLE intruso",
      "CREATE DATABASE intruso",
    ];
    for (const [abrirComo, comandos] of [[comoPainel, [incluir, ...proibidos]], [comoColetor, proibidos]] as const) {
      const { pool, encerrar } = await abrirComo();
      t.after(encerrar);
      for (const comando of comandos) {
        await assert.rejects(pool.query(comando), { code: "42501" }, comando);
      }
      assert.equal((await pool.query("SELECT * FROM observacoes")).rowCount, 2);
    }
  });

  it("em 20 disputas com valores diferentes, fica o primeiro e o outro vira conflito", async () => {
    for (let dia = 1; dia <= 20; dia++) {
      const referencia = `2026-04-${String(dia).padStart(2, "0")}`;
      const antes = (await leitura.listarColetas()).length;
      await Promise.all(
        [0.04, 0.05].map((valor) => montarPainel(fonteCom(referencia, valor), gravacao).coletar("cdi", "2026-06-10")),
      );

      const gravadas = (await leitura.listarObservacoes("cdi")).filter((o) => o.referencia === referencia);
      const coletas = (await leitura.listarColetas()).slice(0, -antes);
      const conflitos: Observacao[] = coletas.flatMap((c) => c.conflitos);
      assert.equal(gravadas.length, 1, referencia);
      assert.equal(conflitos.length, 1, referencia);
      assert.equal(conflitos[0].valor + gravadas[0].valor, 0.04 + 0.05);
    }
  });

  it("uma disputa com o mesmo valor não cria conflito", async () => {
    await Promise.all(
      [1, 2].map(() => montarPainel(fonteCom("2026-03-02", 0.04), gravacao).coletar("cdi", "2026-06-10")),
    );
    const [segunda, primeira] = await leitura.listarColetas();
    assert.deepEqual([primeira.novas, primeira.repetidas, primeira.conflitos], [1, 0, []]);
    assert.deepEqual([segunda.novas, segunda.repetidas, segunda.conflitos], [0, 1, []]);
  });

  it("banco fora do ar responde 503 e volta sem reiniciar, sem mostrar endereço nem usuário", async (t) => {
    const log = t.mock.method(console, "error", () => {});
    let noAr = false;
    const instavel = criarRepositorioPostgres(async () => {
      if (noAr) return comoPainel();
      return abrir({ usuario: "painel", senha: "errada", banco: BANCO });
    });
    const recusado = criarRepositorioPostgres(async () => {
      if (!noAr) throw Object.assign(new Error("connect ECONNREFUSED 203.0.113.7:3307"), { code: "ECONNREFUSED" });
      return comoPainel();
    });
    t.after(() => Promise.all([instavel.encerrar(), recusado.encerrar()]));

    usarBancoGravado(instavel);
    assert.equal((await responderSaude(consultarFimDoDia2)).status, 503);
    usarBancoGravado(recusado);
    assert.equal((await responderSaude(consultarFimDoDia2)).status, 503);
    noAr = true;
    assert.equal((await responderSaude(consultarFimDoDia2)).status, 200);

    const registrado = log.mock.calls.map(({ arguments: partes }) => partes.map(String).join(" ")).join("\n");
    assert.match(registrado, /recusou o acesso/);
    assert.doesNotMatch(registrado, /203\.0\.113\.7|user "painel"|errada/);
  });

  it("banco sem tabelas orienta a prepará-lo", async (t) => {
    const vazio = criarRepositorioPostgres(() =>
      abrir({ usuario: "postgres", senha: SENHAS.admin, banco: "postgres" }),
    );
    t.after(() => vazio.encerrar());
    await assert.rejects(vazio.listarObservacoes("cdi"), /npm run banco:preparar/);
  });
});
