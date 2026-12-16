import { textoDoAlerta } from "../common/utils/texto-alerta.ts";
import type { SituacaoOperacao } from "../services/consulta-operacao.ts";
import { NotificacaoSimulada } from "./notificacao-simulada.tsx";

/** Os alertas abertos no fim do dia são os que o servidor registrou ao preparar o cenário. */
export async function NotificacoesNoTopo({ consultar }: { consultar: () => Promise<SituacaoOperacao> }) {
  let operacao: SituacaoOperacao;
  try {
    operacao = await consultar();
  } catch {
    return null; // A página já registra a falha e avisa que a consulta está indisponível.
  }

  if (operacao.alertas.length === 0) return null;
  return (
    <div className="notificacoes">
      {operacao.alertas.map((alerta) => {
        const { problema } = textoDoAlerta(alerta);
        return (
          <NotificacaoSimulada key={problema} alerta={alerta}>
            <span>
              <span className="so-leitor">Notificação: </span>
              {problema}
            </span>
          </NotificacaoSimulada>
        );
      })}
    </div>
  );
}
