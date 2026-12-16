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
  const resultadoVazio = (resultado: ResultadoColeta): ColetaProcessada => ({
    registro: { indicador, dataColeta, resultado, conflitos: [], rejeitados: 0, novas: 0, repetidas: 0 },
    novas: [],
    repetidas: [],
  });

  if (resposta.statusHttp !== 200) return resultadoVazio(classificarErro(resposta.statusHttp));
  if (!Array.isArray(resposta.corpo)) return resultadoVazio("resposta_invalida");

  const recebidas: Observacao[] = [];
  for (const item of resposta.corpo) {
    const observacao = validarObservacao(indicador, dataColeta, item);
    if (observacao) recebidas.push(observacao);
  }

  // Os itens fora do contrato são descartados e contados; os válidos são aproveitados.
  const rejeitados = resposta.corpo.length - recebidas.length;
  const nenhumValido = rejeitados > 0 && recebidas.length === 0;
  const coleta = resultadoVazio(nenhumValido ? "resposta_invalida" : "sucesso");
  coleta.registro.rejeitados = rejeitados;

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
  coleta.registro.novas = coleta.novas.length;
  coleta.registro.repetidas = coleta.repetidas.length;
  return coleta;
}

function mesmoValor(a: Observacao, b: Observacao): boolean {
  return a.valor === b.valor && a.unidade === b.unidade;
}

function classificarErro(statusHttp: number): ResultadoColeta {
  return statusHttp === 429 || statusHttp >= 500 ? "fonte_indisponivel" : "erro_requisicao";
}
