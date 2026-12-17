// Uma execução do coletor: chama a fonte por HTTP e grava no Cloud SQL.
import { exigir, lerInstancia } from "../src/configs/banco.ts";
import { executarColeta } from "../src/containers/coleta-agendada.ts";
import { abrirCloudSql } from "../src/services/conexao-cloud-sql.ts";
import { criarFonteHttp } from "../src/services/fonte-http.ts";
import { registrarNoLog } from "../src/services/registro.ts";
import { criarRepositorioPostgres } from "../src/services/repositorio-postgres.ts";

try {
  exigir(process.env, "CLOUD_SQL_INSTANCIA");
  const { instancia, banco } = lerInstancia(process.env)!;
  const senha = exigir(process.env, "CLOUD_SQL_SENHA_COLETOR");
  const fonte = criarFonteHttp(exigir(process.env, "FONTE_URL"));
  const repositorio = criarRepositorioPostgres(() => abrirCloudSql(instancia, { usuario: "coletor", senha, banco }));
  try {
    await executarColeta(fonte, repositorio, registrarNoLog);
  } finally {
    await repositorio.encerrar();
  }
} catch (erro) {
  // Só a mensagem: ela já vem sem credencial e sem endereço.
  console.error(JSON.stringify({ severity: "ERROR", message: `A coleta falhou. ${(erro as Error).message}` }));
  process.exitCode = 1;
}
