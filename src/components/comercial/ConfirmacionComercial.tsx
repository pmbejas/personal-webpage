import { useTranslations } from "next-intl";
import type { CrearPresupuestoResponse } from "@/types/Catalogo";
import { servicioCatalogo } from "@/services/ServicioCatalogo";
import { moneda } from "./soluciones";

export function ConfirmacionComercial({ datos }: { datos: CrearPresupuestoResponse }) {
  const texto = useTranslations("comercial");
  return (
    <section className="cotizacion-comercial">
      <h1 id="paso-comercial" tabIndex={-1}>{texto("listo")}</h1>
      <p>{datos.codigo} · {texto(datos.emailEnviado ? "enviado" : "pendiente")}</p>
      {datos.totalPresupuestado > 0 ? <>
        <strong className="total">{moneda(datos.totalPresupuestado)} ARS</strong>
        <p>{datos.tiempoEntregaDias} {texto("dias")} · {texto("sena")} {moneda(datos.montoSenaSugerida)}</p>
        <p>{texto("saldo")} {moneda(datos.totalPresupuestado - datos.montoSenaSugerida)}</p>
        {datos.montoDescuento > 0 && <p>{texto("descuento")} {moneda(datos.montoDescuento)}</p>}
      </> : <p>{texto("aMedida")}</p>}
      <p>{texto("vencimiento")} · <time dateTime={datos.fechaVencimiento}>{new Date(datos.fechaVencimiento).toLocaleDateString("es-AR")}</time></p>
      <div className="acciones mt-6">
        <a className="primaria" href={servicioCatalogo.obtenerUrlDescargaPdf(datos.codigo)}>PDF ↓</a>
        <a className="secundaria" href={datos.enlacesWhatsApp.enlaceClienteAPablo}>WhatsApp</a>
        <button className="enlace" onClick={() => window.location.assign(window.location.pathname)}>{texto("nuevo")}</button>
      </div>
    </section>
  );
}
