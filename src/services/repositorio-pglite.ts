import { PGlite, type Transaction } from "@electric-sql/pglite";
import type { Repositorio } from "../domain/tipos.ts";
import { TABELAS } from "./estrutura-banco.ts";
import { criarRepositorioSql, type Consultar } from "./repositorio-sql.ts";

/** Banco em memória: começa vazio a cada execução. */
export async function criarRepositorioPglite(): Promise<Repositorio> {
  const banco = await PGlite.create();
  await banco.exec(TABELAS);

  const consultarEm =
    (origem: PGlite | Transaction): Consultar =>
    async <T>(sql: string, parametros?: unknown[]) =>
      (await origem.query<T>(sql, parametros)).rows;

  return criarRepositorioSql({
    consultar: consultarEm(banco),
    transacao: (acao) => banco.transaction((transacao) => acao(consultarEm(transacao))),
    encerrar: () => banco.close(),
  });
}
