import { Connector } from "@google-cloud/cloud-sql-connector";
import pg from "pg";
import type { Conexoes } from "./repositorio-postgres.ts";

const PRAZO_MS = 10_000;

export interface Acesso {
  usuario: string;
  senha: string;
  banco: string;
}

/** O conector criptografa a conexão e usa o login do Google da máquina, sem liberar IP. */
export async function abrirCloudSql(instancia: string, acesso: Acesso): Promise<Conexoes> {
  const conector = new Connector();
  try {
    const pool = new pg.Pool({
      ...(await conector.getOptions({ instanceConnectionName: instancia })),
      user: acesso.usuario,
      password: acesso.senha,
      database: acesso.banco,
      max: 5,
      connectionTimeoutMillis: PRAZO_MS,
      query_timeout: PRAZO_MS,
    });
    return {
      pool,
      async encerrar() {
        await pool.end();
        conector.close();
      },
    };
  } catch (erro) {
    conector.close();
    throw erro;
  }
}
