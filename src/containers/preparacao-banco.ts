import type { Acesso } from "../services/conexao-cloud-sql.ts";
import { criarBanco, criarTabelasEAcessos } from "../services/estrutura-banco.ts";
import { fonteExemplos } from "../services/fonte-exemplos.ts";
import { bancoPostgres, criarRepositorioPostgres, type Conexoes } from "../services/repositorio-postgres.ts";
import type { Consultar } from "../services/repositorio-sql.ts";
import { montarPainel, processarCenario } from "./painel.ts";

export type AbrirBanco = (acesso: Acesso) => Promise<Conexoes>;

interface Preparacao {
  banco: string;
  senhas: { admin: string; painel: string; coletor: string };
}

/** Cria o banco, as tabelas e os acessos, e executa o cenário do case. Pode ser repetida. */
export async function prepararBanco(
  abrir: AbrirBanco,
  { banco, senhas }: Preparacao,
  escrever: (linha: string) => void,
): Promise<void> {
  const administrar = async (onde: string, acao: (consultar: Consultar) => Promise<void>) => {
    const admin = bancoPostgres(() => abrir({ usuario: "postgres", senha: senhas.admin, banco: onde }));
    try {
      await acao(admin.consultar);
    } finally {
      await admin.encerrar();
    }
  };
  await administrar("postgres", (consultar) => criarBanco(consultar, banco));
  escrever(`Banco ${banco} pronto`);
  await administrar(banco, (consultar) => criarTabelasEAcessos(consultar, banco, senhas));
  escrever("Tabelas e acessos prontos");

  // O cenário já usa o acesso da coleta, e não o do administrador.
  const repositorio = criarRepositorioPostgres(() =>
    abrir({ usuario: "coletor", senha: senhas.coletor, banco }),
  );
  try {
    await processarCenario(montarPainel(fonteExemplos, repositorio, (evento) => escrever(evento.message)));
    const cdi = await repositorio.listarObservacoes("cdi");
    const ipca = await repositorio.listarObservacoes("ipca");
    escrever(`Observações gravadas: ${cdi.length + ipca.length}`);
  } finally {
    await repositorio.encerrar();
  }
}
