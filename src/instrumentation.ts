/** O Next.js chama esta função uma vez, antes de atender a primeira visita. */
export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { iniciarServidor } = await import("./containers/painel-web.ts");
  await iniciarServidor();

  const { iniciarDemonstracao } = await import("./containers/demonstracao-web.ts");
  await iniciarDemonstracao();
}
