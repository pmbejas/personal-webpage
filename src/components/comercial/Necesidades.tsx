"use client";

import { useTranslations } from "next-intl";
import { ArrowUpRight, Bot, CalendarDays, Gauge, Globe, PanelsTopLeft, ShoppingBag } from "lucide-react";
import { Link } from "@/i18n/routing";
import { CONFIGURACION_CONTACTO } from "@/data/datosContacto";

export const NECESIDADES = [
  { clave: "presencia", icono: Globe, soluciones: ["landing", "institucional", "novedades"] },
  { clave: "ventas", icono: ShoppingBag, soluciones: ["catalogo", "tienda", "cobros"] },
  { clave: "agenda", icono: CalendarDays, soluciones: ["turnos", "sistema"] },
  { clave: "gestion", icono: PanelsTopLeft, soluciones: ["sistema"] },
  { clave: "automatizar", icono: Bot, soluciones: ["automatizacion"] },
  { clave: "mejorar", icono: Gauge, soluciones: ["mejora"] },
];

export function Ayuda() {
  const texto = useTranslations("comercial");
  return (
    <a className="enlace" href={CONFIGURACION_CONTACTO.urlWhatsApp} onClick={evento => {
      const abrir = new Event("abrir-bracey", { cancelable: true });
      if (!window.dispatchEvent(abrir)) evento.preventDefault();
    }}><Bot size={19} /> {texto("ayuda")}</a>
  );
}

export function Necesidades({ elegir }: { elegir?: (clave: string) => void }) {
  const texto = useTranslations("comercial");
  return (
    <div className="necesidades">
      {NECESIDADES.map(({ clave, icono: Icono }) => {
        const contenido = <>
          <span className="simbolo"><Icono /></span><ArrowUpRight className="flecha" size={19} />
          <strong>{texto(clave)}</strong><span>{texto(clave + "Detalle")}</span>
        </>;
        return elegir
          ? <button key={clave} className="tarjeta" onClick={() => elegir(clave)}>{contenido}</button>
          : <Link key={clave} className="tarjeta" href={"/v2/cotizador?necesidad=" + clave}>{contenido}</Link>;
      })}
    </div>
  );
}
