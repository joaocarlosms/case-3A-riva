/**
 * Diz ao monitoramento se o painel consegue ler os dados. Uma série atrasada responde 200:
 * o painel está funcionando, e a falta do dado é tratada pelo alerta.
 */
export async function responderSaude(consultar: () => Promise<unknown>): Promise<Response> {
  const headers = { "Cache-Control": "no-store" };
  try {
    await consultar();
    return Response.json({ status: "ok" }, { headers });
  } catch (erro) {
    console.error("Falha na checagem de saúde", erro);
    return Response.json({ status: "indisponivel" }, { status: 503, headers });
  }
}
