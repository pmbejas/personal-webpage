"use client";

import { useEffect, useRef, useState } from "react";
import {
  EFECTO_FONDO_POR_DEFECTO,
  EVENTO_CAMBIO_EFECTO_FONDO,
  INTENSIDAD_PREDETERMINADA,
  obtenerEfectoFondoAlmacenado,
  obtenerIntensidadFondo,
  TipoEfectoFondo,
} from "./tiposEfectoFondo";
import { crearTextura, dibujarAurora, dibujarSeda } from "./fondosAtmosfericos";
import { crearPolvo, dibujarNebulosa, dibujarReticula, Puntero } from "./fondosReactivos";
import {
  crearListaMotasBokeh,
  actualizarYDibujarMotasBokeh,
  dibujarRayosCenitales,
} from "./renderizadoresEfectosFondo";

export interface PropiedadesFondoHumoSutil {
  multiplicadorIntensidad?: number;
}
type Contexto = CanvasRenderingContext2D;
type Fotograma = (tiempo: number) => void;
const RETARDO_INICIAL_MS = 1200;

function crearRayos(contexto: Contexto, difuso: Contexto): Fotograma {
  const { width: ancho, height: alto } = contexto.canvas;
  const motas = crearListaMotasBokeh(ancho, alto);
  const estilos = getComputedStyle(document.documentElement);
  const leer = (nombre: string) => estilos.getPropertyValue(nombre).trim().replace(/\s+/g, ", ");
  const colores = {
    acentoRgb: leer("--tema-acento-rgb") || "14, 165, 233",
    acentoClaroRgb: leer("--tema-acento-claro-rgb") || "56, 189, 248",
  };
  return (tiempo) => {
    difuso.clearRect(0, 0, ancho, alto);
    dibujarRayosCenitales(difuso, ancho, alto, tiempo, colores);
    actualizarYDibujarMotasBokeh(difuso, contexto, motas, ancho, alto, tiempo, colores);
  };
}

function crearEscena(
  tipo: TipoEfectoFondo,
  contexto: Contexto,
  difuso: Contexto | null,
  puntero: Puntero,
): Fotograma {
  const textura = tipo === "humo-bokeh" || tipo === "reflejos-agua" || tipo === "via-lactea";
  // El navegador interpola la textura. Los trazos finos conservan la resolución de la ventana.
  const limite = tipo === "humo-bokeh" ? 288 : 360;
  const escala = textura ? Math.min(1, limite / innerWidth, 300 / innerHeight) : 1;
  const ancho = Math.max(1, Math.round(innerWidth * escala));
  const alto = Math.max(1, Math.round(innerHeight * escala));
  contexto.canvas.width = ancho;
  contexto.canvas.height = alto;
  if (textura) return crearTextura(contexto, tipo);
  if (tipo === "aurora-seda") return (tiempo) => dibujarAurora(contexto, ancho, alto, tiempo);
  if (tipo === "seda-ambar") return (tiempo) => dibujarSeda(contexto, ancho, alto, tiempo);
  if (tipo === "reticula-datos") return (tiempo) => dibujarReticula(contexto, ancho, alto, tiempo, puntero);
  if (tipo === "constelacion-bruma") {
    const polvo = crearPolvo(ancho, alto);
    return (tiempo) => dibujarNebulosa(contexto, ancho, alto, tiempo, puntero, polvo);
  }
  if (difuso) {
    difuso.canvas.width = ancho;
    difuso.canvas.height = alto;
    return crearRayos(contexto, difuso);
  }
  return () => {};
}

function observarPuntero(tipo: TipoEfectoFondo, puntero: Puntero, signal: AbortSignal) {
  if (tipo !== "reticula-datos" && tipo !== "constelacion-bruma") return;
  const actualizar = (evento: PointerEvent) => {
    puntero.x = evento.clientX;
    puntero.y = evento.clientY;
  };
  const retirar = () => {
    puntero.x = puntero.y = -9999;
  };
  window.addEventListener("pointermove", actualizar, { passive: true, signal });
  window.addEventListener("pointerdown", actualizar, { passive: true, signal });
  document.documentElement.addEventListener("pointerleave", retirar, { signal });
  window.addEventListener("blur", retirar, { signal });
}

