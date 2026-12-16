import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "typescript";

// O Node.js executa TypeScript, mas não JSX. Converte os componentes para os testes.
registerHooks({
  // O Node.js não encontra `next/link` sem a extensão.
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === "next/link" ? "next/link.js" : specifier, context);
  },
  load(url, context, nextLoad) {
    if (!url.endsWith(".tsx")) return nextLoad(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: {
        jsx: ts.JsxEmit.ReactJSX,
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ESNext,
      },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});
