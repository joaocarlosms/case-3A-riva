import type { Alerta, MotivoSituacao, Observacao, RegistroColeta, SituacaoSerie } from "../../domain/tipos.ts";
import {
  formatarData,
  formatarMotivo,
  formatarReferencia,
  formatarStatus,
  formatarValor,
  siglaDaSerie,
} from "./formatacao.ts";

export interface TextoAlerta {
  problema: string;
  impacto: string;
  motivo: string;
  acao: string;
}

const VERIFICAR_CONTRATO = "Verificar a última versão publicada e se o contrato da fonte mudou.";
const CONFERIR_VALOR = "Conferir na publicação oficial qual valor está correto.";

const ACAO_PARA_AUSENCIA: Record<MotivoSituacao, string> = {
  fonte_indisponivel: "Verificar a fonte e, se a falha continuar, avisar a equipe comercial.",
  erro_requisicao: VERIFICAR_CONTRATO,
  resposta_invalida: VERIFICAR_CONTRATO,
  conflito_de_valores: CONFERIR_VALOR,
  coleta_nao_executada: "Verificar por que o coletor não rodou.",
  referencia_nao_publicada:
    "Confirmar com a fonte quando a referência será publicada e avisar a equipe comercial.",
};

/** O mesmo texto vai para a tela e para o registro. */
export function textoDoAlerta(alerta: Alerta): TextoAlerta {
  const sigla = siglaDaSerie(alerta.indicador);

  switch (alerta.tipo) {
    case "referencia_ausente":
      return {
        problema: `${sigla} de ${formatarData(alerta.referencia)} não foi recebido`,
        impacto: valorNoPainel(alerta.situacao),
        motivo: formatarMotivo(alerta.motivo, alerta.situacao.esperada.dataColeta),
        acao: ACAO_PARA_AUSENCIA[alerta.motivo],
      };
    case "conflito": {
      const recebidos = alerta.recebidas.map(valorExato).join(" e ");
      const data = formatarData(alerta.referencia);
      return {
        problema: `${sigla} de ${data} tem valores divergentes`,
        impacto: alerta.gravada
          ? `O painel mantém ${valorExato(alerta.gravada)} para ${data} até alguém conferir.`
          : "Nenhum valor dessa referência foi gravado.",
        motivo: alerta.gravada
          ? `a fonte enviou ${valorExato(alerta.gravada)} e depois ${recebidos} para a mesma referência`
          : `recebido ${recebidos}`,
        acao: CONFERIR_VALOR,
      };
    }
    case "erro_de_contrato":
      return {
        problema: `${sigla}: resposta da fonte com problema`,
        impacto: valorNoPainel(alerta.situacao),
        motivo: motivoDoContrato(alerta.coleta),
        acao: VERIFICAR_CONTRATO,
      };
  }
}

function valorNoPainel({ ultima, status }: SituacaoSerie): string {
  if (!ultima) return "O painel não mostra valor para esta série.";
  const situacao = formatarStatus(status).toLowerCase();
  return `O painel mostra ${formatarValor(ultima)}, referência ${formatarReferencia(ultima)}, como ${situacao}.`;
}

function motivoDoContrato({ resultado, rejeitados, dataColeta }: RegistroColeta): string {
  if (resultado !== "sucesso") return formatarMotivo(resultado, dataColeta);
  const itens = rejeitados === 1 ? "1 item" : `${rejeitados} itens`;
  return `${itens} fora do contrato em ${formatarData(dataColeta)}`;
}

/** Sem arredondar: 0,0404% não pode aparecer igual a 0,040% em um conflito. */
function valorExato(observacao: Observacao): string {
  const { valor, unidade } = observacao;
  const arredondado = formatarValor(observacao);
  const exato = valor.toLocaleString("pt-BR", { maximumFractionDigits: 20, useGrouping: false }) + unidade;
  return exato.length > arredondado.length ? exato : arredondado;
}
