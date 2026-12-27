import { servicioCatalogo } from "@/services/ServicioCatalogo";
import type { CatalogoPublicoResponse } from "@/types/Catalogo";

const MODULOS: Record<string, string[]> = {
  landing: [], institucional: [], novedades: ["blog-autoadministrable"],
  catalogo: ["catalogo-modo-vidriera"], tienda: ["venta-online"],
  cobros: ["venta-online", "mercado-pago"], turnos: ["sistema-citas"],
};

export function resolverSolucion(catalogo: CatalogoPublicoResponse, clave: string) {
  if (!Object.hasOwn(MODULOS, clave) && !["sistema", "automatizacion", "mejora"].includes(clave)) return null;
  const aMedida = !Object.hasOwn(MODULOS, clave);
  const base = clave === "landing" ? "landing-page" : "sitio-web-institucional";
  const servicio = catalogo.servicios.find(item => item.clave === (aMedida ? "sistema-web-saas" : base));
  if (!servicio) return null;

  if (aMedida !== (servicio.precioBase === 0)) return null;
  const claves = MODULOS[clave] ?? [];
  const compatibles = catalogo.gruposAdicionales.flatMap(grupo => grupo.adicionales)
    .filter(item => servicio.adicionalesCompatiblesIds.includes(item.id));
  const incluidos = compatibles.filter(item => claves.includes(item.clave));
  if (incluidos.length !== claves.length) return null;

  const opcionales = compatibles.filter(item => {
    if (["catalogo-modo-vidriera", "venta-online"].includes(item.clave)) return false;
    if (item.clave === "mercado-pago") return claves.includes("venta-online");
    if (item.clave === "whatsapp-automatizado" && clave === "catalogo") return false;
    return !claves.includes(item.clave);
  });
  const bruto = incluidos.reduce((total, item) => total + item.precio, servicio.precioBase);
  const dias = incluidos.reduce((total, item) => total + item.diasEntregaExtra, servicio.diasEntregaBase);
  const promocion = servicioCatalogo.resolverPromocionParaServicio(servicio.id, catalogo.promocionesActivas);
  const precio = servicioCatalogo.calcularPrecioConPromocion(bruto, promocion).precioFinal;
  return { servicio, incluidos, opcionales, precio, dias, aMedida };
}

export type Solucion = NonNullable<ReturnType<typeof resolverSolucion>>;

export function moneda(valor: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", minimumFractionDigits: 0 }).format(valor);
}
