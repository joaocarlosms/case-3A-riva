import { fugiuDoContrato } from "./alertas.ts";
import type { Alerta, Expectativa, RegistroColeta } from "./tipos.ts";

/** Premissa nossa: com uma execução a cada 30 minutos, a terceira falha vem 1 hora depois da primeira. */
export const LIMITE_DE_FALHAS = 3;

/** Falhas da fonte até agora, sem resposta no meio. `coletas` vem da mais recente para a mais antiga. */
export function falhasSeguidas(coletas: RegistroColeta[], esperada: Expectativa): number {
  const previstas = coletasPrevistas(coletas, esperada);
  const resposta = previstas.findIndex((c) => c.resultado !== "fonte_indisponivel");
  return resposta === -1 ? previstas.length : resposta;
}

/** Entre os alertas abertos, os que já exigem ação antes do fim da janela de coleta. */
export function alertasDaJanela(abertos: Alerta[], coletas: RegistroColeta[]): Alerta[] {
  return abertos.filter(
    (alerta) => alerta.tipo !== "referencia_ausente" || ausenciaExigeAcao(coletas, alerta.situacao.esperada),
  );
}

/**
 * Vale o que aconteceu em qualquer momento da janela: uma resposta sem o dado
 * não resolve o problema, então não encerra o alerta.
 */
function ausenciaExigeAcao(coletas: RegistroColeta[], esperada: Expectativa): boolean {
  const previstas = coletasPrevistas(coletas, esperada);
  return previstas.some(
    (coleta, i) => fugiuDoContrato(coleta) || falhasSeguidas(previstas.slice(i), esperada) >= LIMITE_DE_FALHAS,
  );
}

function coletasPrevistas(coletas: RegistroColeta[], { indicador, dataColeta }: Expectativa) {
  return coletas.filter((c) => c.indicador === indicador && c.dataColeta === dataColeta);
}

/** Compara os alertas de antes e de depois de uma coleta, para avisar cada problema uma vez só. */
export function compararAlertas(antes: Alerta[], depois: Alerta[]) {
  return {
    novos: depois.filter((alerta) => !antes.some((a) => mesmoProblema(a, alerta))),
    encerrados: antes.filter(
      (alerta) => !depois.some((d) => mesmoProblema(d, alerta) || substitui(d, alerta)),
    ),
  };
}

function mesmoProblema(a: Alerta, b: Alerta): boolean {
  return a.indicador === b.indicador && a.tipo === b.tipo && a.referencia === b.referencia;
}

/** O dado que faltava veio com valores divergentes: nada foi gravado, então ele não chegou. */
function substitui(novo: Alerta, anterior: Alerta): boolean {
  return (
    novo.tipo === "conflito" &&
    anterior.tipo === "referencia_ausente" &&
    novo.indicador === anterior.indicador &&
    novo.referencia === anterior.referencia
  );
}
