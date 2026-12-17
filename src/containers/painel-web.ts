import { lerConfiguracaoDoBanco } from "../configs/banco.ts";
import { FIM_DO_DIA_2 } from "../configs/cenario.ts";
import type { Repositorio, SituacaoSerie } from "../domain/tipos.ts";
import type { SituacaoOperacao } from "../services/consulta-operacao.ts";
import { fonteExemplos } from "../services/fonte-exemplos.ts";
import { registrarNoLog } from "../services/registro.ts";
import { criarPainelLocal, montarPainel, processarCenario, type Painel } from "./painel.ts";

// O Next.js pode carregar a inicialização e a página em cópias separadas deste módulo.
// O globalThis é o mesmo para as duas.
const servidor = globalThis as typeof globalThis & { painelDoCase?: Painel };

/** Processa o cenário uma vez, quando o servidor inicia. Só a execução local precisa disso. */
export async function prepararPainelWeb(
  criar: () => Promise<Painel> = () => criarPainelLocal(registrarNoLog),
): Promise<void> {
  servidor.painelDoCase = undefined;
  const painel = await criar();
  await processarCenario(painel);
  await painel.registrarAlertas(FIM_DO_DIA_2.esperadas);
  servidor.painelDoCase = painel;
}

/** Lê o que já está gravado. Não cria tabelas nem faz coletas. */
export function usarBancoGravado(repositorio: Repositorio): void {
  servidor.painelDoCase = montarPainel(fonteExemplos, repositorio);
}

/**
 * Com o Cloud SQL configurado, só lê; sem configuração, processa o cenário em memória.
 * Uma falha aqui não derruba o servidor: a página avisa que a consulta está indisponível.
 */
export async function iniciarServidor(criar?: () => Promise<Painel>): Promise<void> {
  try {
    servidor.painelDoCase = undefined;
    const configuracao = criar ? null : lerConfiguracaoDoBanco();
    if (configuracao) {
      const { instancia, banco, senhaPainel } = configuracao;
      // Carregados só aqui: a execução local não usa o Cloud SQL.
      const { abrirCloudSql } = await import("../services/conexao-cloud-sql.ts");
      const { criarRepositorioPostgres } = await import("../services/repositorio-postgres.ts");
      usarBancoGravado(
        criarRepositorioPostgres(() => abrirCloudSql(instancia, { usuario: "painel", senha: senhaPainel, banco })),
      );
      console.log("Lendo do Cloud SQL");
      return;
    }
    await prepararPainelWeb(criar);
    console.log("Cenário do case preparado");
  } catch (erro) {
    console.error("Falha ao preparar o cenário. Corrija a causa e reinicie o servidor.", erro);
  }
}

// As páginas só têm acesso às funções abaixo, que leem o que já foi gravado.

export async function consultarFimDoDia2(): Promise<SituacaoSerie[]> {
  return painelPreparado().consultar(FIM_DO_DIA_2.esperadas);
}

export async function consultarOperacaoDoDia2(): Promise<SituacaoOperacao> {
  return painelPreparado().consultarOperacao(FIM_DO_DIA_2.esperadas);
}

function painelPreparado(): Painel {
  if (!servidor.painelDoCase) throw new Error("O cenário do case não foi preparado");
  return servidor.painelDoCase;
}
