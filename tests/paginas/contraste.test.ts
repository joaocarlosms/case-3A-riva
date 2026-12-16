import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const css = readFileSync(new URL("../../src/common/styles/globals.css", import.meta.url), "utf8");
const [raiz, ...resto] = css.split("}");
const cores = Object.fromEntries([...raiz.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map(([, nome, valor]) => [nome, valor]));

/** Luminância relativa e razão de contraste, pelas fórmulas da WCAG. */
function luminancia(cor: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(cor.slice(i, i + 2), 16) / 255;
    return canal <= 0.04045 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [clara, escura] = [luminancia(cores[a]), luminancia(cores[b])].sort((x, y) => y - x);
  return (clara + 0.05) / (escura + 0.05);
}

describe("cores do painel", () => {
  it("são as do contrato visual, definidas em um só lugar", () => {
    assert.deepEqual(cores, {
      fundo: "#101318",
      papel: "#161a21",
      destaque: "#222934",
      linha: "#303845",
      texto: "#eef2f6",
      "texto-suave": "#adb7c4",
      vigente: "#56d6df",
      atrasado: "#f3bd5b",
      alerta: "#ff8f70",
    });
    assert.doesNotMatch(resto.join("}"), /#[0-9a-f]{3,8}\b(?=[^{}]*;)|rgb|hsl/i);
  });

  it("texto, valores e etiquetas têm contraste de pelo menos 7:1", () => {
    assert.equal(Math.round(contraste("texto", "texto")), 1);
    for (const [frente, fundo] of [
      ["texto", "fundo"],
      ["texto", "papel"],
      ["texto", "destaque"],
      ["texto", "linha"],
      ["texto-suave", "fundo"],
      ["texto-suave", "papel"],
      ["texto-suave", "destaque"],
      ["vigente", "papel"],
      ["alerta", "papel"],
      // Nas etiquetas, o texto é escuro sobre a cor.
      ["fundo", "texto"],
      ["fundo", "vigente"],
      ["fundo", "atrasado"],
      ["fundo", "alerta"],
    ]) {
      const razao = contraste(frente, fundo);
      assert.ok(razao >= 7, `${frente} sobre ${fundo}: ${razao.toFixed(1)}`);
    }
  });
});
