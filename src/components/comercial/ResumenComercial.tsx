import { useLocale, useTranslations } from "next-intl";
import { CuboCodigo } from "@/components/animacion/CuboCodigo";
import type { EstimacionResponse } from "@/types/Catalogo";
import { localizarTextoCatalogo } from "@/utils/utilidadesCotizador";
import { moneda, Solucion } from "./soluciones";

interface Propiedades {
  solucion?: Solucion | null;
  estimacion?: EstimacionResponse | null;
  extras: string[];
  secciones: number;
  reintentar: () => void;
}

export function ResumenComercial({ solucion, estimacion, extras, secciones, reintentar }: Propiedades) {
  const texto = useTranslations("comercial");
  const idioma = useLocale();
  if (!solucion) return (
    <aside className="resumen-comercial orientacion">
      <CuboCodigo /><h2>{texto("resumen")}</h2><p>{texto("orientacion")}</p>
    </aside>
  );
  const items = [...solucion.incluidos, ...solucion.opcionales.filter(item => extras.includes(item.id))];
  return (
    <aside className="resumen-comercial" aria-live="polite">
      <h2>{texto("resumen")}</h2>
      {estimacion === null && <><p role="alert">{texto("error")}</p>
        <button className="secundaria" onClick={reintentar}>{texto("reintentar")}</button></>}
      {estimacion === undefined && <p>{texto("espera")}</p>}
      {estimacion && (solucion.aMedida ? <p>{texto("aMedida")}</p> : <>
        <strong className="total">{moneda(estimacion.total)} ARS</strong>
        <p>{estimacion.dias} {texto("dias")}</p>
        <details open>
          <summary>{texto("incluidas")} · {solucion.servicio.seccionesIncluidas}</summary>
          {secciones > 0 && <p>{texto("extra")} × {secciones}</p>}
          {items.map(item => <p key={item.id}>+ {localizarTextoCatalogo(idioma, item.clave, item.nombre, null).nombre}</p>)}
        </details>
        {estimacion.descuento > 0 && <p>{estimacion.promocion} −{moneda(estimacion.descuento)}</p>}
        <p>{texto("sena")} · {moneda(estimacion.sena)}</p>
        <p>{texto("saldo")} · {moneda(estimacion.total - estimacion.sena)}</p>
        <p>{texto("vigencia")} · {estimacion.validez}</p>
      </>)}
    </aside>
  );
}
