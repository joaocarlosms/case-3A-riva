import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer, type AddressInfo } from "node:net";
import { test } from "node:test";
import { setTimeout as esperar } from "node:timers/promises";

// Precisa do build pronto: npm run build && npm run test:pagina
async function portaLivre(): Promise<number> {
  const servidor = createServer().listen(0, "127.0.0.1");
  await once(servidor, "listening");
  const { port } = servidor.address() as AddressInfo;
  servidor.close();
  await once(servidor, "close");
  return port;
}

test("o servidor prepara o cenário uma vez e mostra os mesmos dados em 10 visitas", { timeout: 60_000 }, async (t) => {
  const porta = await portaLivre();
  const next = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(porta)],
  );
  let log = "";
  next.stdout.on("data", (parte) => (log += parte));
  next.stderr.on("data", (parte) => (log += parte));
  t.after(async () => {
    if (next.exitCode === null && next.kill()) await once(next, "exit");
  });

  const visitar = () => fetch(`http://127.0.0.1:${porta}/`);
  let resposta: Response | undefined;
  while (!resposta) {
    assert.equal(next.exitCode, null, `o servidor não iniciou:\n${log}`);
    resposta = await visitar().catch(() => undefined);
    if (!resposta) await esperar(200);
  }

  for (let visita = 1; visita <= 10; visita++) {
    assert.equal(resposta.status, 200);
    const pagina = await resposta.text();
    for (const campo of ["Dados fictícios do case", "0,040%", "ATRASADO", "0,35%", "VIGENTE"]) {
      assert.ok(pagina.includes(campo), `visita ${visita} sem "${campo}"\n${log}`);
    }
    resposta = await visitar();
  }
  await resposta.text();
  assert.equal(log.split("Cenário do case preparado").length - 1, 1, log);
});
