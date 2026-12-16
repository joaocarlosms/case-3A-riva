import { fraseDoMomento, quandoFoi, tituloDoMomento } from "../common/utils/texto-demonstracao.ts";
import type { Momento } from "../containers/demonstracao.ts";
import { LIMITE_DE_FALHAS } from "../domain/alertas-janela.ts";
import { CartaoSerie } from "./cartao-serie.tsx";
import { ConsultaIndisponivel } from "./consulta-indisponivel.tsx";
import { LinhaDoTempo } from "./linha-do-tempo.tsx";
import { ListaAlertas } from "./lista-alertas.tsx";
import { NotificacaoSimulada } from "./notificacao-simulada.tsx";

type MomentoNoEndereco = string | string[] | undefined;

/** Os momentos vão de 1 a `total`. Um valor inválido no endereço mostra o primeiro. */
export function lerMomento(valor: MomentoNoEndereco, total: number): number {
  if (typeof valor !== "string" || !/^\d+$/.test(valor)) return 1;
  const momento = Number(valor);
  return momento >= 1 && momento <= total ? momento : 1;
}

interface Props {
  consultar: () => Promise<Momento[]>;
  momento: MomentoNoEndereco;
}

export async function VisaoDemonstracao({ consultar, momento }: Props) {
  let momentos: Momento[];
  try {
    momentos = await consultar();
  } catch (erro) {
    console.error("Falha ao consultar a demonstração", erro);
    return (
      <>
        <Aviso />
        <ConsultaIndisponivel />
      </>
    );
  }

  const atual = lerMomento(momento, momentos.length);
  const { hora, resultado } = momentos[atual - 1];

  return (
    <>
      <Aviso />
      <LinhaDoTempo momentos={momentos} atual={atual} />
      <div className="momento" role="status">
        {resultado.falhasSeguidas > 0 && <MarcasDeFalha falhas={resultado.falhasSeguidas} />}
        <div>
          <h2>{tituloDoMomento(hora, resultado)}</h2>
          <p>{fraseDoMomento(hora, resultado)}</p>
        </div>
      </div>
      <div className="lado-a-lado">
        <div className="publico">
          <h2>O que o comercial vê</h2>
          <CartaoSerie situacao={resultado.situacao} copiavel={false} />
        </div>
        <div className="publico">
          <ListaAlertas titulo="O que a operação vê" alertas={resultado.abertos}>
            {resultado.novos.map((alerta) => (
              <NotificacaoSimulada key={`${atual}-${alerta.tipo}`} alerta={alerta}>
                <span className="rotulo">NOTIFICAÇÃO RECEBIDA</span>{" "}
                <span className="quando">{quandoFoi(hora, resultado)}</span>
              </NotificacaoSimulada>
            ))}
          </ListaAlertas>
        </div>
      </div>
    </>
  );
}

function Aviso() {
  return (
    <p className="aviso">
      Os horários, as falhas e os valores depois de 10/06/2026 foram criados por nós e não fazem parte
      do case. Nenhum alerta é enviado de verdade.
    </p>
  );
}

/** O texto ao lado já diz a contagem, então o leitor de tela ignora as marcas. */
function MarcasDeFalha({ falhas }: { falhas: number }) {
  const noLimite = falhas >= LIMITE_DE_FALHAS;
  return (
    <span className={noLimite ? "tentativas no-limite" : "tentativas"} aria-hidden="true">
      {Array.from({ length: LIMITE_DE_FALHAS }, (_, i) => (
        <i key={i} className={i < falhas ? "cheia" : undefined} />
      ))}
    </span>
  );
}
