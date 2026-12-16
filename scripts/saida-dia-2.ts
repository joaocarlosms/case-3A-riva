import { formatarPainel } from "../src/common/utils/formatacao.ts";
import { FIM_DO_DIA_2 } from "../src/configs/cenario.ts";
import { criarPainelLocal, processarCenario } from "../src/containers/painel.ts";

const painel = await criarPainelLocal();
await processarCenario(painel);

console.log(formatarPainel(FIM_DO_DIA_2.data, await painel.consultar(FIM_DO_DIA_2.esperadas)));

await painel.encerrar();
