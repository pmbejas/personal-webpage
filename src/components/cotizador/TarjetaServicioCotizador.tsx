"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  ArrowRight,
  BookOpen,
  Building2,
  Calculator,
  CalendarCheck,
  CalendarClock,
  Check,
  Clock,
  Cpu,
  Layers,
  Newspaper,
  Rocket,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import {
  CalculoPrecioPromocional,
  ServicioBaseResponse,
} from "@/types/Catalogo";
import {
  formatearMonedaArs,
  localizarTextoCatalogo,
} from "@/utils/utilidadesCotizador";
import { extraerResumenCortoComercial } from "@/utils/formatoComercialHtml";
import { ListonPromocional } from "./ListonPromocional";

const CLAVE_SERVICIO_MAS_ELEGIDO = "sitio-web-institucional";

interface PropiedadesTarjetaServicioCotizador {
  servicio: ServicioBaseResponse;
  calculoPrecio: CalculoPrecioPromocional;
  estaSeleccionado: boolean;
  alSeleccionar: (servicioId: string) => void;
  alVerDetalle: (servicio: ServicioBaseResponse) => void;
}

/**
 * Resuelve el ícono vectorial representativo para cada servicio base.
 */
function obtenerIconoServicio(claveServicio: string) {
  switch (claveServicio) {
    case "landing-page":
      return Rocket;
    case "sitio-web-institucional":
      return Building2;
    case "catalogo-digital":
      return BookOpen;
    case "tienda-online":
      return ShoppingBag;
    case "web-con-turnos":
      return CalendarClock;
    case "web-con-novedades":
      return Newspaper;
    case "web-con-cotizador":
      return Calculator;
    case "sistema-web-saas":
      return Cpu;
    default:
      return Layers;
  }
}

/**
 * Tarjeta interactiva compacta para el Paso 01 (Selección del Tipo de Producto).
 * - Destaca exclusivamente la tarjeta activa con borde cian, glow difuso suave y degradado radial interno.
 * - Unifica badges y micro-etiquetas informativas en ámbar cálido sin agregar borde ni glow ámbar
 *   a "Sitio Web Institucional" ("Más elegido") para no competir con la selección activa.
 */
