import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import { lerMomento, VisaoDemonstracao } from "../../src/components/visao-demonstracao.tsx";
import { percorrerRoteiro } from "../../src/containers/demonstracao.ts";
import { consultarDemonstracao, iniciarDemonstracao } from "../../src/containers/demonstracao-web.ts";
import { consultarFimDoDia2, iniciarServidor } from "../../src/containers/painel-web.ts";
import { eventoDeAlerta } from "../../src/services/registro.ts";
import { criarRepositorioPglite } from "../../src/services/repositorio-pglite.ts";

describe("momentos da demonstração", () => {
  it("são sete, calculados uma vez, quando o servidor inicia", async () => {
    let calculos = 0;
    await iniciarDemonstracao(() => {
      calculos++;
      return percorrerRoteiro();
    });

    const momentos = await consultarDemonstracao();
    assert.equal(await consultarDemonstracao(), momentos);
    assert.equal(calculos, 1);
    assert.deepEqual(
      momentos.map((m) => [m.hora, m.resultado.situacao.status, m.resultado.abertos.length]),
      [
        [null, "vigente", 0],
        ["18:00", "atrasado", 0],
        ["18:30", "atrasado", 0],
        ["19:00", "atrasado", 1],
        ["19:30", "atrasado", 1],
        ["20:00", "vigente", 0],
        ["18:00", "vigente", 1],
      ],
    );
  });

  it("são iguais com as listas em memória e com o Postgres", async () => {
    assert.deepEqual(await percorrerRoteiro(), await percorrerRoteiro(await criarRepositorioPglite()));
  });
});

async function html(momento?: string | string[]): Promise<string> {
  return renderToStaticMarkup(await VisaoDemonstracao({ consultar: consultarDemonstracao, momento }));
}

