import { textoDoAlerta } from "../common/utils/texto-alerta.ts";
import type { Alerta } from "../domain/tipos.ts";
import { eventoDeAlerta } from "../services/registro.ts";

/** O alerta e o log são os reais. Só o envio, que no GCP cabe ao monitoramento, é simulado. */
export function NotificacaoSimulada({ alerta, quando }: { alerta: Alerta; quando: string }) {
  return (
    <div className="notificacao">
      <p className="etiqueta">NOTIFICAÇÃO RECEBIDA</p> <p className="quando">{quando}</p>
      <p className="envio">Envio simulado. O canal é configurável: e-mail, chat, Telegram, WhatsApp.</p>
      <p className="assunto">[Indicadores] {textoDoAlerta(alerta).problema}</p>
      <details>
        <summary>Ver o log que gerou o aviso</summary>
        <pre>{JSON.stringify(eventoDeAlerta(alerta))}</pre>
      </details>
    </div>
  );
}
