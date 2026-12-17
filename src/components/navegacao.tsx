import Link from "next/link";
import type { ReactNode } from "react";

const VISOES = [
  { nome: "Comercial", endereco: "/" },
  { nome: "Operação", endereco: "/operacao" },
  { nome: "Demonstração", endereco: "/demonstracao" },
] as const;

interface Props {
  atual: (typeof VISOES)[number]["nome"];
  /** Aparece à direita, na mesma barra. */
  children?: ReactNode;
}

export function Navegacao({ atual, children }: Props) {
  return (
    <header className="topo">
      <nav className="navegacao" aria-label="Visões do painel">
        {VISOES.map(({ nome, endereco }) => (
          <Link key={nome} href={endereco} aria-current={nome === atual ? "page" : undefined}>
            {nome}
          </Link>
        ))}
      </nav>
      {children}
    </header>
  );
}
