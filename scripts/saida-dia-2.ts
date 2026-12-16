import { formatarPainel } from "../src/common/utils/formatacao.ts";
import { COLETAS, FIM_DO_DIA_2 } from "../src/configs/cenario.ts";
import { criarPainelLocal } from "../src/containers/painel.ts";

const painel = await criarPainelLocal();

for (const { indicador, dataColeta } of COLETAS) {
  await painel.coletar(indicador, dataColeta);
}

console.log(formatarPainel(FIM_DO_DIA_2.data, await painel.consultar(FIM_DO_DIA_2.esperadas)));

await painel.encerrar();
