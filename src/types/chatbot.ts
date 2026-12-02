export interface EstadoChatbotResponse {
  habilitado: boolean;
  idioma: string;
  mensajeBienvenida: string;
  sugerenciasIniciales: string[];
  urlWhatsAppDirecto: string;
}

export interface EnviarMensajeChatbotRequest {
  sesionId: string;
  mensaje: string;
  idioma: string;
  rutaActual?: string;
}

export interface AccionUiChatbot {
  tipo: "presupuesto_generado" | "abrir_whatsapp" | "ir_cotizador" | string;
  titulo: string;
  codigoPresupuesto?: string | null;
  esAConvenir?: boolean | null;
  totalPresupuestado?: number | null;
  moneda?: string | null;
  urlPdf?: string | null;
  urlValidacion?: string | null;
  urlWhatsApp?: string | null;
}

export interface EventoEstadoSse {
  fase: string;
  detalle: string;
}

export interface EventoTokenSse {
  texto: string;
}

export interface EventoRelevamientoSse {
  progresoPorcentaje: number;
  clasificacionPreliminar: string;
}

export interface EventoFinSse {
  mensajeId: string;
  tokensEntrada: number;
  tokensSalida: number;
  latenciaMs: number;
}

export interface EventoErrorSse {
  mensaje: string;
}

export interface MensajeChatLocal {
  id: string;
  rol: "user" | "model";
  contenido: string;
  accionesUi?: AccionUiChatbot[];
  esError?: boolean;
  enTransmision?: boolean;
  creadoEn: string;
}
