import { alertasDaJanela, compararAlertas, falhasSeguidas } from "../domain/alertas-janela.ts";
import type { Expectativa, Fonte, Repositorio, ResultadoExecucao } from "../domain/tipos.ts";
import { coletar } from "./coletor.ts";
import { consultarOperacao } from "./consulta-operacao.ts";
import { consultar } from "./consulta.ts";
import { eventoDeAlerta, type Registrar } from "./registro.ts";

/**
 * Uma execução do coletor: coleta e avisa só o que passou a exigir ação.
 * Na última da janela, também avisa o dado que não chegou e ainda não tinha alerta.
 */
export async function executar(
  fonte: Fonte,
  repositorio: Repositorio,
  esperada: Expectativa,
  fimDaJanela: boolean,
  registrar?: Registrar,
): Promise<ResultadoExecucao> {
  const antes = await consultarOperacao(repositorio, [esperada]);
  await coletar(fonte, repositorio, esperada.indicador, esperada.dataColeta, registrar);
  const depois = await consultarOperacao(repositorio, [esperada]);

  const abertos = fimDaJanela ? depois.alertas : alertasDaJanela(depois.alertas, depois.coletas);
  const { novos, encerrados } = compararAlertas(alertasDaJanela(antes.alertas, antes.coletas), abertos);
  for (const alerta of novos) registrar?.(eventoDeAlerta(alerta));

  const [situacao] = await consultar(repositorio, [esperada]);
  return {
    coleta: depois.coletas[0],
    situacao,
    falhasSeguidas: falhasSeguidas(depois.coletas, esperada),
    abertos,
    novos,
    encerrados,
  };
}
