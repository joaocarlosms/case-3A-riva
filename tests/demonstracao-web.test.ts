import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { percorrerRoteiro } from "../src/containers/demonstracao.ts";
import { consultarDemonstracao, iniciarDemonstracao } from "../src/containers/demonstracao-web.ts";

describe("momentos da demonstração", () => {
  it("são sete, calculados uma vez, quando o servidor inicia", async () => {
    let calculos = 0;
    await iniciarDemonstracao(() => {
      calculos++;
      return percorrerRoteiro();
    });

    const momentos = await consultarDemonstracao();
    assert.equal(await consultarDemonstracao(), momentos);
    assert.equal(calculos, 1);
    assert.deepEqual(
      momentos.map((m) => [m.hora, m.resultado.situacao.status, m.resultado.abertos.length]),
      [
        [null, "vigente", 0],
        ["18:00", "atrasado", 0],
        ["18:30", "atrasado", 0],
        ["19:00", "atrasado", 1],
        ["19:30", "atrasado", 1],
        ["20:00", "vigente", 0],
        ["18:00", "vigente", 1],
      ],
    );
  });
});
