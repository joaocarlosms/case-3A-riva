"use client";

import { useState } from "react";

/** O texto fica sempre visível: se o navegador bloquear a cópia, ainda dá para selecioná-lo. */
export function CopiarTexto({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [mensagem, setMensagem] = useState("");

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setMensagem("Texto copiado.");
    } catch {
      setMensagem("Não foi possível copiar. Selecione o texto acima.");
    }
  }

  return (
    <div className="texto-cliente">
      <h3>Texto para o cliente</h3>
      <p>{texto}</p>
      <button type="button" onClick={copiar}>
        {rotulo}
      </button>
      <span role="status">{mensagem}</span>
    </div>
  );
}
