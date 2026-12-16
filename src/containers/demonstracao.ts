import { AVISO, textoDaExecucao, textoDoInicio } from "../common/utils/texto-demonstracao.ts";
import { PASSOS, PONTO_DE_PARTIDA } from "../configs/demonstracao.ts";
import type { Fonte, RespostaFonte } from "../domain/tipos.ts";
import { fonteExemplos } from "../services/fonte-exemplos.ts";
import { criarRepositorioPglite } from "../services/repositorio-pglite.ts";
import { montarPainel } from "./painel.ts";

/** Coletor, regras e banco são os do painel. Só a fonte e os horários são simulados. */
export async function demonstrar(): Promise<string> {
  const { indicador, dataColeta } = PONTO_DE_PARTIDA;
  const respostaDoAnexo = await fonteExemplos.buscar(indicador, dataColeta);
  const fonte = fonteDoRoteiro([respostaDoAnexo, ...PASSOS.map((passo) => passo.resposta)]);
  const painel = montarPainel(fonte, await criarRepositorioPglite());

  try {
    const textos = [AVISO, textoDoInicio(await painel.executar(PONTO_DE_PARTIDA))];
    for (const { hora, esperada } of PASSOS) {
      textos.push(textoDaExecucao(hora, await painel.executar(esperada)));
    }
    return textos.join("\n\n");
  } finally {
    await painel.encerrar();
  }
}

/** Entrega as respostas na ordem, uma por coleta. */
function fonteDoRoteiro(respostas: RespostaFonte[]): Fonte {
  const fila = respostas.values();
  return {
    async buscar() {
      const { value, done } = fila.next();
      if (done) throw new Error("O roteiro da demonstração acabou");
      return value;
    },
  };
}
