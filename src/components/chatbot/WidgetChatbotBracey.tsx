"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import {
  X,
  Send,
  Square,
  RotateCcw,
  Loader2,
  Sparkles,
  MessageCircle,
} from "lucide-react";
import { LogoRobotAnimado } from "@/components/ui/LogoRobotAnimado";
import { useChatbotBracey } from "@/hooks/useChatbotBracey";
import { MensajeBurbujaBracey } from "./MensajeBurbujaBracey";

/**
 * Widget flotante global de Bracey AI (esquina inferior derecha).
 * Permite conversar en tiempo real (SSE), relevar alcances y límites,
 * y emitir un presupuesto orientativo en PDF directamente desde el chat.
 */
export function WidgetChatbotBracey() {
  const traducciones = useTranslations("chatbot");
  const {
    abierto,
    habilitado,
    enviando,
    estadoHerramienta,
    progresoRelevamiento,
    mensajes,
    mensajeBienvenidaServidor,
    sugerenciasServidor,
    urlWhatsAppDirecto,
    alternar,
    cerrar,
    enviarMensaje,
    cancelarEnvio,
    reiniciarConversacion,
  } = useChatbotBracey();

  useEffect(() => {
    function abrirAsistente(evento: Event) {
      if (!habilitado) return;
      evento.preventDefault();
      if (!abierto) alternar();
    }
    window.addEventListener("abrir-bracey", abrirAsistente);
    return () => window.removeEventListener("abrir-bracey", abrirAsistente);
  }, [abierto, habilitado, alternar]);

  const [textoEntrada, setTextoEntrada] = useState<string>("");
  const [microCalloutDescartado, setMicroCalloutDescartado] =
    useState<boolean>(false);
  const finMensajesRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Desplazamiento automático hacia el último fragmento en streaming (sin jitter)
  useEffect(() => {
    if (abierto) {
      finMensajesRef.current?.scrollIntoView({
        behavior: enviando ? "auto" : "smooth",
      });
    }
  }, [mensajes, estadoHerramienta, abierto, enviando]);

  // Foco automático y cierre con Escape al abrir el panel
  useEffect(() => {
    if (!abierto) return;

    const temporizador = setTimeout(() => inputRef.current?.focus(), 120);
    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        cerrar();
      }
    };

    window.addEventListener("keydown", manejarTecla);
    return () => {
      clearTimeout(temporizador);
      window.removeEventListener("keydown", manejarTecla);
    };
  }, [abierto, cerrar]);

  if (!habilitado) {
    return null;
  }

  const sugerencias =
    sugerenciasServidor.length > 0
      ? sugerenciasServidor
      : [
          traducciones("sugerencia1"),
          traducciones("sugerencia2"),
          traducciones("sugerencia3"),
        ];

  const saludoInicial = mensajeBienvenidaServidor || traducciones("bienvenida");

  const manejarEnvio = () => {
    const limpio = textoEntrada.trim();
    if (!limpio || enviando) return;
    setTextoEntrada("");
    void enviarMensaje(limpio);
  };

  const manejarTeclaTextarea = (evento: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (evento.key === "Enter" && !evento.shiftKey) {
      evento.preventDefault();
      manejarEnvio();
    }
  };

  return (
    <div className="bracey-color-original fixed bottom-4 right-3 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      <AnimatePresence>
        {abierto && (
          <motion.section
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            aria-label={traducciones("tituloPanel")}
            className="mb-3 w-[calc(100vw-1.5rem)] max-w-[400px] h-[min(600px,calc(100dvh-6.5rem))] rounded-3xl border border-white/15 bg-[#0c0a09]/95 backdrop-blur-2xl shadow-[0_24px_70px_rgba(0,0,0,0.92)] flex flex-col overflow-hidden"
          >
            {/* Cabecera del panel con Bracey */}
            <header className="flex items-center justify-between gap-2 px-4 py-3 border-b border-white/10 bg-white/[0.02] shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[rgb(var(--tema-acento-rgb)/0.12)] border border-[rgb(var(--tema-acento-rgb)/0.3)] p-1">
                  <LogoRobotAnimado size={32} className="h-8 w-auto" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-sm font-bold text-white truncate">
                      Bracey AI
                    </h2>
                    <span className="inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                  </div>
                  <p className="text-[11px] font-mono text-neutral-400 truncate">
                    {traducciones("subtituloHeader")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {mensajes.length > 0 && (
                  <button
                    type="button"
                    onClick={reiniciarConversacion}
                    title={traducciones("nuevaConversacion")}
                    aria-label={traducciones("nuevaConversacion")}
                    className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={cerrar}
                  title={traducciones("cerrar")}
                  aria-label={traducciones("cerrar")}
                  className="p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </header>

            {/* Barra sutil de progreso del relevamiento */}
            {progresoRelevamiento > 0 && (
              <div className="px-4 py-1.5 bg-white/[0.02] border-b border-white/5 shrink-0">
                <div className="flex items-center justify-between text-[10px] font-mono text-neutral-400 mb-1">
                  <span>{traducciones("progresoRelevamiento")}</span>
                  <span className="text-[rgb(var(--tema-acento-claro-rgb))]">
                    {progresoRelevamiento}%
                  </span>
                </div>
                <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[rgb(var(--tema-acento-rgb))] transition-all duration-500"
                    style={{ width: `${progresoRelevamiento}%` }}
                  />
                </div>
              </div>
            )}

            {/* Zona de mensajes */}
            <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
              {/* Mensaje de bienvenida inicial */}
              <div className="rounded-2xl rounded-bl-md border border-white/10 bg-white/[0.04] px-3.5 py-3 text-xs sm:text-[13px] text-neutral-200 leading-relaxed">
                {saludoInicial}
              </div>

              {/* Chips rápidos cuando todavía no comenzó el hilo */}
              {mensajes.length === 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sugerencias.map((sugerencia, indice) => (
                    <button
                      key={`sug-${indice}`}
                      type="button"
                      onClick={() => void enviarMensaje(sugerencia)}
                      className="text-left rounded-xl border border-[rgb(var(--tema-acento-rgb)/0.3)] bg-[rgb(var(--tema-acento-rgb)/0.08)] hover:bg-[rgb(var(--tema-acento-rgb)/0.18)] px-3 py-1.5 text-[11px] font-medium text-[rgb(var(--tema-acento-claro-rgb))] transition-colors"
                    >
                      {sugerencia}
                    </button>
                  ))}
                </div>
              )}

              {/* Historial de conversación */}
              {mensajes.map((mensaje) => (
                <MensajeBurbujaBracey key={mensaje.id} mensaje={mensaje} />
              ))}

              {/* Indicador en vivo de herramienta en ejecución */}
              {estadoHerramienta && (
                <div className="inline-flex items-center gap-2 rounded-full border border-[rgb(var(--tema-acento-rgb)/0.3)] bg-[rgb(var(--tema-acento-rgb)/0.1)] px-3 py-1 text-[11px] font-mono text-[rgb(var(--tema-acento-claro-rgb))]">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>{estadoHerramienta}</span>
                </div>
              )}

              <div ref={finMensajesRef} />
            </div>

            {/* Pie: formulario de entrada y aviso legal breve */}
            <footer className="border-t border-white/10 bg-black/40 p-3 shrink-0">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={textoEntrada}
                  onChange={(e) => setTextoEntrada(e.target.value)}
                  onKeyDown={manejarTeclaTextarea}
                  rows={1}
                  maxLength={1000}
                  placeholder={traducciones("placeholderInput")}
                  disabled={enviando}
                  className="flex-1 resize-none rounded-2xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5 text-xs sm:text-[13px] text-white placeholder:text-neutral-500 focus:outline-none focus:border-[rgb(var(--tema-acento-rgb)/0.6)] max-h-28 disabled:opacity-60"
                />

                {enviando ? (
                  <button
                    type="button"
                    onClick={cancelarEnvio}
                    title={traducciones("detener")}
                    aria-label={traducciones("detener")}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-500/20 border border-red-500/40 text-red-300 hover:bg-red-500/30 transition-colors"
                  >
                    <Square className="w-4 h-4 fill-current" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={manejarEnvio}
                    disabled={!textoEntrada.trim()}
                    title={traducciones("enviar")}
                    aria-label={traducciones("enviar")}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[rgb(var(--tema-acento-rgb))] text-black hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="mt-2 flex items-center justify-between gap-2 text-[10px] text-neutral-500">
                <span className="inline-flex items-center gap-1 truncate">
                  <Sparkles className="w-3 h-3 shrink-0 text-[rgb(var(--tema-acento-claro-rgb))]" />
                  <span className="truncate">{traducciones("avisoPie")}</span>
                </span>
                <a
                  href={urlWhatsAppDirecto}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 shrink-0 font-medium"
                >
                  <MessageCircle className="w-3 h-3" />
                  <span>WhatsApp</span>
                </a>
              </div>
            </footer>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Fila inferior: Micro-callout discreto + Botón flotante lanzador con Bracey en su cian original */}
      <div className="flex items-center gap-2.5">
        {!abierto && !microCalloutDescartado && (
          <div className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-[#0b1018]/90 backdrop-blur-xl pl-3.5 pr-1.5 py-1.5 text-xs text-neutral-200 shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
            <button
              type="button"
              onClick={alternar}
              className="hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-full"
            >
              {traducciones("microCalloutTexto")}
            </button>
            <button
              type="button"
              onClick={() => setMicroCalloutDescartado(true)}
              aria-label={traducciones("cerrarMicroCallout")}
              className="p-1 rounded-full text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <X className="w-3 h-3" aria-hidden="true" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={alternar}
          aria-expanded={abierto}
          aria-label={abierto ? traducciones("cerrar") : traducciones("abrirChat")}
          className="group relative flex items-center gap-2.5 rounded-full border border-cyan-400/40 bg-[#0b1018]/92 backdrop-blur-xl px-3 py-2 sm:pl-3 sm:pr-4 shadow-[0_12px_35px_rgba(0,0,0,0.8),0_0_20px_rgba(56,189,248,0.18)] hover:border-cyan-300/75 hover:scale-[1.02] active:scale-95 motion-reduce:transform-none transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
        >
          <div className="relative flex h-9 w-9 items-center justify-center">
            <LogoRobotAnimado size={36} className="h-9 w-auto" />
            <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
              <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
            </span>
          </div>

          <div className="hidden sm:flex flex-col text-left leading-tight">
            <span className="text-xs font-bold text-white">Bracey AI</span>
            <span className="text-[10px] font-mono text-cyan-300">
              {abierto ? traducciones("minimizar") : traducciones("ctaBoton")}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
}
