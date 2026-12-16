import { PGlite } from "@electric-sql/pglite";
import type { Observacao, RegistroColeta, Repositorio } from "../domain/tipos.ts";

const TABELAS = `
  CREATE TABLE observacoes (
    indicador text NOT NULL,
    referencia text NOT NULL,
    valor numeric NOT NULL,
    unidade text NOT NULL,
    recebida_em timestamptz NOT NULL DEFAULT now(),
    UNIQUE (indicador, referencia)
  );

  CREATE TABLE coletas (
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

const CAMPOS_DA_COLETA =
  `indicador, data_coleta AS "dataColeta", resultado, conflitos, rejeitados, novas, repetidas`;

/** Banco em memória: começa vazio a cada execução. */
export async function criarRepositorioPglite(): Promise<Repositorio> {
  const banco = await PGlite.create();
  await banco.exec(TABELAS);

  return {
    async listarObservacoes(indicador) {
      // O PGlite devolve numeric como texto; float8 faz o valor sair como número.
      const { rows } = await banco.query<Observacao>(
        `SELECT indicador, referencia, valor::float8 AS valor, unidade
           FROM observacoes
          WHERE indicador = $1
          ORDER BY referencia`,
        [indicador],
      );
      return rows;
    },

    async coletaMaisRecente(indicador, dataColeta) {
      const { rows } = await banco.query<RegistroColeta>(
        `SELECT ${CAMPOS_DA_COLETA}
           FROM coletas
          WHERE indicador = $1 AND data_coleta = $2
          ORDER BY id DESC
          LIMIT 1`,
        [indicador, dataColeta],
      );
      return rows[0] ?? null;
    },

    async listarColetas() {
      const { rows } = await banco.query<RegistroColeta>(
        `SELECT ${CAMPOS_DA_COLETA} FROM coletas ORDER BY id DESC`,
      );
      return rows;
    },

    async gravarColeta(registro, novas) {
      await banco.transaction(async (transacao) => {
        await transacao.query(
          `INSERT INTO coletas (indicador, data_coleta, resultado, conflitos, rejeitados, novas, repetidas)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            registro.indicador,
            registro.dataColeta,
            registro.resultado,
            JSON.stringify(registro.conflitos),
            registro.rejeitados,
            registro.novas,
            registro.repetidas,
          ],
        );
        for (const observacao of novas) {
          // Uma observação já gravada nunca é alterada.
          await transacao.query(
            `INSERT INTO observacoes (indicador, referencia, valor, unidade)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (indicador, referencia) DO NOTHING`,
            [observacao.indicador, observacao.referencia, observacao.valor, observacao.unidade],
          );
        }
      });
    },

    async encerrar() {
      await banco.close();
    },
  };
}
