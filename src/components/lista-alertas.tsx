import type { ReactNode } from "react";
import { textoDoAlerta } from "../common/utils/texto-alerta.ts";
import type { Alerta } from "../domain/tipos.ts";

interface Props {
  alertas: Alerta[];
  titulo?: string;
  /** Aparece entre o título e os alertas. */
  children?: ReactNode;
}

export function ListaAlertas({ alertas, titulo = "O que exige ação", children }: Props) {
  return (
    <section className="bloco" aria-labelledby="alertas">
      <h2 id="alertas">{titulo}</h2>
      {children}
      {alertas.length === 0 && <p className="sem-alerta">Nenhum problema exige ação agora.</p>}
      {alertas.map((alerta) => {
        const { problema, impacto, motivo, acao } = textoDoAlerta(alerta);
        return (
          <article key={problema} className="alerta">
            <p className="etiqueta">ALERTA ABERTO</p>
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
