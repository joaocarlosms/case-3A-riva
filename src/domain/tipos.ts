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
  /** Quantas observações a coleta separou para gravar. */
  novas: number;
  /** Quantos registros eram iguais a uma observação gravada ou a outro da mesma resposta. */
  repetidas: number;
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

/** Problema que exige ação da operação. Calculado na consulta; não é gravado. */
export type Alerta = {
  indicador: Indicador;
  /** Situação da série no painel, para explicar o impacto. */
  situacao: SituacaoSerie;
} & (
  | { tipo: "referencia_ausente"; referencia: string; motivo: MotivoSituacao }
  | {
      tipo: "conflito";
      referencia: string;
      /** A observação mantida, ou `null` se nenhum valor foi gravado. */
      gravada: Observacao | null;
      recebidas: Observacao[];
    }
  | { tipo: "erro_de_contrato"; referencia: null; coleta: RegistroColeta }
);

/** O que mudou depois de uma execução do coletor. */
export interface ResultadoExecucao {
  coleta: RegistroColeta;
  situacao: SituacaoSerie;
  /** Sequência atual de falhas da fonte; 0 se esta execução não falhou. */
  falhasSeguidas: number;
  /** Alertas que exigem ação depois da coleta, novos ou não. */
  abertos: Alerta[];
  novos: Alerta[];
  encerrados: Alerta[];
}

export interface Fonte {
  buscar(indicador: Indicador, dataColeta: string): Promise<RespostaFonte>;
}

export interface Repositorio {
  listarObservacoes(indicador: Indicador): Promise<Observacao[]>;
  /** A última executada, se houver mais de uma para a mesma data. */
  coletaMaisRecente(indicador: Indicador, dataColeta: string): Promise<RegistroColeta | null>;
  /** Todas as coletas, da mais recente para a mais antiga. */
  listarColetas(): Promise<RegistroColeta[]>;
  /**
   * Lê o que está gravado, classifica e grava a coleta e as observações novas juntas, ou nada.
   * Duas gravações da mesma série nunca se cruzam: a segunda já vê o que a primeira gravou.
   */
  gravarColeta(
    indicador: Indicador,
    classificar: (gravadas: Observacao[]) => { registro: RegistroColeta; novas: Observacao[] },
  ): Promise<RegistroColeta>;
  encerrar(): Promise<void>;
}
