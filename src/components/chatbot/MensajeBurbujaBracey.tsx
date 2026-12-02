"use client";

import React from "react";
import { TarjetaPresupuestoGenerado } from "./TarjetaPresupuestoGenerado";
import type { MensajeChatLocal } from "@/types/chatbot";

interface PropiedadesMensajeBurbuja {
  mensaje: MensajeChatLocal;
}

/**
 * Renderiza negritas simples (**texto**) de forma 100% segura sin HTML crudo.
 */
function renderizarLineaConNegritas(linea: string, claveBase: string): React.ReactNode {
  const segmentos = linea.split(/(\*\*[^*]+\*\*)/g);

  return segmentos.map((segmento, indice) => {
    if (segmento.startsWith("**") && segmento.endsWith("**") && segmento.length > 4) {
      return (
        <strong key={`${claveBase}-${indice}`} className="font-semibold text-white">
          {segmento.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={`${claveBase}-${indice}`}>{segmento}</React.Fragment>;
  });
}

/**
 * Renderiza párrafos y viñetas básicas generadas por Bracey (alcances, límites y resúmenes).
 */
function renderizarContenidoSeguro(texto: string): React.ReactNode {
  const lineas = texto.split(/\r?\n/);

  return lineas.map((linea, indice) => {
    const limpia = linea.trim();
    if (!limpia) {
      return <div key={`esp-${indice}`} className="h-1.5" />;
    }

    if (limpia.startsWith("- ") || limpia.startsWith("* ") || limpia.startsWith("• ")) {
      return (
        <div key={`li-${indice}`} className="flex items-start gap-1.5 pl-1">
          <span className="text-[rgb(var(--tema-acento-claro-rgb))] font-bold mt-[1px]">•</span>
          <span className="flex-1">{renderizarLineaConNegritas(limpia.slice(2), `li-${indice}`)}</span>
        </div>
      );
    }

    return (
      <p key={`p-${indice}`} className="leading-relaxed">
        {renderizarLineaConNegritas(linea, `p-${indice}`)}
      </p>
    );
  });
}

/**
 * Burbuja individual de conversación entre el visitante y Bracey AI.
 */
export function MensajeBurbujaBracey({ mensaje }: PropiedadesMensajeBurbuja) {
  const esUsuario = mensaje.rol === "user";

  if (esUsuario) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[rgb(var(--tema-acento-rgb))] px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-black shadow-md break-words">
          {mensaje.contenido}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start">
      <div
        className={`max-w-[90%] rounded-2xl rounded-bl-md border px-3.5 py-2.5 text-xs sm:text-[13px] break-words ${
          mensaje.esError
            ? "border-amber-500/35 bg-amber-950/25 text-amber-100"
            : "border-white/10 bg-white/[0.05] text-neutral-200"
        }`}
      >
        <div className="space-y-1">
          {mensaje.contenido ? (
            renderizarContenidoSeguro(mensaje.contenido)
          ) : mensaje.enTransmision ? (
            <span className="inline-flex items-center gap-1 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[rgb(var(--tema-acento-claro-rgb))] animate-bounce" />
              <span className="w-1.5 h-1.5 rounded-full bg-[rgb(var(--tema-acento-claro-rgb))] animate-bounce [animation-delay:120ms]" />
              <span className="w-1.5 h-1.5 rounded-full bg-[rgb(var(--tema-acento-claro-rgb))] animate-bounce [animation-delay:240ms]" />
            </span>
          ) : null}
          {mensaje.enTransmision && mensaje.contenido && (
            <span
              className="inline-block w-1.5 h-3.5 ml-0.5 align-middle bg-[rgb(var(--tema-acento-claro-rgb))] animate-pulse"
              aria-hidden="true"
            />
          )}
        </div>

        {mensaje.accionesUi && mensaje.accionesUi.length > 0 && (
          <div className="mt-1 space-y-2">
            {mensaje.accionesUi.map((accion, indice) => (
              <TarjetaPresupuestoGenerado
                key={`${mensaje.id}-acc-${indice}`}
                accion={accion}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
