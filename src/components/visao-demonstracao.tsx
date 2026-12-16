import { formatarData } from "../common/utils/formatacao.ts";
import { fraseDoMomento, tituloDoMomento } from "../common/utils/texto-demonstracao.ts";
import type { Momento } from "../containers/demonstracao.ts";
import { CartaoSerie } from "./cartao-serie.tsx";
import { ConsultaIndisponivel } from "./consulta-indisponivel.tsx";
import { LinhaDoTempo } from "./linha-do-tempo.tsx";
import { ListaAlertas } from "./lista-alertas.tsx";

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
      <LinhaDoTempo rotulos={momentos.map(rotuloDoMomento)} atual={atual} />
      <div className="momento" role="status">
        <h2>{tituloDoMomento(hora, resultado)}</h2>
        <p>{fraseDoMomento(hora, resultado)}</p>
      </div>
      <div className="lado-a-lado">
        <div className="publico">
          <h2>O que o comercial vê</h2>
          <CartaoSerie situacao={resultado.situacao} copiavel={false} />
        </div>
        <div className="publico">
          <h2>O que a operação vê</h2>
          <ListaAlertas alertas={resultado.abertos} />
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

function rotuloDoMomento({ hora, resultado }: Momento): string {
  if (hora === null) return "Início";
  const diaEMes = formatarData(resultado.coleta.dataColeta).slice(0, 5);
  return `${diaEMes} ${hora}`;
}
