export type TipoEfectoFondo =
  | "sin-fondo"
  | "humo-bokeh"
  | "aurora-seda"
  | "seda-ambar"
  | "reflejos-agua"
  | "via-lactea"
  | "rayos-cenitales"
  | "reticula-datos"
  | "constelacion-bruma";

export type ClaveTraduccionEfectoFondo =
  | "efectos.sinFondo"
  | "efectos.humoBokeh"
  | "efectos.auroraSeda"
  | "efectos.sedaAmbar"
  | "efectos.reflejosAgua"
  | "efectos.viaLactea"
  | "efectos.rayosCenitales"
  | "efectos.reticulaDatos"
  | "efectos.constelacionBruma";

export interface OpcionEfectoFondo {
  identificador: TipoEfectoFondo;
  claveTraduccion: ClaveTraduccionEfectoFondo;
}

export interface ColoresTemaHumo {
  acentoRgb: string;
  acentoClaroRgb: string;
}

export const CLAVE_ALMACENAMIENTO_EFECTO = "efectoFondo";
export const EVENTO_CAMBIO_EFECTO_FONDO = "cambio-efecto-fondo";
export const EFECTO_FONDO_POR_DEFECTO: TipoEfectoFondo = "humo-bokeh";

export const LISTA_OPCIONES_EFECTO_FONDO: OpcionEfectoFondo[] = [
  { identificador: "sin-fondo", claveTraduccion: "efectos.sinFondo" },
  { identificador: "humo-bokeh", claveTraduccion: "efectos.humoBokeh" },
  { identificador: "aurora-seda", claveTraduccion: "efectos.auroraSeda" },
  { identificador: "seda-ambar", claveTraduccion: "efectos.sedaAmbar" },
  { identificador: "reflejos-agua", claveTraduccion: "efectos.reflejosAgua" },
  { identificador: "via-lactea", claveTraduccion: "efectos.viaLactea" },
  { identificador: "reticula-datos", claveTraduccion: "efectos.reticulaDatos" },
  { identificador: "constelacion-bruma", claveTraduccion: "efectos.constelacionBruma" },
  { identificador: "rayos-cenitales", claveTraduccion: "efectos.rayosCenitales" },
];

export function esEfectoFondoValido(valor: string | null): valor is TipoEfectoFondo {
  if (!valor) return false;
  return LISTA_OPCIONES_EFECTO_FONDO.some((opcion) => opcion.identificador === valor);
}

export const INTENSIDAD_PREDETERMINADA = 65;
const CLAVE_INTENSIDAD = "intensidadFondo";

function leerPreferencia(atributo: string, clave: string) {
  const temporal = document.documentElement.getAttribute(atributo);
  if (temporal !== null) return temporal;
  try {
    return localStorage.getItem(clave);
  } catch {
    // Con almacenamiento bloqueado solo se dispone del estado del documento.
    return null;
  }
}

export function obtenerEfectoFondoAlmacenado(): TipoEfectoFondo {
  const efecto = leerPreferencia("data-efecto", CLAVE_ALMACENAMIENTO_EFECTO);
  return esEfectoFondoValido(efecto) ? efecto : EFECTO_FONDO_POR_DEFECTO;
}

export function obtenerIntensidadFondo(): number {
  const valor = leerPreferencia("data-intensidad-fondo", CLAVE_INTENSIDAD);
  return valor && /^(100|[1-9]?\d)$/.test(valor) ? Number(valor) : INTENSIDAD_PREDETERMINADA;
}

function guardarPreferencia(atributo: string, clave: string, valor: string) {
  document.documentElement.setAttribute(atributo, valor);
  try {
    localStorage.setItem(clave, valor);
  } catch {
    // La preferencia se conserva en el documento aunque el navegador impida persistirla.
  }
  window.dispatchEvent(new Event(EVENTO_CAMBIO_EFECTO_FONDO));
}

export function guardarEfectoFondoSeleccionado(efecto: TipoEfectoFondo) {
  guardarPreferencia("data-efecto", CLAVE_ALMACENAMIENTO_EFECTO, efecto);
}

export function guardarIntensidadFondo(intensidad: number) {
  if (!Number.isInteger(intensidad) || intensidad < 0 || intensidad > 100) return;
  guardarPreferencia("data-intensidad-fondo", CLAVE_INTENSIDAD, String(intensidad));
}
