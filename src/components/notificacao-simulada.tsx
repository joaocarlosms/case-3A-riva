import { textoDoAlerta } from "../common/utils/texto-alerta.ts";
import type { Alerta } from "../domain/tipos.ts";
import { eventoDeAlerta } from "../services/registro.ts";

/** O alerta e o log são os reais. Só o envio, que no GCP cabe ao monitoramento, é simulado. */
export function NotificacaoSimulada({ alerta, quando }: { alerta: Alerta; quando: string }) {
  return (
    <details className="notificacao">
      <summary>
        <Sino /> <span className="rotulo">NOTIFICAÇÃO RECEBIDA</span> <span className="quando">{quando}</span>
      </summary>
      <div className="mensagem">
        <p className="envio">Envio simulado. O canal é configurável: e-mail, chat, Telegram, WhatsApp.</p>
        <p className="assunto">[Indicadores] {textoDoAlerta(alerta).problema}</p>
        <details className="log">
          <summary>Ver o log que gerou o aviso</summary>
          <pre>{JSON.stringify(eventoDeAlerta(alerta))}</pre>
        </details>
      </div>
    </details>
  );
}

function Sino() {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M5 17h14l-2-3v-4a5 5 0 0 0-10 0v4z" strokeLinejoin="round" />
      <path d="M12 5V3M10 20h4" strokeLinecap="round" />
    </svg>
  );
}
