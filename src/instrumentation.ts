/** O Next.js chama esta função uma vez, antes de atender a primeira visita. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { prepararPainelWeb } = await import("./containers/painel-web.ts");
  await prepararPainelWeb();
  console.log("Cenário do case preparado");
}
