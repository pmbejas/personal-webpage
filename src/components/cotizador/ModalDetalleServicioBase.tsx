"use client";

import React, { useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  Check,
  Clock,
  Layers,
  Package,
  PlusCircle,
  Sparkles,
  X,
} from "lucide-react";
import {
  AdicionalResponse,
  CalculoPrecioPromocional,
  ServicioBaseResponse,
} from "@/types/Catalogo";
import {
  formatearMonedaArs,
  localizarTextoCatalogo,
} from "@/utils/utilidadesCotizador";
import { ContenidoHtmlComercial } from "@/components/comercial/ContenidoHtmlComercial";

interface ModalDetalleServicioBaseProps {
  servicio: ServicioBaseResponse | null;
  calculoPrecio: CalculoPrecioPromocional | null;
  adicionalesCompatibles: AdicionalResponse[];
  estaSeleccionado: boolean;
  alCerrar: () => void;
  alSeleccionarServicio: (servicioId: string) => void;
}

/**
 * Popup informativo completo del Servicio Base en el Paso 01 del Cotizador.
 * Presenta inversión, plazos, alcance de secciones, descripción comercial enriquecida (WYSIWYG)
 * y módulos adicionales compatibles con cierre por teclado (Escape) y clic externo.
 */
export function ModalDetalleServicioBase({
  servicio,
  calculoPrecio,
  adicionalesCompatibles,
  estaSeleccionado,
  alCerrar,
  alSeleccionarServicio,
}: ModalDetalleServicioBaseProps) {
  const idioma = useLocale();
  const traducciones = useTranslations("cotizador");

  useEffect(() => {
    if (!servicio) {
      return;
    }

    const estiloOverflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const manejarTeclaEscape = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        alCerrar();
      }
    };

    window.addEventListener("keydown", manejarTeclaEscape);
    return () => {
      document.body.style.overflow = estiloOverflowPrevio;
      window.removeEventListener("keydown", manejarTeclaEscape);
    };
  }, [servicio, alCerrar]);

  return (
    <AnimatePresence>
      {servicio && calculoPrecio && (
        <motion.div
          key="backdrop-detalle-servicio"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={alCerrar}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
        >
          <CuerpoModalDetalleServicio
            servicio={servicio}
            calculoPrecio={calculoPrecio}
            adicionalesCompatibles={adicionalesCompatibles}
            estaSeleccionado={estaSeleccionado}
            idioma={idioma}
            traducciones={traducciones}
            alCerrar={alCerrar}
            alSeleccionarServicio={alSeleccionarServicio}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface CuerpoModalProps {
  servicio: ServicioBaseResponse;
  calculoPrecio: CalculoPrecioPromocional;
  adicionalesCompatibles: AdicionalResponse[];
  estaSeleccionado: boolean;
  idioma: string;
  traducciones: ReturnType<typeof useTranslations<"cotizador">>;
  alCerrar: () => void;
  alSeleccionarServicio: (servicioId: string) => void;
}

function CuerpoModalDetalleServicio({
  servicio,
  calculoPrecio,
  adicionalesCompatibles,
  estaSeleccionado,
  idioma,
  traducciones,
  alCerrar,
  alSeleccionarServicio,
}: CuerpoModalProps) {
  const esPrecioAConvenir = servicio.precioBase === 0;
  const textosLocalizados = localizarTextoCatalogo(
    idioma,
    servicio.clave,
    servicio.nombre,
    servicio.descripcionComercial
  );

  const numeroOrden = String(servicio.ordenVisualizacion).padStart(2, "0");

  return (
    <motion.div
      initial={{ scale: 0.95, opacity: 0, y: 12 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.95, opacity: 0, y: 12 }}
      transition={{ type: "spring", stiffness: 360, damping: 30 }}
      onClick={(evento) => evento.stopPropagation()}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-servicio-base"
      className="relative w-full max-w-2xl max-h-[88vh] rounded-3xl bg-[#0c0a09]/95 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
    >
      {/* Halo ambiental superior con el acento activo */}
      <div className="pointer-events-none absolute -top-24 -left-24 w-64 h-64 rounded-full bg-[rgb(var(--tema-acento-rgb)/0.18)] blur-3xl" />

      {/* 1. Cabecera fija */}
      <header className="relative z-10 px-6 pt-6 pb-4 border-b border-white/10 flex items-start justify-between gap-4 shrink-0">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[rgb(var(--tema-acento-rgb)/0.14)] text-[rgb(var(--tema-acento-claro-rgb))] border border-[rgb(var(--tema-acento-rgb)/0.35)]">
              <Package className="w-3.5 h-3.5" />
              <span>
                {traducciones("modalServicioInsignia")} #{numeroOrden}
              </span>
            </span>

            {!esPrecioAConvenir &&
              calculoPrecio.tienePromocion &&
              calculoPrecio.textoBanner && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-realce-500/15 text-realce-300 border border-realce-500/35">
                  <Sparkles className="w-3 h-3 text-realce-400" />
                  <span>{calculoPrecio.textoBanner}</span>
                </span>
              )}
          </div>

          <h2
            id="titulo-modal-servicio-base"
            className="mt-3 text-xl sm:text-[26px] font-extrabold text-white leading-tight"
          >
            {textosLocalizados.nombre}
          </h2>
        </div>

        <button
          type="button"
          onClick={alCerrar}
          aria-label={traducciones("modalServicioCerrar")}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--tema-acento-rgb))]"
        >
          <X className="w-5 h-5" />
        </button>
      </header>

      {/* 2. Cuerpo desplazable con toda la información del servicio base */}
      <div className="relative z-10 px-6 py-6 overflow-y-auto space-y-6">
        {/* Bloque de inversión, plazo y secciones */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Inversión base */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
              {traducciones("modalServicioInversion")}
            </span>

            {esPrecioAConvenir ? (
              <span className="mt-2 text-sm font-bold text-[rgb(var(--tema-acento-claro-rgb))] leading-snug">
                {traducciones("precioAConvenirCard")}
              </span>
            ) : calculoPrecio.tienePromocion ? (
              <div className="mt-2">
                <span className="text-xs font-mono tabular-nums text-neutral-500 line-through block">
                  {formatearMonedaArs(calculoPrecio.precioOriginal)}
                </span>
                <span className="text-lg font-extrabold font-mono tabular-nums text-realce-400">
                  {formatearMonedaArs(calculoPrecio.precioFinal)}{" "}
                  <span className="text-xs font-normal text-neutral-400">ARS</span>
                </span>
              </div>
            ) : (
              <span className="mt-2 text-lg font-extrabold font-mono tabular-nums text-white">
                {formatearMonedaArs(servicio.precioBase)}{" "}
                <span className="text-xs font-normal text-neutral-400">ARS</span>
              </span>
            )}
          </div>

          {/* Plazo estimado */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-[rgb(var(--tema-acento-claro-rgb))]" />
              <span>{traducciones("modalServicioEntrega")}</span>
            </span>

            <span className="mt-2 text-sm sm:text-base font-bold font-mono text-white">
              {esPrecioAConvenir ? (
                <span className="inline-flex items-center gap-1.5 text-sm">
                  <CalendarCheck className="w-4 h-4 text-[rgb(var(--tema-acento-claro-rgb))]" />
                  <span>{traducciones("plazoAConvenir")}</span>
                </span>
              ) : (
                `~${servicio.diasEntregaBase} ${traducciones("diasHabiles")}`
              )}
            </span>
          </div>

          {/* Estructura y secciones */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-neutral-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-[rgb(var(--tema-acento-claro-rgb))]" />
              <span>{traducciones("modalServicioEstructura")}</span>
            </span>

            {esPrecioAConvenir ? (
              <span className="mt-2 text-sm font-semibold text-neutral-200">
                {traducciones("modalServicioEstructuraAMedida")}
              </span>
            ) : (
              <div className="mt-2">
                <span className="text-sm sm:text-base font-bold font-mono text-white block">
                  {servicio.seccionesIncluidas} {traducciones("seccionesIncluidas")}
                </span>
                {servicio.permiteSeccionesExtra && (
                  <span className="text-[11px] font-mono text-neutral-400 block mt-0.5">
                    +{formatearMonedaArs(servicio.precioSeccionExtra)}{" "}
                    {traducciones("seccionesExtraDetalle")}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Descripción comercial enriquecida completa */}
        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/10">
          <ContenidoHtmlComercial contenido={textosLocalizados.descripcion} />
        </div>

        {/* Módulos adicionales compatibles (si tiene) */}
        {adicionalesCompatibles.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-neutral-400">
              <PlusCircle className="w-3.5 h-3.5 text-[rgb(var(--tema-acento-claro-rgb))]" />
              <span>
                {traducciones("modalServicioModulosCompatibles")} (
                {adicionalesCompatibles.length})
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {adicionalesCompatibles.map((adicional) => {
                const textoAdicional = localizarTextoCatalogo(
                  idioma,
                  adicional.clave,
                  adicional.nombre,
                  adicional.descripcionComercial
                );
                return (
                  <span
                    key={adicional.id}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs bg-white/[0.04] border border-white/10 text-neutral-200"
                  >
                    <span>{textoAdicional.nombre}</span>
                    <span className="text-[11px] font-mono text-[rgb(var(--tema-acento-claro-rgb))]">
                      +{formatearMonedaArs(adicional.precio)}
                      {adicional.esRecurrente ? "/mes" : ""}
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 3. Pie de acciones fijo */}
      <footer className="relative z-10 px-6 py-4 border-t border-white/10 bg-[#090807]/90 flex flex-col-reverse sm:flex-row items-center justify-end gap-3 shrink-0">
        <button
          type="button"
          onClick={alCerrar}
          className="w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--tema-acento-rgb))]"
        >
          {traducciones("modalServicioCerrar")}
        </button>

        <button
          type="button"
          onClick={() => {
            alSeleccionarServicio(servicio.id);
            alCerrar();
          }}
          className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[rgb(var(--tema-acento-rgb))] ${
            estaSeleccionado
              ? "bg-[rgb(var(--tema-acento-rgb)/0.2)] text-[rgb(var(--tema-acento-claro-rgb))] border border-[rgb(var(--tema-acento-rgb))]"
              : "bg-[rgb(var(--tema-acento-rgb))] text-black shadow-[0_0_20px_rgba(var(--tema-acento-rgb),0.4)] hover:shadow-[0_0_28px_rgba(var(--tema-acento-rgb),0.65)]"
          }`}
        >
          <Check className="w-4 h-4 stroke-[2.5]" />
          <span>
            {estaSeleccionado
              ? traducciones("seleccionado")
              : traducciones("seleccionarPlan")}
          </span>
        </button>
      </footer>
    </motion.div>
  );
}
