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

test("o servidor prepara o cenário uma vez, e 10 visitas a cada página não criam coletas nem registros", { timeout: 60_000 }, async (t) => {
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

  const visitar = (endereco: string) => fetch(`http://127.0.0.1:${porta}${endereco}`);
  for (;;) {
    assert.equal(next.exitCode, null, `o servidor não iniciou:\n${log}`);
    const resposta = await visitar("/api/saude").catch(() => undefined);
    if (resposta) {
      assert.equal(resposta.status, 200, log);
      assert.deepEqual(await resposta.json(), { status: "ok" });
      break;
    }
    await esperar(200);
  }

  const paginas = {
    "/": ["Dados fictícios do case", "0,040%", "ATRASADO", "0,35%", "VIGENTE", "Copiar texto do CDI"],
    "/operacao": ["Dados fictícios do case", "CDI de 11/06/2026 não foi recebido", "Fonte indisponível"],
  };
  for (let visita = 1; visita <= 10; visita++) {
    for (const [endereco, campos] of Object.entries(paginas)) {
      const resposta = await visitar(endereco);
      assert.equal(resposta.status, 200);
      const pagina = await resposta.text();
      for (const campo of campos) {
        assert.ok(pagina.includes(campo), `visita ${visita} a ${endereco} sem "${campo}"\n${log}`);
      }
    }
  }

  const ocorrencias = (trecho: string) => log.split(trecho).length - 1;
  assert.equal(ocorrencias("Cenário do case preparado"), 1, log);
  assert.equal(ocorrencias('"evento":"coleta"'), 3, log);
  assert.equal(ocorrencias('"evento":"alerta"'), 1, log);
});
