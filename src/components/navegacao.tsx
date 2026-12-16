import Link from "next/link";

const VISOES = [
  { nome: "Comercial", endereco: "/" },
  { nome: "Operação", endereco: "/operacao" },
  { nome: "Demonstração", endereco: "/demonstracao" },
] as const;

export function Navegacao({ atual }: { atual: (typeof VISOES)[number]["nome"] }) {
  return (
    <nav className="navegacao" aria-label="Visões do painel">
      {VISOES.map(({ nome, endereco }) => (
        <Link key={nome} href={endereco} aria-current={nome === atual ? "page" : undefined}>
          {nome}
        </Link>
      ))}
    </nav>
  );
}
