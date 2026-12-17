import { formatarData, formatarResultado, siglaDaSerie } from "../common/utils/formatacao.ts";
import type { RegistroColeta } from "../domain/tipos.ts";

const COLUNAS = ["Data", "Série", "Resultado", "Novas", "Repetidas", "Conflitos", "Rejeitadas"];
const MAXIMO = 10;

export function TabelaColetas({ coletas }: { coletas: RegistroColeta[] }) {
  const recentes = coletas.slice(0, MAXIMO);
  return (
    <section className="bloco" aria-labelledby="coletas">
      <h2 id="coletas">Coletas</h2>
      {coletas.length > MAXIMO && <p>As {MAXIMO} mais recentes, de {coletas.length}.</p>}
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
            {recentes.map((coleta, posicao) => (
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
