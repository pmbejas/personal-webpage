"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/routing";
import {
  enviarMensajeChatbotStream,
  obtenerEstadoChatbot,
} from "@/services/ServicioChatbot";
import { CONFIGURACION_CONTACTO } from "@/data/datosContacto";
import type { AccionUiChatbot, MensajeChatLocal } from "@/types/chatbot";

const CLAVE_SESION_STORAGE = "bracey_chatbot_sesion_id";
const PREFIJO_HISTORIAL_STORAGE = "bracey_chatbot_mensajes_";

function generarIdentificadorSesion(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return `bracey-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function obtenerOCrearSesionId(): string {
  try {
    const existente = sessionStorage.getItem(CLAVE_SESION_STORAGE);
    if (existente && existente.length >= 8) {
      return existente;
    }

    const nuevo = generarIdentificadorSesion();
    sessionStorage.setItem(CLAVE_SESION_STORAGE, nuevo);
    return nuevo;
  } catch {
    return generarIdentificadorSesion();
  }
}

/**
 * Custom hook que gestiona la sesión, persistencia temporal, streaming SSE,
 * cancelación y progreso del relevamiento de Bracey AI en WebSite.
 */
export function useChatbotBracey() {
  const idiomaLocale = useLocale();
  const idiomaApi = idiomaLocale.startsWith("en") ? "en" : "es";
  const pathname = usePathname();

  const [abierto, setAbierto] = useState<boolean>(false);
  const [habilitado, setHabilitado] = useState<boolean>(true);
  const [estadoVerificado, setEstadoVerificado] = useState<boolean>(false);
  const [enviando, setEnviando] = useState<boolean>(false);
  const [estadoHerramienta, setEstadoHerramienta] = useState<string | null>(null);
  const [progresoRelevamiento, setProgresoRelevamiento] = useState<number>(0);
  const [clasificacionPreliminar, setClasificacionPreliminar] = useState<string | null>(null);
  const [mensajes, setMensajes] = useState<MensajeChatLocal[]>([]);
  const [mensajeBienvenidaServidor, setMensajeBienvenidaServidor] = useState<string | null>(null);
  const [sugerenciasServidor, setSugerenciasServidor] = useState<string[]>([]);
  const [urlWhatsAppDirecto, setUrlWhatsAppDirecto] = useState<string>(
    CONFIGURACION_CONTACTO.urlWhatsApp
  );

  const sesionIdRef = useRef<string>("");
  const controladorEnvioRef = useRef<AbortController | null>(null);

  // Hidratar sesión e historial guardado en sessionStorage al montar o cambiar idioma
  useEffect(() => {
    sesionIdRef.current = obtenerOCrearSesionId();
    try {
      const guardado = sessionStorage.getItem(`${PREFIJO_HISTORIAL_STORAGE}${idiomaApi}`);
      if (guardado) {
        const parseado = JSON.parse(guardado) as MensajeChatLocal[];
        if (Array.isArray(parseado)) {
          setMensajes(parseado.map((m) => ({ ...m, enTransmision: false })));
          return;
        }
      }
      setMensajes([]);
    } catch {
      setMensajes([]);
    }
  }, [idiomaApi]);

  // Persistir historial de mensajes en sessionStorage (sin mensajes vacíos en curso)
  useEffect(() => {
    try {
      const persistibles = mensajes.filter((m) => !m.enTransmision && m.contenido.trim().length > 0);
      sessionStorage.setItem(
        `${PREFIJO_HISTORIAL_STORAGE}${idiomaApi}`,
        JSON.stringify(persistibles.slice(-30))
      );
    } catch {
      // Ignorar cuota excedida o modo incógnito estricto
    }
  }, [mensajes, idiomaApi]);

  // Consultar estado inicial en el backend (habilitado / bienvenida / chips)
  useEffect(() => {
    const controlador = new AbortController();

    obtenerEstadoChatbot(idiomaApi, controlador.signal).then((estado) => {
      if (controlador.signal.aborted) return;
      if (estado) {
        setHabilitado(estado.habilitado);
        setMensajeBienvenidaServidor(estado.mensajeBienvenida);
        setSugerenciasServidor(estado.sugerenciasIniciales);
        if (estado.urlWhatsAppDirecto) {
          setUrlWhatsAppDirecto(estado.urlWhatsAppDirecto);
        }
      }
      setEstadoVerificado(true);
    });

    return () => controlador.abort();
  }, [idiomaApi]);

  // Cancelar cualquier stream activo al desmontar
  useEffect(() => {
    return () => {
      controladorEnvioRef.current?.abort();
    };
  }, []);

  const abrir = useCallback(() => setAbierto(true), []);
  const cerrar = useCallback(() => setAbierto(false), []);
  const alternar = useCallback(() => setAbierto((prev) => !prev), []);

  const cancelarEnvio = useCallback(() => {
    controladorEnvioRef.current?.abort();
    controladorEnvioRef.current = null;
    setEnviando(false);
    setEstadoHerramienta(null);
    setMensajes((prev) =>
      prev.map((m) => (m.enTransmision ? { ...m, enTransmision: false } : m))
    );
  }, []);

  const reiniciarConversacion = useCallback(() => {
    cancelarEnvio();
    const nuevaSesion = generarIdentificadorSesion();
    sesionIdRef.current = nuevaSesion;
    try {
      sessionStorage.setItem(CLAVE_SESION_STORAGE, nuevaSesion);
      sessionStorage.removeItem(`${PREFIJO_HISTORIAL_STORAGE}${idiomaApi}`);
    } catch {
      // Ignorar restricciones de almacenamiento
    }
    setMensajes([]);
    setProgresoRelevamiento(0);
    setClasificacionPreliminar(null);
    setEstadoHerramienta(null);
  }, [cancelarEnvio, idiomaApi]);

  const enviarMensaje = useCallback(
    async (textoCrudo: string) => {
      const texto = textoCrudo.trim();
      if (!texto || enviando) return;

      const sesionId = sesionIdRef.current || obtenerOCrearSesionId();
      sesionIdRef.current = sesionId;

      const idUsuario = `usr-${Date.now()}`;
      const idModelo = `bot-${Date.now() + 1}`;
      const ahoraIso = new Date().toISOString();

      setMensajes((prev) => [
        ...prev,
        { id: idUsuario, rol: "user", contenido: texto, creadoEn: ahoraIso },
        {
          id: idModelo,
          rol: "model",
          contenido: "",
          accionesUi: [],
          enTransmision: true,
          creadoEn: ahoraIso,
        },
      ]);

      setEnviando(true);
      setEstadoHerramienta(null);

      const controlador = new AbortController();
      controladorEnvioRef.current = controlador;

      const accionesRecibidas: AccionUiChatbot[] = [];

      try {
        await enviarMensajeChatbotStream(
          {
            sesionId,
            mensaje: texto,
            idioma: idiomaApi,
            rutaActual: pathname,
          },
          {
            alRecibirEstado: (evento) => {
              setEstadoHerramienta(evento.detalle);
            },
            alRecibirToken: (evento) => {
              setEstadoHerramienta(null);
              setMensajes((prev) =>
                prev.map((m) =>
                  m.id === idModelo
                    ? { ...m, contenido: `${m.contenido}${evento.texto}` }
                    : m
                )
              );
            },
            alRecibirRelevamiento: (evento) => {
              setProgresoRelevamiento(evento.progresoPorcentaje);
              if (evento.clasificacionPreliminar && evento.clasificacionPreliminar !== "pendiente") {
                setClasificacionPreliminar(evento.clasificacionPreliminar);
              }
            },
            alRecibirAccion: (accion) => {
              accionesRecibidas.push(accion);
              setMensajes((prev) =>
                prev.map((m) =>
                  m.id === idModelo
                    ? { ...m, accionesUi: [...accionesRecibidas] }
                    : m
                )
              );
            },
            alRecibirError: (evento) => {
              setEstadoHerramienta(null);
              setMensajes((prev) =>
                prev.map((m) =>
                  m.id === idModelo
                    ? {
                        ...m,
                        contenido: m.contenido
                          ? `${m.contenido}\n\n${evento.mensaje}`
                          : evento.mensaje,
                        esError: true,
                        enTransmision: false,
                      }
                    : m
                )
              );
            },
            alFinalizar: () => {
              setEstadoHerramienta(null);
              setMensajes((prev) =>
                prev.map((m) =>
                  m.id === idModelo ? { ...m, enTransmision: false } : m
                )
              );
            },
          },
          controlador.signal
        );
      } catch (error) {
        if ((error as Error)?.name !== "AbortError") {
          const mensajeFallo =
            idiomaApi === "en"
              ? "Connection issue while reaching Bracey. Please try again or reach Pablo directly on WhatsApp."
              : "Hubo un problema de conexión con Bracey. Podés reintentar o escribirle directo a Pablo por WhatsApp.";

          setMensajes((prev) =>
            prev.map((m) =>
              m.id === idModelo
                ? {
                    ...m,
                    contenido: m.contenido || mensajeFallo,
                    esError: true,
                    enTransmision: false,
                    accionesUi: [
                      ...accionesRecibidas,
                      {
                        tipo: "abrir_whatsapp",
                        titulo:
                          idiomaApi === "en"
                            ? "Message Pablo on WhatsApp"
                            : "Escribirle a Pablo por WhatsApp",
                        urlWhatsApp: urlWhatsAppDirecto,
                      },
                    ],
                  }
                : m
            )
          );
        }
      } finally {
        controladorEnvioRef.current = null;
        setEnviando(false);
        setEstadoHerramienta(null);
        setMensajes((prev) =>
          prev.map((m) =>
            m.id === idModelo ? { ...m, enTransmision: false } : m
          )
        );
      }
    },
    [enviando, idiomaApi, pathname, urlWhatsAppDirecto]
  );

  return {
    abierto,
    habilitado,
    estadoVerificado,
    enviando,
    estadoHerramienta,
    progresoRelevamiento,
    clasificacionPreliminar,
    mensajes,
    mensajeBienvenidaServidor,
    sugerenciasServidor,
    urlWhatsAppDirecto,
    abrir,
    cerrar,
    alternar,
    enviarMensaje,
    cancelarEnvio,
    reiniciarConversacion,
  };
}
