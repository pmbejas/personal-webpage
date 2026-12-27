"use client";

import React from "react";
import { useTranslations } from "next-intl";
import {
  FileDown,
  MessageCircle,
  ExternalLink,
  Calculator,
  Sparkles,
} from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { construirUrlAbsolutaBackend } from "@/services/ServicioChatbot";
import type { AccionUiChatbot } from "@/types/chatbot";

interface PropiedadesTarjetaAccion {
  accion: AccionUiChatbot;
}

function formatearMontoArs(monto: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(monto);
}

/**
 * Renderiza tarjetas interactivas devueltas por las herramientas de Bracey AI:
 * presupuesto PDF emitido (con precio aproximado o A convenir), acceso al cotizador o WhatsApp.
 */
export function TarjetaPresupuestoGenerado({ accion }: PropiedadesTarjetaAccion) {
  const ruta = usePathname();
  const traducciones = useTranslations("chatbot");

  if (accion.tipo === "presupuesto_generado") {
    const esAConvenir = Boolean(accion.esAConvenir) || (accion.totalPresupuestado ?? 0) <= 0;
    const urlPdfAbsoluta = accion.urlPdf ? construirUrlAbsolutaBackend(accion.urlPdf) : "";
    const rutaValidacion = accion.codigoPresupuesto
      ? `/presupuesto/${accion.codigoPresupuesto}`
      : null;

    return (
      <div className="mt-2.5 rounded-2xl border border-[rgb(var(--tema-acento-rgb)/0.35)] bg-[#101318]/95 p-3.5 shadow-lg">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-mono uppercase tracking-wider text-amber-300">
              <Sparkles className="w-3 h-3" />
              {traducciones("etiquetaEstimacionIa")}
            </span>
            <p className="mt-1.5 text-xs font-bold text-white truncate">
              {accion.titulo}
            </p>
            {accion.codigoPresupuesto && (
              <p className="text-[11px] font-mono text-[rgb(var(--tema-acento-claro-rgb))]">
                {accion.codigoPresupuesto}
              </p>
            )}
          </div>

          <div className="text-right shrink-0">
            <span className="block text-[10px] font-mono uppercase text-neutral-400">
              {esAConvenir ? traducciones("modalidad") : traducciones("estimadoAprox")}
            </span>
            <span className="text-xs font-extrabold text-white">
              {esAConvenir
                ? traducciones("aConvenir")
                : formatearMontoArs(accion.totalPresupuestado ?? 0)}
            </span>
          </div>
        </div>

        <p className="mt-2 text-[10px] leading-relaxed text-neutral-400">
          {traducciones("notaNoVinculanteTarjeta")}
        </p>

        <div className="mt-3 flex flex-col gap-1.5">
          {urlPdfAbsoluta && (
            <a
              href={urlPdfAbsoluta}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[rgb(var(--tema-acento-rgb))] px-3 py-2 text-xs font-semibold text-black hover:brightness-110 transition-all"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{traducciones("descargarPdf")}</span>
            </a>
          )}

          <div className="flex items-center gap-1.5">
            {accion.urlWhatsApp && (
              <a
                href={accion.urlWhatsApp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}

            {rutaValidacion && (
              <Link
                href={rutaValidacion}
                className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-medium text-neutral-200 hover:bg-white/10 transition-colors"
              >
                <ExternalLink className="w-3 h-3" />
                <span>{traducciones("verDetalle")}</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (accion.tipo === "abrir_whatsapp" && accion.urlWhatsApp) {
    return (
      <a
        href={accion.urlWhatsApp}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex items-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
      >
        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{accion.titulo || traducciones("hablarPorWhatsApp")}</span>
      </a>
    );
  }

  if (accion.tipo === "ir_cotizador") {
    return (
      <Link
        href={ruta === "/v2" || ruta.startsWith("/v2/") ? "/v2/cotizador" : "/cotizador"}
        className="mt-2 inline-flex items-center gap-2 rounded-xl border border-[rgb(var(--tema-acento-rgb)/0.4)] bg-[rgb(var(--tema-acento-rgb)/0.12)] px-3 py-2 text-xs font-semibold text-[rgb(var(--tema-acento-claro-rgb))] hover:bg-[rgb(var(--tema-acento-rgb)/0.2)] transition-colors"
      >
        <Calculator className="w-3.5 h-3.5 shrink-0" />
        <span>{accion.titulo || traducciones("abrirCotizador")}</span>
      </Link>
    );
  }

  return null;
}
