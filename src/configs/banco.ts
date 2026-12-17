/** Dados para ler do Cloud SQL. */
export interface ConfiguracaoDoBanco {
  /** projeto:região:instância */
  instancia: string;
  banco: string;
  senhaPainel: string;
}

type Ambiente = Record<string, string | undefined>;

/** Sem instância, devolve `null`. */
export function lerInstancia(ambiente: Ambiente): Pick<ConfiguracaoDoBanco, "instancia" | "banco"> | null {
  const instancia = ambiente.CLOUD_SQL_INSTANCIA;
  if (!instancia) return null;
  if (!/^[^:\s]+:[^:\s]+:[^:\s]+$/.test(instancia)) {
    throw new Error("CLOUD_SQL_INSTANCIA deve ter o formato projeto:região:instância.");
  }
  return { instancia, banco: ambiente.CLOUD_SQL_BANCO || "painel_homologacao" };
}

/**
 * Sem instância, devolve `null` e o painel usa o banco em memória.
 * Uma configuração incompleta é erro: voltar para a memória esconderia o problema.
 */
export function lerConfiguracaoDoBanco(ambiente: Ambiente = process.env): ConfiguracaoDoBanco | null {
  const local = lerInstancia(ambiente);
  return local && { ...local, senhaPainel: exigir(ambiente, "CLOUD_SQL_SENHA_PAINEL") };
}

export function exigir(ambiente: Ambiente, variavel: string): string {
  const valor = ambiente[variavel];
  if (!valor) throw new Error(`Falta ${variavel}. Na sua máquina, ela fica no .env.local.`);
  return valor;
}
