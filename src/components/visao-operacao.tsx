import { formatarData } from "../common/utils/formatacao.ts";
import { FIM_DO_DIA_2 } from "../configs/cenario.ts";
import type { SituacaoOperacao } from "../services/consulta-operacao.ts";
import { ConsultaIndisponivel } from "./consulta-indisponivel.tsx";
import { ListaAlertas } from "./lista-alertas.tsx";
import { TabelaColetas } from "./tabela-coletas.tsx";

/** Recebe só a consulta, então não tem como iniciar uma coleta. */
export async function VisaoOperacao({ consultar }: { consultar: () => Promise<SituacaoOperacao> }) {
  let operacao: SituacaoOperacao;
  try {
    operacao = await consultar();
  } catch (erro) {
    console.error("Falha ao consultar a operação", erro);
    return <ConsultaIndisponivel />;
  }

  return (
    <>
      <p className="data-situacao">Situação no fim do dia {formatarData(FIM_DO_DIA_2.data)}</p>
      <ListaAlertas alertas={operacao.alertas} />
      <TabelaColetas coletas={operacao.coletas} />
    </>
  );
}
