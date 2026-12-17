import type { Observacao, RegistroColeta, Repositorio } from "../domain/tipos.ts";

/**
 * Listas com as mesmas regras do banco, para a demonstração. Um Postgres em memória
 * gastaria mais de 1 GB para guardar sete momentos.
 */
export function criarRepositorioMemoria(): Repositorio {
  const observacoes: Observacao[] = [];
  const coletas: RegistroColeta[] = [];

  // Quem lê recebe uma cópia, como em um banco: mudar o resultado não muda o que está gravado.
  const daSerie = (indicador: string) =>
    structuredClone(observacoes.filter((o) => o.indicador === indicador)).sort((a, b) =>
      a.referencia < b.referencia ? -1 : 1,
    );

  return {
    listarObservacoes: async (indicador) => daSerie(indicador),

    coletaMaisRecente: async (indicador, dataColeta) =>
      structuredClone(
        coletas.findLast((c) => c.indicador === indicador && c.dataColeta === dataColeta) ?? null,
      ),

    listarColetas: async () => structuredClone(coletas.toReversed()),

    // Não há espera entre ler e gravar, então duas gravações nunca se cruzam.
    async gravarColeta(indicador, classificar) {
      const { registro, novas } = classificar(daSerie(indicador));
      if (!novas.every((o) => Number.isFinite(o.valor))) throw new Error("Valor que não é número");

      coletas.push(structuredClone(registro));
      for (const nova of novas) {
        const gravada = observacoes.some(
          (o) => o.indicador === nova.indicador && o.referencia === nova.referencia,
        );
        if (!gravada) observacoes.push(structuredClone(nova));
      }
      return registro;
    },

    encerrar: async () => {},
  };
}
