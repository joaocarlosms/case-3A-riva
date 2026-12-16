import { formatarData } from "../common/utils/formatacao.ts";
import { FIM_DO_DIA_2 } from "../configs/cenario.ts";
import type { SituacaoSerie } from "../domain/tipos.ts";
import { CartaoSerie } from "./cartao-serie.tsx";

/** Recebe só a consulta, então não tem como iniciar uma coleta. */
export async function SituacaoAtual({ consultar }: { consultar: () => Promise<SituacaoSerie[]> }) {
  const situacoes = await consultar();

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
