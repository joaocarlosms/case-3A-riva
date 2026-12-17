import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Navegacao } from "../../components/navegacao.tsx";
import { VisaoDemonstracao } from "../../components/visao-demonstracao.tsx";
import { consultarDemonstracao } from "../../containers/demonstracao-web.ts";

export const metadata: Metadata = {
  title: "Demonstração | Painel de indicadores",
  description: "Simulação de uma queda longa da fonte, com dados criados para a demonstração",
};

interface Props {
  searchParams: Promise<{ momento?: string | string[] }>;
}

export default function PaginaDemonstracao({ searchParams }: Props) {
  return (
    <>
      <Navegacao atual="Demonstração" />
      <main className="demonstracao">
        <h1>Demonstração: a fonte fica fora do ar</h1>
        <Suspense fallback={<p>Consultando os dados...</p>}>
          <Demonstracao searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

async function Demonstracao({ searchParams }: Props) {
  await connection(); // Os momentos só existem depois que o servidor inicia, e não durante o build.
  const { momento } = await searchParams;
  return <VisaoDemonstracao consultar={consultarDemonstracao} momento={momento} />;
}
