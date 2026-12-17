import { connection } from "next/server";
import { Suspense } from "react";
import { Navegacao } from "../components/navegacao.tsx";
import { SituacaoAtual } from "../components/situacao-atual.tsx";
import { consultarFimDoDia2 } from "../containers/painel-web.ts";

export default function Home() {
  return (
    <>
      <Navegacao atual="Comercial" />
      <main>
        <h1>Painel de indicadores</h1>
        <p className="aviso">Dados fictícios do case, apenas para demonstração.</p>
        <Suspense fallback={<p>Consultando os dados...</p>}>
          <Series />
        </Suspense>
      </main>
    </>
  );
}

async function Series() {
  await connection(); // Consulta a cada visita, e não durante o build.
  return <SituacaoAtual consultar={consultarFimDoDia2} />;
}
