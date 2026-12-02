import { obtenerUrlBaseApi } from "@/services/ServicioCatalogo";
import type {
  AccionUiChatbot,
  EnviarMensajeChatbotRequest,
  EstadoChatbotResponse,
  EventoErrorSse,
  EventoEstadoSse,
  EventoFinSse,
  EventoRelevamientoSse,
  EventoTokenSse,
} from "@/types/chatbot";

interface RespuestaApiGenerica<T> {
  exito: boolean;
  datos: T;
  mensaje?: string;
}

export interface CallbacksStreamChatbot {
  alRecibirEstado?: (evento: EventoEstadoSse) => void;
  alRecibirToken?: (evento: EventoTokenSse) => void;
  alRecibirRelevamiento?: (evento: EventoRelevamientoSse) => void;
  alRecibirAccion?: (accion: AccionUiChatbot) => void;
  alFinalizar?: (evento: EventoFinSse) => void;
  alRecibirError?: (evento: EventoErrorSse) => void;
}

const TIMEOUT_ESTADO_MS = 10000;

/**
 * Construye una URL absoluta apuntando al Backend API para descargar PDFs on-demand.
 */
export function construirUrlAbsolutaBackend(rutaRelativa: string): string {
  if (!rutaRelativa) return "";
  if (rutaRelativa.startsWith("http://") || rutaRelativa.startsWith("https://")) {
    return rutaRelativa;
  }

  const base = obtenerUrlBaseApi();
  const rutaNormalizada = rutaRelativa.startsWith("/") ? rutaRelativa : `/${rutaRelativa}`;
  return `${base}${rutaNormalizada}`;
}

/**
 * Consulta la disponibilidad de Bracey AI, saludo inicial y sugerencias según idioma.
 */
export async function obtenerEstadoChatbot(
  idioma: string,
  signal?: AbortSignal
): Promise<EstadoChatbotResponse | null> {
  const idiomaParam = idioma.startsWith("en") ? "en" : "es";
  const url = `${obtenerUrlBaseApi()}/api/public/chatbot/estado?idioma=${encodeURIComponent(idiomaParam)}`;

  const controladorTimeout = new AbortController();
  const temporizador = setTimeout(() => controladorTimeout.abort(), TIMEOUT_ESTADO_MS);

  const manejarAbortExterno = () => controladorTimeout.abort();
  signal?.addEventListener("abort", manejarAbortExterno);

  try {
    const respuesta = await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controladorTimeout.signal,
      cache: "no-store",
    });

    if (!respuesta.ok) {
      return null;
    }

    const cuerpo = (await respuesta.json()) as RespuestaApiGenerica<EstadoChatbotResponse>;
    return cuerpo?.exito && cuerpo.datos ? cuerpo.datos : null;
  } catch {
    return null;
  } finally {
    clearTimeout(temporizador);
    signal?.removeEventListener("abort", manejarAbortExterno);
  }
}

/**
 * Envía un mensaje a Bracey AI y procesa incrementalmente el stream Server-Sent Events (SSE).
 */
export async function enviarMensajeChatbotStream(
  request: EnviarMensajeChatbotRequest,
  callbacks: CallbacksStreamChatbot,
  signal?: AbortSignal
): Promise<void> {
  const url = `${obtenerUrlBaseApi()}/api/public/chatbot/mensaje`;

  const respuesta = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "text/event-stream",
    },
    body: JSON.stringify(request),
    signal,
  });

  if (!respuesta.ok) {
    let mensajeError =
      respuesta.status === 429
        ? "Enviaste demasiados mensajes seguidos. Esperá un momento o escribime directo por WhatsApp."
        : "No pudimos conectar con Bracey en este momento. Intentá nuevamente o escribime por WhatsApp.";

    try {
      const cuerpoError = (await respuesta.json()) as { mensaje?: string };
      if (cuerpoError?.mensaje) {
        mensajeError = cuerpoError.mensaje;
      }
    } catch {
      // Conservar mensaje por defecto si la respuesta no es JSON
    }

    callbacks.alRecibirError?.({ mensaje: mensajeError });
    return;
  }

  if (!respuesta.body) {
    callbacks.alRecibirError?.({
      mensaje: "El navegador no soportó la recepción en streaming.",
    });
    return;
  }

  const lector = respuesta.body.getReader();
  const decodificador = new TextDecoder("utf-8");
  let acumulador = "";

  try {
    while (true) {
      const { value, done } = await lector.read();
      if (done) {
        break;
      }

      acumulador += decodificador.decode(value, { stream: true });
      const bloques = acumulador.split(/\r?\n\r?\n/);
      acumulador = bloques.pop() ?? "";

      for (const bloque of bloques) {
        procesarBloqueSse(bloque, callbacks);
      }
    }

    const remanente = decodificador.decode();
    if (remanente) {
      acumulador += remanente;
    }

    if (acumulador.trim().length > 0) {
      procesarBloqueSse(acumulador, callbacks);
    }
  } finally {
    lector.releaseLock();
  }
}

function procesarBloqueSse(bloque: string, callbacks: CallbacksStreamChatbot): void {
  const lineas = bloque.split(/\r?\n/);
  let nombreEvento = "message";
  const lineasDatos: string[] = [];

  for (const linea of lineas) {
    if (linea.startsWith("event:")) {
      nombreEvento = linea.slice("event:".length).trim();
    } else if (linea.startsWith("data:")) {
      lineasDatos.push(linea.slice("data:".length).trim());
    }
  }

  if (lineasDatos.length === 0) {
    return;
  }

  const textoDatos = lineasDatos.join("\n");
  try {
    const datos = JSON.parse(textoDatos);
    despacharEventoSse(nombreEvento, datos, callbacks);
  } catch {
    // Ignorar fragmentos malformados sin interrumpir el stream
  }
}

function despacharEventoSse(
  nombreEvento: string,
  datos: unknown,
  callbacks: CallbacksStreamChatbot
): void {
  switch (nombreEvento) {
    case "estado":
      callbacks.alRecibirEstado?.(datos as EventoEstadoSse);
      break;
    case "token":
      callbacks.alRecibirToken?.(datos as EventoTokenSse);
      break;
    case "relevamiento":
      callbacks.alRecibirRelevamiento?.(datos as EventoRelevamientoSse);
      break;
    case "accion":
      callbacks.alRecibirAccion?.(datos as AccionUiChatbot);
      break;
    case "fin":
      callbacks.alFinalizar?.(datos as EventoFinSse);
      break;
    case "error":
      callbacks.alRecibirError?.(datos as EventoErrorSse);
      break;
    default:
      break;
  }
}
