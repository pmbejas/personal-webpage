import React from "react";
import {
  NodoHtmlComercial,
  parsearHtmlComercialSeguro,
} from "@/utils/formatoComercialHtml";

interface ContenidoHtmlComercialProps {
  contenido?: string | null;
  className?: string;
}

const CLASES_SANGRIA: Record<1 | 2 | 3, string> = {
  1: "pl-4 border-l-2 border-[rgb(var(--tema-acento-rgb)/0.35)]",
  2: "pl-8 border-l-2 border-[rgb(var(--tema-acento-rgb)/0.35)]",
  3: "pl-12 border-l-2 border-[rgb(var(--tema-acento-rgb)/0.35)]",
};

function renderizarNodo(nodo: NodoHtmlComercial, clave: string): React.ReactNode {
  if (nodo.tipo === "texto") {
    return nodo.contenido;
  }

  if (nodo.etiqueta === "br") {
    return <br key={clave} />;
  }

  const hijos = nodo.hijos.map((hijo, indice) =>
    renderizarNodo(hijo, `${clave}-${indice}`)
  );

  switch (nodo.etiqueta) {
    case "p":
      return (
        <p key={clave} className="leading-relaxed text-neutral-200">
          {hijos}
        </p>
      );
    case "strong":
      return (
        <strong
          key={clave}
          className="font-bold text-[rgb(var(--tema-acento-claro-rgb))]"
        >
          {hijos}
        </strong>
      );
    case "em":
      return (
        <em key={clave} className="italic text-neutral-300">
          {hijos}
        </em>
      );
    case "u":
      return (
        <u
          key={clave}
          className="underline decoration-[rgb(var(--tema-acento-rgb)/0.6)] underline-offset-4"
        >
          {hijos}
        </u>
      );
    case "ul":
      return (
        <ul
          key={clave}
          className="list-disc pl-6 space-y-2 text-neutral-200 marker:text-[rgb(var(--tema-acento-claro-rgb))]"
        >
          {hijos}
        </ul>
      );
    case "ol":
      return (
        <ol
          key={clave}
          className="list-decimal pl-6 space-y-2 text-neutral-200 marker:text-[rgb(var(--tema-acento-claro-rgb))] marker:font-mono"
        >
          {hijos}
        </ol>
      );
    case "li":
      return (
        <li key={clave} className="leading-relaxed pl-1">
          {hijos}
        </li>
      );
    case "div": {
      const claseSangria = nodo.nivelSangria
        ? CLASES_SANGRIA[nodo.nivelSangria]
        : "";
      return (
        <div
          key={clave}
          className={`leading-relaxed text-neutral-200 ${claseSangria}`.trim()}
        >
          {hijos}
        </div>
      );
    }
  }
}

/**
 * Renderiza la descripción comercial enriquecida (párrafos, énfasis, viñetas y tabulaciones)
 * en nodos React seguros sin emplear dangerouslySetInnerHTML.
 */
export function ContenidoHtmlComercial({
  contenido,
  className = "",
}: ContenidoHtmlComercialProps) {
  const nodos = parsearHtmlComercialSeguro(contenido);

  if (nodos.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-3 text-sm sm:text-base ${className}`.trim()}>
      {nodos.map((nodo, indice) => renderizarNodo(nodo, `nodo-${indice}`))}
    </div>
  );
}
