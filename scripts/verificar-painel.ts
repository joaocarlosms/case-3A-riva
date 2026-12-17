// Confere um painel pelo endereço: a imagem, a versão candidata ou o link principal.
// Uso: node scripts/verificar-painel.ts https://endereco

type Buscar = (endereco: string) => Promise<Response>;

const AVISO = "Dados fictícios do case";

/** Cada grupo de textos precisa aparecer junto: na mesma seção, quando há um título, ou na página. */
const ESPERADO: { pagina: string; secao?: string; textos: string[] }[] = [
  { pagina: "/api/saude", textos: ['"status":"ok"'] },
  { pagina: "/", textos: [AVISO] },
  { pagina: "/", secao: "CDI (diário)", textos: ["0,040%", "10/06/2026", "ATRASADO"] },
  { pagina: "/", secao: "IPCA (mensal)", textos: ["0,35%", "05/2026", "VIGENTE"] },
  { pagina: "/operacao", textos: [AVISO, "CDI de 11/06/2026 não foi recebido"] },
  { pagina: "/demonstracao?momento=4", textos: ["criados por nós", "Falha 3 de 3"] },
];

/** Devolve o que está errado; uma lista vazia significa que a versão pode ser liberada. */
export async function conferir(endereco: string, buscar: Buscar = buscarComPrazo): Promise<string[]> {
  const problemas: string[] = [];

  for (const [pagina, itens] of Map.groupBy(ESPERADO, (item) => item.pagina)) {
    let conteudo: string;
    try {
      const resposta = await buscar(new URL(pagina, endereco).href);
      if (resposta.status !== 200) {
        problemas.push(`${pagina} respondeu ${resposta.status}`);
        continue;
      }
      // Só vale o que a pessoa lê, e não os dados dentro dos scripts.
      conteudo = (await resposta.text()).replace(/<script\b[\s\S]*?<\/script>/g, "").replace(/<!--[\s\S]*?-->/g, "");
    } catch {
      problemas.push(`${pagina} não respondeu`);
      continue;
    }

    for (const { secao, textos } of itens) {
      const trecho = secao ? conteudo.split("<section").find((parte) => parte.includes(secao)) ?? "" : conteudo;
      for (const texto of textos) {
        if (!trecho.includes(texto)) problemas.push(`${pagina}${secao ? `, ${secao}` : ""}: falta "${texto}"`);
      }
    }
  }
  return problemas;
}

function buscarComPrazo(endereco: string): Promise<Response> {
  return fetch(endereco, { signal: AbortSignal.timeout(15_000), redirect: "error" });
}

if (import.meta.main) {
  const endereco = process.argv[2];
  if (!endereco) throw new Error("Informe o endereço do painel.");

  // O painel pode estar acordando: tenta de novo por até 1 minuto.
  const limite = Date.now() + 60_000;
  let problemas = await conferir(endereco);
  while (problemas.length > 0 && Date.now() < limite) {
    await new Promise((continuar) => setTimeout(continuar, 5_000));
    problemas = await conferir(endereco);
  }

  if (problemas.length === 0) {
    console.log("Conferência aprovada");
  } else {
    console.error(`Conferência recusada:\n${problemas.map((problema) => `- ${problema}`).join("\n")}`);
    process.exitCode = 1;
  }
}
