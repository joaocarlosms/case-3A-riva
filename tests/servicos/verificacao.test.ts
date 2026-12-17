import assert from "node:assert/strict";
import { test } from "node:test";
import { conferir } from "../../scripts/verificar-painel.ts";

// Páginas reduzidas, criadas por nós, com o que a conferência procura.
const CERTAS: Record<string, string> = {
  "/api/saude": '{"status":"ok"}',
  "/": `<p>Dados fictícios do case, apenas para demonstração.</p>
    <section><h2>CDI (diário)</h2>ATRASADO 0,040% 10/06/2026</section>
    <section><h2>IPCA (mensal)</h2>VIGENTE 0,35% 05/2026</section>`,
  "/operacao": "<p>Dados fictícios do case</p><h3>CDI de 11/06/2026 não foi recebido</h3>",
  "/demonstracao?momento=4": "<p>foram criados por nós</p><p>Falha 3 de 3: alerta para a operação</p>",
};

const servir = (trocas: Record<string, string | number> = {}) => async (endereco: string) => {
  const { pathname, search } = new URL(endereco);
  const resposta = trocas[pathname + search] ?? CERTAS[pathname + search];
  return typeof resposta === "number" ? new Response("", { status: resposta }) : new Response(resposta);
};

test("aceita um painel com os valores, as referências e os status do case", async () => {
  assert.deepEqual(await conferir("https://painel.example", servir()), []);
});

for (const [problema, trocas, esperado] of [
  ["banco fora do ar", { "/api/saude": 503 }, /\/api\/saude respondeu 503/],
  ["valor errado", { "/": CERTAS["/"].replace("0,040%", "4%") }, /0,040%/],
  ["status trocados entre as séries", { "/": CERTAS["/"].replace("ATRASADO", "X").replace("VIGENTE", "ATRASADO").replace("X", "VIGENTE") }, /ATRASADO/],
  ["aviso de dados fictícios ausente", { "/": CERTAS["/"].replace("Dados fictícios", "Dados") }, /Dados fictícios/],
  ["alerta ausente", { "/operacao": "<p>Dados fictícios do case</p>" }, /não foi recebido/],
  ["demonstração que não abre", { "/demonstracao?momento=4": 500 }, /respondeu 500/],
  ["texto só dentro de um script", { "/operacao": `<script>${CERTAS["/operacao"]}</script>` }, /não foi recebido/],
] as [string, Record<string, string | number>, RegExp][]) {
  test(`recusa: ${problema}`, async () => {
    assert.match((await conferir("https://painel.example", servir(trocas))).join("\n"), esperado);
  });
}

test("recusa um endereço que não responde, sem interromper a conferência", async () => {
  const problemas = await conferir("https://painel.example", async () => {
    throw new TypeError("fetch failed");
  });
  assert.equal(problemas.length, 4);
});
