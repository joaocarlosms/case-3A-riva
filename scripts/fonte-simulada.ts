import { criarFonteSimulada } from "../src/services/fonte-simulada.ts";

const porta = Number(process.env.PORT ?? 8081);
const servidor = criarFonteSimulada().listen(porta, () => {
  console.log(`Fonte simulada com os exemplos do case, na porta ${porta}`);
});
process.on("SIGTERM", () => servidor.close());
