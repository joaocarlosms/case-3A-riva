import Link from "next/link";
import { quandoFoi, resumoDoMomento } from "../common/utils/texto-demonstracao.ts";
import type { Momento } from "../containers/demonstracao.ts";
import { SetasDoTeclado } from "./setas-do-teclado.tsx";

const endereco = (momento: number) => `/demonstracao?momento=${momento}`;

/** Links comuns: recarregar a página e o botão voltar do navegador mantêm o momento. */
export function LinhaDoTempo({ momentos, atual }: { momentos: Momento[]; atual: number }) {
  return (
    <nav className="linha-do-tempo" aria-label="Momentos da demonstração">
      <h2>O que aconteceu</h2>
      <ol>
        {momentos.map(({ hora, resultado }, i) => (
          <li key={i} className={classeDoMomento(resultado)}>
            <Link href={endereco(i + 1)} scroll={false} aria-current={i + 1 === atual ? "step" : undefined}>
              <span className="quando">{quandoFoi(hora, resultado)}</span>{" "}
              <span>{resumoDoMomento(hora, resultado)}</span>
            </Link>
          </li>
        ))}
      </ol>
      <p className="legenda">Linha tracejada: fonte fora do ar.</p>
      <div className="passos">
        <Passo rotulo="Anterior" sentido="prev" destino={atual - 1} atual={atual} total={momentos.length} />
        <Passo rotulo="Próximo" sentido="next" destino={atual + 1} atual={atual} total={momentos.length} />
      </div>
      <SetasDoTeclado />
    </nav>
  );
}

/** A marca usa a cor da série naquele momento, ou a do alerta, quando ele surge ali. */
function classeDoMomento({ novos, situacao, falhasSeguidas }: Momento["resultado"]): string {
  const marca = `marca-${novos.length > 0 ? "alerta" : situacao.status}`;
  return falhasSeguidas > 0 ? `${marca} fora-do-ar` : marca;
}

interface PropsDoPasso {
  rotulo: string;
  sentido: "prev" | "next";
  destino: number;
  atual: number;
  total: number;
}

/** Nos extremos, continua na tela, desativado, para quem usa o teclado não perder o foco. */
function Passo({ rotulo, sentido, destino, atual, total }: PropsDoPasso) {
  const existe = destino >= 1 && destino <= total;
  return (
    <Link
      href={endereco(existe ? destino : atual)}
      rel={sentido}
      scroll={false}
      aria-disabled={existe ? undefined : true}
    >
      {rotulo}
    </Link>
  );
}