function animar(tipo: TipoEfectoFondo, contexto: Contexto, difuso: Contexto | null, signal: AbortSignal) {
  const reducido = matchMedia("(prefers-reduced-motion: reduce)");
  const puntero = { x: -9999, y: -9999 };
  let dibujar: Fotograma,
    anterior = 0,
    tiempo = 0,
    solicitud = 0;
  const ejecutar = (ahora: number) => {
    if (ahora - anterior >= 48 || !anterior) {
      tiempo += anterior ? Math.min(0.1, (ahora - anterior) / 1000) : 0;
      anterior = ahora;
      contexto.clearRect(0, 0, contexto.canvas.width, contexto.canvas.height);
      dibujar(tiempo);
    }
    if (!reducido.matches) solicitud = requestAnimationFrame(ejecutar);
  };
  const cancelar = () => cancelAnimationFrame(solicitud);
  const iniciar = () => {
    cancelar();
    if (document.hidden) return;
    anterior = 0;
    dibujar = crearEscena(tipo, contexto, difuso, puntero);
    ejecutar(performance.now());
  };
  observarPuntero(tipo, puntero, signal);
  window.addEventListener("resize", iniciar, { signal });
  if (difuso) window.addEventListener("cambio-tema", iniciar, { signal });
  reducido.addEventListener("change", iniciar, { signal });
  document.addEventListener("visibilitychange", iniciar, { signal });
  signal.addEventListener("abort", cancelar, { once: true });
  iniciar();
}

function usePreferenciasFondo() {
  const [tipo, setTipo] = useState<TipoEfectoFondo>(EFECTO_FONDO_POR_DEFECTO);
  const [intensidad, setIntensidad] = useState(INTENSIDAD_PREDETERMINADA);
  useEffect(() => {
    const sincronizar = () => {
      setTipo(obtenerEfectoFondoAlmacenado());
      setIntensidad(obtenerIntensidadFondo());
    };
    sincronizar();
    window.addEventListener(EVENTO_CAMBIO_EFECTO_FONDO, sincronizar);
    return () => window.removeEventListener(EVENTO_CAMBIO_EFECTO_FONDO, sincronizar);
  }, []);
  return { tipo, intensidad };
}

export function FondoHumoSutil({ multiplicadorIntensidad = 1 }: PropiedadesFondoHumoSutil) {
  const { tipo, intensidad } = usePreferenciasFondo();
  const lienzo = useRef<HTMLCanvasElement>(null);
  const difuso = useRef<HTMLCanvasElement>(null);
  const activo = tipo !== "sin-fondo" && intensidad > 0;
  const iniciado = useRef(false);
  useEffect(() => {
    const contexto = lienzo.current?.getContext("2d");
    if (!activo || !contexto) return;
    const control = new AbortController();
    const inicio = window.setTimeout(
      () => {
        iniciado.current = true;
        animar(tipo, contexto, difuso.current?.getContext("2d") ?? null, control.signal);
      },
      iniciado.current ? 0 : RETARDO_INICIAL_MS,
    );
    return () => {
      clearTimeout(inicio);
      control.abort();
    };
  }, [tipo, activo]);
  if (!activo) return null;
  const rayos = tipo === "rayos-cenitales";
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 lienzo-efecto-ambiental"
      data-atenuar={!rayos}
      style={{ opacity: (intensidad / 100) * multiplicadorIntensidad }}
    >
      {rayos && <canvas ref={difuso} className="absolute inset-0 w-full h-full blur-[14px] opacity-90" />}
      <canvas ref={lienzo} className="absolute inset-0 w-full h-full" />
    </div>
  );
}
