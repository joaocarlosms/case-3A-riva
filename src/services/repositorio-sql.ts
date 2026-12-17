import type { Observacao, RegistroColeta, Repositorio } from "../domain/tipos.ts";

export type Consultar = <T>(sql: string, parametros?: unknown[]) => Promise<T[]>;

/** O que muda de um Postgres para outro: como executar, abrir a transação e encerrar. */
export interface Banco {
  consultar: Consultar;
  transacao<T>(acao: (consultar: Consultar) => Promise<T>): Promise<T>;
  encerrar(): Promise<void>;
}

const CAMPOS_DA_COLETA =
  `indicador, data_coleta AS "dataColeta", resultado, conflitos, rejeitados, novas, repetidas`;

/** As mesmas consultas para o banco em memória e para o Cloud SQL. */
export function criarRepositorioSql(banco: Banco): Repositorio {
  return {
    listarObservacoes: (indicador) => listarObservacoes(banco.consultar, indicador),

    async coletaMaisRecente(indicador, dataColeta) {
      const [coleta] = await banco.consultar<RegistroColeta>(
        `SELECT ${CAMPOS_DA_COLETA}
           FROM coletas
          WHERE indicador = $1 AND data_coleta = $2
          ORDER BY id DESC
          LIMIT 1`,
        [indicador, dataColeta],
      );
      return coleta ?? null;
    },

    listarColetas: () =>
      banco.consultar<RegistroColeta>(`SELECT ${CAMPOS_DA_COLETA} FROM coletas ORDER BY id DESC`),

    gravarColeta: (indicador, classificar) =>
      banco.transacao(async (consultar) => {
        // Outra coleta da mesma série espera aqui até esta transação terminar.
        await consultar("SELECT pg_advisory_xact_lock(hashtext($1))", [indicador]);
        const { registro, novas } = classificar(await listarObservacoes(consultar, indicador));

        await consultar(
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
          await consultar(
            `INSERT INTO observacoes (indicador, referencia, valor, unidade)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (indicador, referencia) DO NOTHING`,
            [observacao.indicador, observacao.referencia, observacao.valor, observacao.unidade],
          );
        }
        return registro;
      }),

    encerrar: () => banco.encerrar(),
  };
}

function listarObservacoes(consultar: Consultar, indicador: string): Promise<Observacao[]> {
  // O Postgres devolve numeric como texto; float8 faz o valor sair como número.
  return consultar<Observacao>(
    `SELECT indicador, referencia, valor::float8 AS valor, unidade
       FROM observacoes
      WHERE indicador = $1
      ORDER BY referencia`,
    [indicador],
  );
}
