import {
  formatarMotivo,
  formatarReferencia,
  formatarStatus,
  formatarValor,
  nomeDaSerie,
  orientacao,
  siglaDaSerie,
} from "../common/utils/formatacao.ts";
import { textoParaCliente } from "../common/utils/texto-cliente.ts";
import type { SituacaoSerie } from "../domain/tipos.ts";
import { CopiarTexto } from "./copiar-texto.tsx";

export function CartaoSerie({ situacao }: { situacao: SituacaoSerie }) {
  const { indicador, ultima, esperada, status, motivo } = situacao;
  const titulo = `serie-${indicador}`;
  const aviso = orientacao(situacao);
  const texto = textoParaCliente(situacao);

  return (
    <section className="serie" aria-labelledby={titulo}>
      <h2 id={titulo}>{nomeDaSerie(indicador)}</h2>
      <p className={`status status-${status}`}>
        <span className="so-leitor">Status: </span>
        {formatarStatus(status)}
      </p>
      <dl>
        <div className={ultima ? "valor" : "valor valor-ausente"}>
          <dt className="so-leitor">Valor</dt>
          <dd>{formatarValor(ultima)}</dd>
        </div>
        <div>
          <dt>Referência</dt>
          <dd>{formatarReferencia(ultima)}</dd>
        </div>
        {motivo && (
          <div>
            <dt>Motivo</dt>
            <dd>{formatarMotivo(motivo, esperada.dataColeta)}</dd>
          </div>
        )}
      </dl>
      {aviso && <p className="orientacao">{aviso}</p>}
      {status === "vigente" && (
        <p className="explicacao">Este é o dado mais recente esperado até agora.</p>
      )}
      {texto && <CopiarTexto texto={texto} rotulo={`Copiar texto do ${siglaDaSerie(indicador)}`} />}
    </section>
  );
}
