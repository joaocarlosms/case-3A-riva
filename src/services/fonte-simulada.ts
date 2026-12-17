import { createServer, type Server } from "node:http";
import type { Indicador } from "../domain/tipos.ts";
import { fonteExemplos } from "./fonte-exemplos.ts";

/** A API do case é fictícia. Este servidor ocupa o lugar dela e responde o que está no anexo. */
export function criarFonteSimulada(): Server {
  return createServer(async (pedido, resposta) => {
    const { pathname, searchParams } = new URL(pedido.url ?? "/", "http://fonte");
    const indicador = pathname.match(/^\/v1\/series\/([^/]+)\/observacoes$/)?.[1];
    const { statusHttp, corpo } = await fonteExemplos
      .buscar(indicador as Indicador, searchParams.get("dataColeta") ?? "")
      .catch(() => ({ statusHttp: 404, corpo: { mensagem: "A fonte simulada só tem os exemplos do case." } }));

    resposta
      .writeHead(statusHttp, { "content-type": "application/json; charset=utf-8", "x-fonte-simulada": "true" })
      .end(JSON.stringify(corpo));
  });
}
