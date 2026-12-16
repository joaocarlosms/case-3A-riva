import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { Navegacao } from "../../components/navegacao.tsx";
import { VisaoOperacao } from "../../components/visao-operacao.tsx";
import { consultarOperacaoDoDia2 } from "../../containers/painel-web.ts";

export const metadata: Metadata = {
  title: "Visão da operação | Painel de indicadores",
  description: "Alertas e coletas de CDI e IPCA para a operação",
};

export default function PaginaOperacao() {
  return (
    <main>
      <Navegacao atual="Operação" />
      <h1>Visão da operação</h1>
      <p className="aviso">Dados fictícios do case. Não use com clientes.</p>
      <Suspense fallback={<p>Consultando os dados...</p>}>
        <Operacao />
      </Suspense>
    </main>
  );
}

async function Operacao() {
  await connection(); // Consulta a cada visita, e não durante o build.
  return <VisaoOperacao consultar={consultarOperacaoDoDia2} />;
}
