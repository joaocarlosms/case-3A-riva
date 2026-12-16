import { formatarData } from "../common/utils/formatacao.ts";
import { FIM_DO_DIA_2 } from "../configs/cenario.ts";
import type { SituacaoSerie } from "../domain/tipos.ts";
import { CartaoSerie } from "./cartao-serie.tsx";
import { ConsultaIndisponivel } from "./consulta-indisponivel.tsx";

/** Recebe só a consulta, então não tem como iniciar uma coleta. */
export async function SituacaoAtual({ consultar }: { consultar: () => Promise<SituacaoSerie[]> }) {
  let situacoes: SituacaoSerie[];
  try {
    situacoes = await consultar();
  } catch (erro) {
    // O detalhe fica no log do servidor; a pessoa vê só a mensagem.
    console.error("Falha ao consultar os dados", erro);
    return <ConsultaIndisponivel />;
  }

  return (
    <>
      <p className="data-situacao">Situação no fim do dia {formatarData(FIM_DO_DIA_2.data)}</p>
      <div className="series">
        {situacoes.map((situacao) => (
          <CartaoSerie key={situacao.indicador} situacao={situacao} />
        ))}
      </div>
    </>
  );
}
