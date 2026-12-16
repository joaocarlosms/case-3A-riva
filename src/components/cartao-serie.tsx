import {
  formatarMotivo,
  formatarReferencia,
  formatarStatus,
  formatarValor,
  nomeDaSerie,
  orientacao,
} from "../common/utils/formatacao.ts";
import type { SituacaoSerie } from "../domain/tipos.ts";

export function CartaoSerie({ situacao }: { situacao: SituacaoSerie }) {
  const { indicador, ultima, esperada, status, motivo } = situacao;
  const aviso = orientacao(situacao);

  return (
    <section>
      <h2>{nomeDaSerie(indicador)}</h2>
      <p>{formatarStatus(status)}</p>
      <p>{formatarValor(ultima)}</p>
      <p>Referência {formatarReferencia(ultima)}</p>
      {motivo && <p>Motivo {formatarMotivo(motivo, esperada.dataColeta)}</p>}
      {aviso && <p>{aviso}</p>}
    </section>
  );
}
