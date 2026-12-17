import { exigir, lerConfiguracaoDoBanco } from "../src/configs/banco.ts";
import { prepararBanco } from "../src/containers/preparacao-banco.ts";
import { abrirCloudSql } from "../src/services/conexao-cloud-sql.ts";

try {
  exigir(process.env, "CLOUD_SQL_INSTANCIA");
  const { instancia, banco, senhaPainel } = lerConfiguracaoDoBanco()!;
  const senhas = {
    admin: exigir(process.env, "CLOUD_SQL_SENHA_ADMIN"),
    painel: senhaPainel,
    coletor: exigir(process.env, "CLOUD_SQL_SENHA_COLETOR"),
  };
  await prepararBanco((acesso) => abrirCloudSql(instancia, acesso), { banco, senhas }, console.log);
} catch (erro) {
  // Só a mensagem: ela já vem sem credencial e sem endereço.
  console.error(`Falha ao preparar o banco. ${(erro as Error).message}`);
  process.exitCode = 1;
}
