import { COLETAS } from "../configs/cenario.ts";
import type { Expectativa, Fonte, Indicador, Repositorio } from "../domain/tipos.ts";
import { coletar } from "../services/coletor.ts";
import { consultarOperacao } from "../services/consulta-operacao.ts";
import { consultar } from "../services/consulta.ts";
import { executar } from "../services/execucao.ts";
import { fonteExemplos } from "../services/fonte-exemplos.ts";
import { eventoDeAlerta, type Registrar } from "../services/registro.ts";

export type Painel = ReturnType<typeof montarPainel>;

/**
 * Liga a fonte e o banco à coleta e à consulta. Trocar de ambiente é trocar os argumentos.
 * Sem `registrar`, nada é escrito no log, como no comando de terminal.
 */
export function montarPainel(fonte: Fonte, repositorio: Repositorio, registrar?: Registrar) {
  return {
    coletar: (indicador: Indicador, dataColeta: string) =>
      coletar(fonte, repositorio, indicador, dataColeta, registrar),
    /** Coleta e avisa durante a janela, sem esperar o fim do dia. */
    executar: (esperada: Expectativa, fimDaJanela = false) =>
      executar(fonte, repositorio, esperada, fimDaJanela, registrar),
    consultar: (esperadas: Expectativa[]) => consultar(repositorio, esperadas),
    consultarOperacao: (esperadas: Expectativa[]) => consultarOperacao(repositorio, esperadas),
    /** Para o fim do dia: registra uma vez cada problema que exige ação. */
    async registrarAlertas(esperadas: Expectativa[]) {
      const { alertas } = await consultarOperacao(repositorio, esperadas);
      for (const alerta of alertas) registrar?.(eventoDeAlerta(alerta));
    },
    encerrar: () => repositorio.encerrar(),
  };
}

/** Ambiente local: respostas do anexo e banco em memória. */
export async function criarPainelLocal(registrar?: Registrar) {
  // Carregado só aqui: o coletor da nuvem não usa o banco em memória.
  const { criarRepositorioPglite } = await import("../services/repositorio-pglite.ts");
  return montarPainel(fonteExemplos, await criarRepositorioPglite(), registrar);
}

/** Executa as coletas do dia 1 e do dia 2, na ordem do case. */
export async function processarCenario(painel: Painel): Promise<void> {
  for (const { indicador, dataColeta } of COLETAS) await painel.coletar(indicador, dataColeta);
}
