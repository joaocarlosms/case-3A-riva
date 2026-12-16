export type Indicador = "cdi" | "ipca";

/** Uma observação é identificada por indicador e referência. */
export interface Observacao {
  indicador: Indicador;
  /** AAAA-MM-DD para CDI e AAAA-MM para IPCA. Fica como texto para evitar erro de fuso. */
  referencia: string;
  /** Já está na unidade informada: 0.04 com "%" significa 0,04%. */
  valor: number;
  unidade: string;
}

export interface RespostaFonte {
  statusHttp: number;
  corpo: unknown;
}

export type ResultadoColeta =
  | "sucesso"
  | "fonte_indisponivel"
  | "erro_requisicao"
  | "resposta_invalida";

export interface RegistroColeta {
  indicador: Indicador;
  /** AAAA-MM-DD */
  dataColeta: string;
  resultado: ResultadoColeta;
  /** Observações recebidas que divergem e não foram gravadas. */
  conflitos: Observacao[];
  /** Quantos itens da resposta foram descartados por fugir do contrato. */
  rejeitados: number;
}

/** Referência que já deveria estar gravada e a data da coleta em que ela era prevista. */
export interface Expectativa {
  indicador: Indicador;
  referencia: string;
  dataColeta: string;
}

export type StatusSerie = "vigente" | "atrasado" | "sem_dados";

export type MotivoSituacao =
  | Exclude<ResultadoColeta, "sucesso">
  | "conflito_de_valores"
  | "coleta_nao_executada"
  | "referencia_nao_publicada";

/** Calculada na consulta; não é gravada. */
export interface SituacaoSerie {
  indicador: Indicador;
  status: StatusSerie;
  ultima: Observacao | null;
  esperada: Expectativa;
  /** Preenchido quando a série não está vigente. */
  motivo: MotivoSituacao | null;
}

export interface Fonte {
  buscar(indicador: Indicador, dataColeta: string): Promise<RespostaFonte>;
}

export interface Repositorio {
  listarObservacoes(indicador: Indicador): Promise<Observacao[]>;
  /** A última executada, se houver mais de uma para a mesma data. */
  coletaMaisRecente(indicador: Indicador, dataColeta: string): Promise<RegistroColeta | null>;
  /** Grava o registro da coleta e as observações novas juntos, ou nenhum dos dois. */
  gravarColeta(registro: RegistroColeta, novas: Observacao[]): Promise<void>;
  encerrar(): Promise<void>;
}
