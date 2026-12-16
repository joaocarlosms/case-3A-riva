import type {
  Indicador,
  Observacao,
  RegistroColeta,
  RespostaFonte,
  ResultadoColeta,
} from "./tipos.ts";
import { validarObservacao } from "./validacao.ts";

export interface ColetaProcessada {
  registro: RegistroColeta;
  /** Referências que ainda não estavam gravadas: são as únicas a gravar. */
  novas: Observacao[];
  /** Registros iguais a uma observação gravada ou a outro da mesma resposta. */
  repetidas: Observacao[];
}

/** Compara a resposta da fonte com as observações gravadas. Não grava nada. */
export function processarColeta(
  gravadas: Observacao[],
  indicador: Indicador,
  dataColeta: string,
  resposta: RespostaFonte,
): ColetaProcessada {
  const encerrar = (resultado: ResultadoColeta): ColetaProcessada => ({
    registro: { indicador, dataColeta, resultado, conflitos: [] },
    novas: [],
    repetidas: [],
  });

  if (resposta.statusHttp !== 200) return encerrar(classificarErro(resposta.statusHttp));
  if (!Array.isArray(resposta.corpo)) return encerrar("resposta_invalida");

  const recebidas: Observacao[] = [];
  for (const item of resposta.corpo) {
    const observacao = validarObservacao(indicador, dataColeta, item);
    // Um item fora do contrato invalida a resposta inteira.
    if (!observacao) return encerrar("resposta_invalida");
    recebidas.push(observacao);
  }

  const coleta = encerrar("sucesso");
  for (const [referencia, daReferencia] of Map.groupBy(recebidas, (o) => o.referencia)) {
    const gravada = gravadas.find(
      (o) => o.indicador === indicador && o.referencia === referencia,
    );
    if (gravada) {
      // A gravada é mantida; cada recebido diferente dela fica como conflito.
      for (const recebida of daReferencia) {
        if (mesmoValor(recebida, gravada)) coleta.repetidas.push(recebida);
        else coleta.registro.conflitos.push(recebida);
      }
    } else if (daReferencia.every((recebida) => mesmoValor(recebida, daReferencia[0]))) {
      coleta.novas.push(daReferencia[0]);
      for (const repetida of daReferencia.slice(1)) coleta.repetidas.push(repetida);
    } else {
      // Referência nova com valores diferentes: não há como saber o certo, então nenhum é gravado.
      for (const recebida of daReferencia) coleta.registro.conflitos.push(recebida);
    }
  }
  return coleta;
}

function mesmoValor(a: Observacao, b: Observacao): boolean {
  return a.valor === b.valor && a.unidade === b.unidade;
}

function classificarErro(statusHttp: number): ResultadoColeta {
  return statusHttp === 429 || statusHttp >= 500 ? "fonte_indisponivel" : "erro_requisicao";
}
