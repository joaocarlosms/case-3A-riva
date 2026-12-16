import { textoDoAlerta } from "../common/utils/texto-alerta.ts";
import type { Alerta } from "../domain/tipos.ts";

export function ListaAlertas({ alertas, titulo = "O que exige ação" }: { alertas: Alerta[]; titulo?: string }) {
  return (
    <section className="bloco" aria-labelledby="alertas">
      <h2 id="alertas">{titulo}</h2>
      {alertas.length === 0 && <p>Nenhum problema exige ação agora.</p>}
      {alertas.map((alerta) => {
        const { problema, impacto, motivo, acao } = textoDoAlerta(alerta);
        return (
          <article key={problema} className="alerta">
            <h3>{problema}</h3>
            <dl>
              <div>
                <dt>Impacto</dt>
                <dd>{impacto}</dd>
              </div>
              <div>
                <dt>Motivo</dt>
                <dd>{motivo}</dd>
              </div>
              <div className="acao">
                <dt>Ação</dt>
                <dd>{acao}</dd>
              </div>
            </dl>
          </article>
        );
      })}
    </section>
  );
}
