import pg from "pg";
import type { Consultar } from "./repositorio-sql.ts";

export const TABELAS = `
  CREATE TABLE IF NOT EXISTS observacoes (
    indicador text NOT NULL,
    referencia text NOT NULL,
    valor numeric NOT NULL,
    unidade text NOT NULL,
    recebida_em timestamptz NOT NULL DEFAULT now(),
    UNIQUE (indicador, referencia)
  );

  CREATE TABLE IF NOT EXISTS coletas (
    id serial PRIMARY KEY,
    indicador text NOT NULL,
    data_coleta text NOT NULL,
    resultado text NOT NULL,
    conflitos jsonb NOT NULL,
    rejeitados integer NOT NULL,
    novas integer NOT NULL,
    repetidas integer NOT NULL,
    executada_em timestamptz NOT NULL DEFAULT now()
  );
`;

export async function criarBanco(consultar: Consultar, banco: string): Promise<void> {
  const existentes = await consultar("SELECT 1 FROM pg_database WHERE datname = $1", [banco]);
  if (existentes.length === 0) await consultar(`CREATE DATABASE ${pg.escapeIdentifier(banco)}`);
}

/**
 * Cria as tabelas e os dois acessos. Os usuários nascem por SQL porque os criados pelas
 * ferramentas do Cloud SQL recebem poderes de administrador.
 */
export async function criarTabelasEAcessos(
  consultar: Consultar,
  banco: string,
  senhas: { painel: string; coletor: string },
): Promise<void> {
  await consultar(TABELAS);

  for (const usuario of ["painel", "coletor"] as const) {
    const existentes = await consultar("SELECT 1 FROM pg_roles WHERE rolname = $1", [usuario]);
    const comando = existentes.length === 0 ? "CREATE" : "ALTER";
    await consultar(`${comando} ROLE ${usuario} LOGIN PASSWORD ${pg.escapeLiteral(senhas[usuario])}`);
  }

  await consultar(`
    REVOKE ALL ON DATABASE ${pg.escapeIdentifier(banco)} FROM PUBLIC;
    GRANT CONNECT ON DATABASE ${pg.escapeIdentifier(banco)} TO painel, coletor;
    GRANT USAGE ON SCHEMA public TO painel, coletor;
    GRANT SELECT ON observacoes, coletas TO painel;
    GRANT SELECT, INSERT ON observacoes, coletas TO coletor;
    GRANT USAGE ON SEQUENCE coletas_id_seq TO coletor;
  `);
}
