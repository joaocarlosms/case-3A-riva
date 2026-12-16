import Link from "next/link";

const endereco = (momento: number) => `/demonstracao?momento=${momento}`;

/** Links comuns: recarregar a página e o botão voltar do navegador mantêm o momento. */
export function LinhaDoTempo({ rotulos, atual }: { rotulos: string[]; atual: number }) {
  return (
    <nav className="linha-do-tempo" aria-label="Momentos da demonstração">
      <ol>
        {rotulos.map((rotulo, i) => (
          <li key={rotulo}>
            <Link href={endereco(i + 1)} scroll={false} aria-current={i + 1 === atual ? "step" : undefined}>
              {rotulo}
            </Link>
          </li>
        ))}
      </ol>
      <div className="passos">
        <Passo rotulo="Anterior" destino={atual - 1} atual={atual} total={rotulos.length} />
        <Passo rotulo="Próximo" destino={atual + 1} atual={atual} total={rotulos.length} />
      </div>
    </nav>
  );
}

/** Nos extremos, continua na tela, desativado, para quem usa o teclado não perder o foco. */
function Passo(props: { rotulo: string; destino: number; atual: number; total: number }) {
  const { rotulo, destino, atual, total } = props;
  const existe = destino >= 1 && destino <= total;
  return (
    <Link href={endereco(existe ? destino : atual)} scroll={false} aria-disabled={existe ? undefined : true}>
      {rotulo}
    </Link>
  );
}