function texto(marcacao: string): string {
  return marcacao.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

const SEM_ALERTA = "Nenhum problema exige ação agora.";
const AUSENTE = "CDI de 11/06/2026 não foi recebido";
const TELAS = [
  ["Início: resposta do anexo", "O CDI de 10/06/2026 está gravado.", "VIGENTE", "0,040%", "10/06/2026", SEM_ALERTA],
  ["11/06/2026 18:00: fonte indisponível", "Falha 1 de 3: só registra", "ATRASADO", "0,040%", "10/06/2026", SEM_ALERTA],
  ["11/06/2026 18:30: fonte indisponível", "Falha 2 de 3: só registra", "ATRASADO", "0,040%", "10/06/2026", SEM_ALERTA],
  ["11/06/2026 19:00: fonte indisponível", "Falha 3 de 3: alerta para a operação", "ATRASADO", "0,040%", "10/06/2026", AUSENTE],
  ["11/06/2026 19:30: fonte indisponível", "Continua falhando: já avisado, não repete", "ATRASADO", "0,040%", "10/06/2026", AUSENTE],
  ["11/06/2026 20:00: sucesso", "Alerta encerrado: o CDI de 11/06/2026 chegou", "VIGENTE", "0,041%", "11/06/2026", SEM_ALERTA],
  ["12/06/2026 18:00: sucesso", "O CDI de 12/06/2026 chegou. A fonte também reenviou o de 11/06/2026 com outro valor: alerta na hora", "VIGENTE", "0,042%", "12/06/2026", "CDI de 11/06/2026 tem valores divergentes"],
];

describe("página de demonstração", () => {
  it("mostra em cada momento o que aconteceu e o que cada público vê", async () => {
    await iniciarDemonstracao();
    for (const [i, [titulo, frase, status, valor, referencia, operacao]] of TELAS.entries()) {
      const pagina = texto(await html(String(i + 1)));
      const [antes, depois] = pagina.split("O que a operação vê");

      assert.ok(antes.includes(`${titulo} ${frase} O que o comercial vê`), pagina);
      assert.ok(antes.includes(`${status} Valor ${valor} Referência ${referencia}`), pagina);
      assert.ok(depois.includes(operacao), pagina);
      assert.equal(depois.includes("Ação"), operacao !== SEM_ALERTA);
    }
  });

  it("avisa antes de qualquer valor que os dados foram criados por nós", async () => {
    await iniciarDemonstracao();
    const pagina = texto(await html());
    assert.match(pagina, /^Os horários, as falhas e os valores depois de 10\/06\/2026 foram criados por nós/);
    assert.match(pagina, /Nenhum alerta é enviado de verdade\./);
    assert.ok(pagina.indexOf("criados por nós") < pagina.indexOf("0,040%"));
  });

  it("mostra o texto para o cliente sem o botão de copiar", async () => {
    await iniciarDemonstracao();
    const marcacao = await html("4");
    assert.match(marcacao, /CDI diário: 0,040%, referência 10\/06\/2026\./);
    assert.doesNotMatch(marcacao, /<button/);
  });

  it("um momento inválido no endereço mostra o início", () => {
    for (const invalido of [undefined, "", "0", "8", "99", "abc", "1.5", "-1", "4x", ["2", "3"]]) {
      assert.equal(lerMomento(invalido, 7), 1);
    }
    assert.equal(lerMomento("7", 7), 7);
  });
});

describe("linha do tempo", () => {
  const links = (marcacao: string) =>
    [...marcacao.matchAll(/<a ([^>]*)>(.*?)<\/a>/g)].map(([, atributos, rotulo]) => ({
      rotulo: texto(rotulo),
      destino: atributos.match(/momento=(\d)/)?.[1],
      atual: atributos.includes('aria-current="step"'),
      desativado: atributos.includes('aria-disabled="true"'),
    }));

  it("tem os sete momentos e indica o que está aberto", async () => {
    await iniciarDemonstracao();
    const momentos = links(await html("4")).slice(0, 7);
    assert.deepEqual(momentos.map((l) => l.rotulo), [
      "10/06 Resposta do anexo",
      "11/06 18:00 Falha 1 de 3",
      "11/06 18:30 Falha 2 de 3",
      "11/06 19:00 Falha 3 de 3: alerta",
      "11/06 19:30 Continua falhando",
      "11/06 20:00 O CDI de 11/06 chegou",
      "12/06 18:00 Valor divergente: alerta",
    ]);
    assert.deepEqual(momentos.map((l) => l.destino), ["1", "2", "3", "4", "5", "6", "7"]);
    assert.deepEqual(momentos.filter((l) => l.atual).map((l) => l.destino), ["4"]);
  });

  it("marca a situação de cada momento e o trecho com a fonte fora do ar", async () => {
    await iniciarDemonstracao();
    const marcacao = await html("1");
    assert.deepEqual([...marcacao.matchAll(/<li class="([^"]*)"/g)].map(([, classe]) => classe), [
      "marca-vigente",
      "marca-atrasado fora-do-ar",
      "marca-atrasado fora-do-ar",
      "marca-alerta fora-do-ar",
      "marca-atrasado fora-do-ar",
      "marca-vigente",
      "marca-alerta",
    ]);
    assert.match(marcacao, /Linha tracejada: fonte fora do ar\./);
  });

  it("conta as falhas seguidas em três marcas, escondidas do leitor de tela", async () => {
    await iniciarDemonstracao();
    const marcas = [];
    for (let momento = 1; momento <= 7; momento++) {
      const bloco = (await html(String(momento))).match(/<span class="tentativas[^>]*aria-hidden="true">(.*?)<\/span>/)?.[1] ?? "";
      marcas.push([bloco.split("<i").length - 1, bloco.split("cheia").length - 1]);
    }
    assert.deepEqual(marcas, [[0, 0], [3, 1], [3, 2], [3, 3], [3, 3], [0, 0], [0, 0]]);
  });

  it("anterior e próximo continuam visíveis e ficam desativados nos extremos", async () => {
    await iniciarDemonstracao();
    const passos = async (momento: string) =>
      links(await html(momento)).slice(7).map((l) => `${l.rotulo} ${l.destino} ${l.desativado}`);

    assert.deepEqual(await passos("1"), ["Anterior 1 true", "Próximo 2 false"]);
    assert.deepEqual(await passos("4"), ["Anterior 3 false", "Próximo 5 false"]);
    assert.deepEqual(await passos("7"), ["Anterior 6 false", "Próximo 7 true"]);
  });
});

describe("notificação simulada", () => {
  it("aparece só quando o alerta é novo, acima do alerta aberto", async () => {
    await iniciarDemonstracao();
    const vistas = [];
    for (let momento = 1; momento <= 7; momento++) {
      const pagina = texto(await html(String(momento)));
      const notificacao = pagina.match(/NOTIFICAÇÃO RECEBIDA (\S+ \S+) Envio simulado\..*?(\[Indicadores\] .*?) Ver o log.*ALERTA ABERTO/);
      assert.equal(pagina.includes("NOTIFICAÇÃO"), notificacao !== null, pagina);
      vistas.push(notificacao && [notificacao[1], notificacao[2]]);
    }
    assert.deepEqual(vistas, [
      null,
      null,
      null,
      ["11/06 19:00", "[Indicadores] CDI de 11/06/2026 não foi recebido"],
      null,
      null,
      ["12/06 18:00", "[Indicadores] CDI de 11/06/2026 tem valores divergentes"],
    ]);
  });

  it("é um botão com sino, começa fechada e não esconde o alerta aberto", async () => {
    await iniciarDemonstracao();
    const marcacao = await html("4");
    assert.match(
      marcacao,
      /<details class="notificacao"><summary[^>]*><svg[^>]*aria-hidden="true".*?NOTIFICAÇÃO RECEBIDA.*?<\/summary>/,
    );
    const semNotificacao = texto(marcacao.replace(/<details class="notificacao">.*<\/details>/, ""));
    assert.doesNotMatch(semNotificacao, /Envio simulado/);
    assert.match(semNotificacao, /ALERTA ABERTO CDI de 11\/06\/2026 não foi recebido Impacto/);
  });

  it("mostra o mesmo registro que o sistema escreve, sem escrevê-lo no servidor", async (t) => {
    await iniciarDemonstracao();
    const log = t.mock.method(console, "log", () => {});
    const marcacao = await html("4");
    const registro = marcacao.match(/<pre>(.*?)<\/pre>/)?.[1].replaceAll("&quot;", '"');
    const [alerta] = (await consultarDemonstracao())[3].resultado.novos;

    assert.deepEqual(JSON.parse(registro ?? ""), eventoDeAlerta(alerta));
    assert.equal(log.mock.callCount(), 0);
  });
});

describe("falha isolada", () => {
  const falhar = async () => {
    throw new Error("senha do banco recusada");
  };

  it("a falha da demonstração não afeta o cenário do case", async (t) => {
    t.mock.method(console, "log", () => {});
    const log = t.mock.method(console, "error", () => {});
    await iniciarServidor();
    await iniciarDemonstracao(falhar);

    const pagina = texto(await html("4"));
    assert.match(pagina, /criados por nós.*Não foi possível consultar os dados agora\./);
    assert.doesNotMatch(pagina, /senha|%/);
    assert.equal((await consultarFimDoDia2()).length, 2);
    assert.equal(log.mock.callCount(), 2);
  });

  it("a falha do cenário do case não é escondida pela demonstração", async (t) => {
    t.mock.method(console, "error", () => {});
    await iniciarServidor(falhar);
    await iniciarDemonstracao();

    assert.match(texto(await html("4")), /não foi recebido/);
    await assert.rejects(consultarFimDoDia2());
  });
});
