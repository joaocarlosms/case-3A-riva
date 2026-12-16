import { formatarData, formatarResultado, siglaDaSerie } from "../common/utils/formatacao.ts";
import type { RegistroColeta } from "../domain/tipos.ts";

const COLUNAS = ["Data", "Série", "Resultado", "Novas", "Repetidas", "Conflitos", "Rejeitadas"];

export function TabelaColetas({ coletas }: { coletas: RegistroColeta[] }) {
  return (
    <section className="bloco" aria-labelledby="coletas">
      <h2 id="coletas">Coletas</h2>
      {/* Em telas estreitas, só a tabela rola; o foco permite rolar pelo teclado. */}
      <div className="rolagem" role="region" aria-labelledby="coletas" tabIndex={0}>
        <table>
          <thead>
            <tr>
              {COLUNAS.map((coluna) => (
                <th key={coluna} scope="col">
                  {coluna}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {coletas.map((coleta, posicao) => (
              <tr key={coletas.length - posicao}>
                <td>{formatarData(coleta.dataColeta)}</td>
                <td>{siglaDaSerie(coleta.indicador)}</td>
                <td>{formatarResultado(coleta.resultado)}</td>
                <td>{coleta.novas}</td>
                <td>{coleta.repetidas}</td>
                <td>{coleta.conflitos.length}</td>
                <td>{coleta.rejeitados}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