export function TarjetaServicioCotizador({
  servicio,
  calculoPrecio,
  estaSeleccionado,
  alSeleccionar,
  alVerDetalle,
}: PropiedadesTarjetaServicioCotizador) {
  const idioma = useLocale();
  const traducciones = useTranslations("cotizador");
  const esPrecioAConvenir = servicio.precioBase === 0;
  const esMasElegido = servicio.clave === CLAVE_SERVICIO_MAS_ELEGIDO;
  const tieneListonPromocional = Boolean(
    !esPrecioAConvenir &&
      calculoPrecio.tienePromocion &&
      calculoPrecio.textoBanner
  );

  const IconoServicio = obtenerIconoServicio(servicio.clave);

  const textosLocalizados = localizarTextoCatalogo(
    idioma,
    servicio.clave,
    servicio.nombre,
    servicio.descripcionComercial
  );

  const resumenCorto = extraerResumenCortoComercial(
    textosLocalizados.descripcion
  );

  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={estaSeleccionado}
      onClick={() => alSeleccionar(servicio.id)}
      onKeyDown={(evento) => {
        if (evento.target !== evento.currentTarget) {
          return;
        }
        if (evento.key === "Enter" || evento.key === " ") {
          evento.preventDefault();
          alSeleccionar(servicio.id);
        }
      }}
      className={`group relative rounded-2xl p-4 sm:p-5 transition-all duration-300 motion-reduce:transition-none cursor-pointer flex flex-col justify-between overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#070606] ${
        estaSeleccionado
          ? "bg-[radial-gradient(120%_95%_at_15%_0%,rgba(34,211,238,0.20)_0%,rgba(15,28,46,0.95)_52%,rgba(10,17,30,0.98)_100%)] border border-cyan-400 ring-1 ring-cyan-400/45 shadow-[0_0_38px_rgba(34,211,238,0.28),0_16px_38px_rgba(0,0,0,0.72),inset_0_1px_0_rgba(34,211,238,0.40)]"
          : "bg-[radial-gradient(120%_95%_at_50%_0%,rgba(56,189,248,0.08)_0%,rgba(16,24,39,0.92)_52%,rgba(11,16,26,0.96)_100%)] backdrop-blur-sm border border-cyan-300/[0.22] shadow-[0_14px_34px_rgba(0,0,0,0.62),0_0_22px_rgba(14,165,233,0.07),inset_0_1px_0_rgba(255,255,255,0.10)] hover:border-cyan-300/45 hover:bg-[radial-gradient(120%_95%_at_50%_0%,rgba(56,189,248,0.13)_0%,rgba(18,28,46,0.94)_52%,rgba(12,18,30,0.97)_100%)] hover:shadow-[0_16px_38px_rgba(0,0,0,0.72),0_0_26px_rgba(34,211,238,0.14),inset_0_1px_0_rgba(255,255,255,0.16)]"
      }`}
    >
      {/* Línea superior sutil únicamente en la tarjeta seleccionada */}
      {estaSeleccionado && (
        <div
          className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/90 to-transparent"
          aria-hidden="true"
        />
      )}

      {/* 1. Banner Cruzado (Ribbon) si tiene precio > 0 y promoción activa */}
      {tieneListonPromocional && calculoPrecio.textoBanner && (
        <ListonPromocional
          textoBanner={calculoPrecio.textoBanner}
          variante="esquinaDiagonal"
        />
      )}

      <div>
        {/* 2. Cabecera: Ícono vectorial con halo leve + Badges ámbar unificados */}
        <div
          className={`flex items-start justify-between gap-2 ${
            tieneListonPromocional ? "pr-12" : ""
          }`}
        >
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border transition-colors duration-300 motion-reduce:transition-none ${
              estaSeleccionado
                ? "bg-cyan-400/15 border-cyan-400/35 text-cyan-300 shadow-[0_0_18px_rgba(34,211,238,0.22)]"
                : "bg-white/[0.04] border-white/10 text-cyan-300/80 shadow-[0_0_14px_rgba(34,211,238,0.08)] group-hover:border-cyan-400/30 group-hover:text-cyan-300"
            }`}
          >
            <IconoServicio className="w-5 h-5" aria-hidden="true" />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {estaSeleccionado && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35">
                <Check className="w-3 h-3 stroke-[3] text-amber-400" aria-hidden="true" />
                <span>{traducciones("seleccionado")}</span>
              </span>
            )}

            {esMasElegido && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35">
                <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                <span>{traducciones("masElegido")}</span>
              </span>
            )}
          </div>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-white mt-3.5 leading-tight">
          {textosLocalizados.nombre}
        </h3>

        <p
          title={resumenCorto}
          className="mt-1.5 text-xs text-neutral-300/90 leading-relaxed line-clamp-2"
        >
          {resumenCorto}
        </p>

        {/* 3. Pills informativas de alcance base en ámbar cálido unificado */}
        <div className="flex flex-wrap items-center gap-2 mt-3.5">
          {!esPrecioAConvenir ? (
            <>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/[0.08] border border-amber-400/25 text-[11px] text-amber-200/95 font-mono">
                <Layers className="w-3 h-3 text-amber-400 shrink-0" aria-hidden="true" />
                <span>
                  {servicio.seccionesIncluidas}{" "}
                  {traducciones("seccionesIncluidas")}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/[0.08] border border-amber-400/25 text-[11px] text-amber-200/95 font-mono">
                <Clock className="w-3 h-3 text-amber-400 shrink-0" aria-hidden="true" />
                <span>
                  ~{servicio.diasEntregaBase} {traducciones("diasHabiles")}
                </span>
              </div>
            </>
          ) : (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/[0.08] border border-amber-400/25 text-[11px] text-amber-200/95 font-mono">
              <CalendarCheck className="w-3 h-3 text-amber-400 shrink-0" aria-hidden="true" />
              <span>{traducciones("plazoAConvenir")}</span>
            </div>
          )}
        </div>
      </div>

      {/* 4. Bloque de Precios (tabular-nums) + Botón "Ver más" con flecha animada */}
      <div className="mt-4 pt-3.5 border-t border-white/[0.08] flex flex-col gap-3">
        {esPrecioAConvenir ? (
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
            <span className="text-xs sm:text-sm font-semibold text-cyan-300 block leading-snug">
              {traducciones("precioAConvenirCard")}
            </span>
          </div>
        ) : calculoPrecio.tienePromocion ? (
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono tabular-nums text-neutral-400 line-through decoration-neutral-500/80 decoration-2">
                {formatearMonedaArs(calculoPrecio.precioOriginal)}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono tabular-nums font-bold bg-amber-500/15 text-amber-300 border border-amber-400/35">
                <Sparkles className="w-2.5 h-2.5 text-amber-400" aria-hidden="true" />
                <span>
                  {traducciones("ahorro")}{" "}
                  {formatearMonedaArs(calculoPrecio.montoDescuento)}
                </span>
              </span>
            </div>

            <div className="flex items-baseline gap-1.5">
              <span className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-amber-400">
                {formatearMonedaArs(calculoPrecio.precioFinal)}
              </span>
              <span className="text-[11px] font-mono text-neutral-400">
                ARS
              </span>
            </div>
          </div>
        ) : (
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl sm:text-2xl font-extrabold font-mono tabular-nums text-white">
              {formatearMonedaArs(servicio.precioBase)}
            </span>
            <span className="text-[11px] font-mono text-neutral-400">ARS</span>
          </div>
        )}

        <button
          type="button"
          onClick={(evento) => {
            evento.stopPropagation();
            alVerDetalle(servicio);
          }}
          className="group/vermas w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-neutral-100 hover:text-white border border-white/10 hover:border-cyan-400/35 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <span>{traducciones("verMas")}</span>
          <ArrowRight
            className="w-3.5 h-3.5 text-cyan-300 transition-transform duration-200 group-hover/vermas:translate-x-1 motion-reduce:transition-none motion-reduce:transform-none"
            aria-hidden="true"
          />
        </button>
      </div>
    </div>
  );
}
