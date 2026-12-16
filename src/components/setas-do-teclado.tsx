"use client";

import { useEffect } from "react";

const SENTIDOS: Record<string, string> = { ArrowLeft: "prev", ArrowRight: "next" };

/** Aciona os links "Anterior" e "Próximo", que já sabem o destino. */
export function SetasDoTeclado() {
  useEffect(() => {
    function aoApertar(evento: KeyboardEvent) {
      const sentido = SENTIDOS[evento.key];
      // Com outra tecla junto, é um atalho do navegador: Alt com seta volta a página.
      if (!sentido || evento.altKey || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
      document.querySelector<HTMLAnchorElement>(`.passos a[rel="${sentido}"]:not([aria-disabled])`)?.click();
    }
    document.addEventListener("keydown", aoApertar);
    return () => document.removeEventListener("keydown", aoApertar);
  }, []);

  return null;
}
