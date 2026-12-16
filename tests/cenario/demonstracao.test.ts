import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { demonstrar } from "../../src/containers/demonstracao.ts";

const caminho = (relativo: string) => fileURLToPath(new URL(relativo, import.meta.url));
const contrato = readFileSync(caminho("../../specs/004-demonstracao-falha-persistente/contracts/saida.md"), "utf8");
const ESPERADA = contrato.match(/```text\n([\s\S]*?)\n```/)?.[1];

test("o comando imprime exatamente a saída do contrato", () => {
  const saida = execFileSync(process.execPath, [caminho("../../scripts/demonstracao.ts")], { encoding: "utf8" });
  assert.equal(saida, `${ESPERADA}\n`);
});

test("dez demonstrações têm o mesmo resultado", async () => {
  for (let i = 0; i < 10; i++) assert.equal(await demonstrar(), ESPERADA);
});
