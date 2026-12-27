import { useLocale, useTranslations } from "next-intl";
import { localizarTextoCatalogo } from "@/utils/utilidadesCotizador";
import { moneda, Solucion } from "./soluciones";

interface Propiedades {
  solucion: Solucion;
  extras: string[];
  seleccionar: (extras: string[]) => void;
  secciones: number;
  cambiarCantidad: (cantidad: number) => void;
  cupon: string;
  aplicar: (codigo: string) => void;
}

export function OpcionesComerciales({ solucion, extras, seleccionar, secciones, cambiarCantidad, cupon, aplicar }: Propiedades) {
  const texto = useTranslations("comercial");
  const idioma = useLocale();
  if (solucion.aMedida) return <p>{texto("aMedida")}</p>;
  return (
    <div className="grid gap-3">
      {solucion.opcionales.map(item => {
        const nombre = localizarTextoCatalogo(idioma, item.clave, item.nombre, item.descripcionComercial);
        const activo = extras.includes(item.id);
        return (
          <label key={item.id} className="opcion">
            <input type="checkbox" checked={activo} onChange={() => seleccionar(
              activo ? extras.filter(id => id !== item.id) : [...extras, item.id]
            )} />
            <span><strong>{nombre.nombre}</strong><small>{nombre.descripcion}</small></span>
            <b>+{moneda(item.precio)}</b>
          </label>
        );
      })}
      {solucion.servicio.permiteSeccionesExtra && <label>{texto("extra")} · +{moneda(solucion.servicio.precioSeccionExtra)}
        <input type="number" min={0} max={100} value={secciones}
          onChange={evento => cambiarCantidad(Math.min(100, Math.max(0, Math.floor(Number(evento.target.value)))))} />
      </label>}
      <form className="acciones" onSubmit={evento => {
        evento.preventDefault();
        aplicar(String(new FormData(evento.currentTarget).get("cupon")).trim());
      }}>
        <label>{texto("cupon")}<input name="cupon" maxLength={60} defaultValue={cupon} /></label>
        <button className="secundaria">{texto("aplicar")}</button>
        {cupon && <button type="button" className="enlace" onClick={evento => {
          const campo = evento.currentTarget.form?.querySelector("input");
          if (campo) campo.value = "";
          aplicar("");
        }}>{texto("quitar")} {cupon}</button>}
      </form>
      <small>{texto("costos")}</small>
    </div>
  );
}
