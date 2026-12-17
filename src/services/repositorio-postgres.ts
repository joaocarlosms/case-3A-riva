import type { Pool, PoolClient } from "pg";
import type { Repositorio } from "../domain/tipos.ts";
import { criarRepositorioSql, type Banco, type Consultar } from "./repositorio-sql.ts";

export interface Conexoes {
  pool: Pool;
  encerrar(): Promise<void>;
}

const PREPARE = 'Rode "npm run banco:preparar".';

/** Códigos do Postgres que têm uma orientação própria. */
const ORIENTACOES: Record<string, string> = {
  "28P01": "O banco recusou o acesso. Confira as senhas no .env.local.",
  "3D000": `O banco configurado não existe. ${PREPARE}`,
  "42P01": `O banco ainda não tem as tabelas. ${PREPARE}`,
  "42501": "O acesso usado não tem permissão para esta operação.",
};

/** Troca a mensagem original, que pode trazer endereço e usuário, por uma que pode ir para o log. */
export function semDetalhes(erro: unknown): Error {
  const codigo = (erro as { code?: unknown } | null)?.code;
  const orientacao = ORIENTACOES[String(codigo)];
  return new Error(orientacao ?? `Não foi possível usar o banco${codigo ? ` (código ${codigo})` : ""}.`);
}

export function bancoPostgres(abrir: () => Promise<Conexoes>): Banco {
  let abertas: Promise<Conexoes> | undefined;

  // As conexões são abertas na primeira consulta. Se a abertura falhar, a próxima tenta de novo.
  const obterPool = async () => {
    abertas ??= abrir().then((conexoes) => {
      // Uma conexão parada que cai não pode derrubar o servidor: o pool abre outra.
      conexoes.pool.on("error", (erro) => console.error(semDetalhes(erro).message));
      return conexoes;
    });
    try {
      return (await abertas).pool;
    } catch (erro) {
      abertas = undefined;
      throw erro;
    }
  };

  const consultarEm =
    (origem: Pool | PoolClient): Consultar =>
    async <T>(sql: string, parametros?: unknown[]) =>
      (await origem.query(sql, parametros)).rows as T[];

  const protegido = async <T>(acao: (pool: Pool) => Promise<T>): Promise<T> => {
    try {
      return await acao(await obterPool());
    } catch (erro) {
      throw semDetalhes(erro);
    }
  };

  return {
    consultar: (sql, parametros) => protegido((pool) => consultarEm(pool)(sql, parametros)),

    transacao: (acao) =>
      protegido(async (pool) => {
        const conexao = await pool.connect();
        let falha: Error | undefined;
        try {
          await conexao.query("BEGIN");
          const resultado = await acao(consultarEm(conexao));
          await conexao.query("COMMIT");
          return resultado;
        } catch (erro) {
          await conexao.query("ROLLBACK").catch((outro: Error) => (falha = outro));
          throw erro;
        } finally {
          // Se nem o ROLLBACK funcionou, a conexão é descartada em vez de voltar ao pool.
          conexao.release(falha);
        }
      }),

    async encerrar() {
      await (await abertas)?.encerrar();
    },
  };
}

export const criarRepositorioPostgres = (abrir: () => Promise<Conexoes>): Repositorio =>
  criarRepositorioSql(bancoPostgres(abrir));
