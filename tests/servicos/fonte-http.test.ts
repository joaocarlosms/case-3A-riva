import assert from "node:assert/strict";
import { createServer, type RequestListener } from "node:http";
import type { AddressInfo } from "node:net";
import { test, type TestContext } from "node:test";
import { criarFonteHttp } from "../../src/services/fonte-http.ts";

/** Servidor local que responde conforme o número da tentativa. */
async function fonteDeTeste(t: TestContext, responder: (tentativa: number, ...r: Parameters<RequestListener>) => void) {
  const pedidos: string[] = [];
  const servidor = createServer((pedido, resposta) => {
    pedidos.push(pedido.url!);
    responder(pedidos.length, pedido, resposta);
  });
  await new Promise<void>((pronto) => servidor.listen(0, "127.0.0.1", pronto));
  t.after(() => {
    servidor.closeAllConnections();
    servidor.close();
  });
  const endereco = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`;
  return { pedidos, endereco, fonte: criarFonteHttp(endereco, { esperasMs: [1, 1], prazoMs: 200 }) };
}

test("chama o endereço do contrato do anexo", async (t) => {
  const { fonte, pedidos } = await fonteDeTeste(t, (_, __, r) => r.end("[]"));
  assert.deepEqual(await fonte.buscar("cdi", "2026-06-10"), { statusHttp: 200, corpo: [] });
  assert.deepEqual(pedidos, ["/v1/series/cdi/observacoes?dataColeta=2026-06-10"]);
});

for (const status of [503, 429]) {
  test(`recupera-se de uma falha temporária: ${status}`, async (t) => {
    const { fonte, pedidos } = await fonteDeTeste(t, (n, _, r) => r.writeHead(n === 1 ? status : 200).end("[]"));
    assert.equal((await fonte.buscar("cdi", "2026-06-10")).statusHttp, 200);
    assert.equal(pedidos.length, 2);
  });
}

test("desiste na terceira tentativa e devolve a falha", async (t) => {
  const { fonte, pedidos } = await fonteDeTeste(t, (_, __, r) => r.writeHead(503).end("{}"));
  assert.equal((await fonte.buscar("cdi", "2026-06-11")).statusHttp, 503);
  assert.equal(pedidos.length, 3);
});

test("não repete um erro do pedido", async (t) => {
  const { fonte, pedidos } = await fonteDeTeste(t, (_, __, r) => r.writeHead(400).end("{}"));
  assert.equal((await fonte.buscar("cdi", "2026-06-10")).statusHttp, 400);
  assert.equal(pedidos.length, 1);
});

test("uma fonte que não responde a tempo é falha temporária", async (t) => {
  const { fonte, pedidos } = await fonteDeTeste(t, () => {});
  assert.deepEqual(await fonte.buscar("cdi", "2026-06-10"), { statusHttp: 503, corpo: null });
  assert.equal(pedidos.length, 3);
});

test("uma fonte fora do ar é falha temporária", async () => {
  const fonte = criarFonteHttp("http://127.0.0.1:1", { esperasMs: [1, 1] });
  assert.equal((await fonte.buscar("cdi", "2026-06-10")).statusHttp, 503);
});

test("um corpo que não é JSON vira resposta fora do contrato, sem nova tentativa", async (t) => {
  const { fonte, pedidos } = await fonteDeTeste(t, (_, __, r) => r.end("<html>"));
  assert.deepEqual(await fonte.buscar("cdi", "2026-06-10"), { statusHttp: 200, corpo: null });
  assert.equal(pedidos.length, 1);
});

test("um corpo maior que 1 MB não é lido até o fim", async (t) => {
  const { fonte } = await fonteDeTeste(t, (_, __, r) => r.end(`[${" ".repeat(1_100_000)}]`));
  assert.deepEqual(await fonte.buscar("cdi", "2026-06-10"), { statusHttp: 200, corpo: null });
});

test("não segue redirecionamento para outro endereço", async (t) => {
  const { fonte, pedidos } = await fonteDeTeste(t, (_, __, r) => r.writeHead(302, { location: "/outro" }).end());
  assert.equal((await fonte.buscar("cdi", "2026-06-10")).statusHttp, 302);
  assert.deepEqual(new Set(pedidos), new Set(["/v1/series/cdi/observacoes?dataColeta=2026-06-10"]));
});
