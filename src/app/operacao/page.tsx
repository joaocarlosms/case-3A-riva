import type { Metadata } from "next";
import { connection } from "next/server";
import { cache, Suspense } from "react";
import { Navegacao } from "../../components/navegacao.tsx";
import { NotificacoesNoTopo } from "../../components/notificacoes-no-topo.tsx";
import { VisaoOperacao } from "../../components/visao-operacao.tsx";
import { consultarOperacaoDoDia2 } from "../../containers/painel-web.ts";

export const metadata: Metadata = {
  title: "Visão da operação | Painel de indicadores",
  description: "Alertas e coletas de CDI e IPCA para a operação",
};

// O topo e a página usam a mesma consulta em cada visita.
const consultar = cache(consultarOperacaoDoDia2);

export default function PaginaOperacao() {
  return (
    <>
      <Navegacao atual="Operação">
        <Suspense fallback={null}>
          <Notificacoes />
        </Suspense>
      </Navegacao>
      <main>
        <h1>Visão da operação</h1>
        <p className="aviso">Dados fictícios do case, apenas para demonstração.</p>
        <Suspense fallback={<p>Consultando os dados...</p>}>
          <Operacao />
        </Suspense>
      </main>
    </>
  );
}

async function Notificacoes() {
  await connection();
  return <NotificacoesNoTopo consultar={consultar} />;
}

async function Operacao() {
  await connection(); // Consulta a cada visita, e não durante o build.
  return <VisaoOperacao consultar={consultar} />;
}
