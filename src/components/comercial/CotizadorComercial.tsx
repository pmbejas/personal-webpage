"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import { CONFIGURACION_CONTACTO } from "@/data/datosContacto";
import { servicioCatalogo } from "@/services/ServicioCatalogo";
import type { CatalogoPublicoResponse, CrearPresupuestoResponse } from "@/types/Catalogo";
import { Ayuda, NECESIDADES, Necesidades } from "./Necesidades";
import { moneda, resolverSolucion } from "./soluciones";
import { useEstimacion } from "./useEstimacion";
import { OpcionesComerciales } from "./OpcionesComerciales";
import { ResumenComercial } from "./ResumenComercial";
import { ConfirmacionComercial } from "./ConfirmacionComercial";

interface Entrada { necesidad?: string; solucion?: string }

function inicio({ necesidad, solucion }: Entrada) {
  const sugerida = NECESIDADES.find(item => item.soluciones.includes(solucion ?? ""));
  const solicitado = NECESIDADES.find(item => item.clave === necesidad);
  const motivo = solicitado?.soluciones.includes(solucion ?? "") ? solicitado : sugerida ?? solicitado;
  return { paso: sugerida ? 3 : motivo ? 2 : 1, motivo, clave: sugerida ? solucion! : "" };
}

function guardarPaso(ruta: ReturnType<typeof inicio>, extras: string[], secciones: number, cupon: string) {
  return { paso: ruta.paso, necesidad: ruta.paso > 1 ? ruta.motivo?.clave : undefined,
    solucion: ruta.paso >= 3 ? ruta.clave : undefined, extras, secciones, cupon };
}

function urlPaso(destino: ReturnType<typeof guardarPaso>) {
  const url = new URL(window.location.pathname, window.location.origin);
  if (destino.necesidad) url.searchParams.set("necesidad", destino.necesidad);
  if (destino.solucion) url.searchParams.set("solucion", destino.solucion);
  return url;
}

function Comparador({ catalogo, claves, elegir }: {
  catalogo: CatalogoPublicoResponse; claves: string[]; elegir: (clave: string) => void;
}) {
  const texto = useTranslations("comercial");
  return <div className="grid gap-3">{claves.map(clave => {
    const opcion = resolverSolucion(catalogo, clave);
    if (!opcion) return <a className="opcion" key={clave} href={CONFIGURACION_CONTACTO.urlWhatsApp}>
      {texto(clave)} · {texto("noDisponible")}</a>;
    return (
      <button key={clave} className="opcion" onClick={() => elegir(clave)}>
        <span><strong>{texto(clave)}</strong><small>{texto(clave + "Detalle")}</small></span>
        <b>{opcion.aMedida ? texto("aMedida") : <>{moneda(opcion.precio)}<small>{opcion.dias} {texto("dias")}</small></>}</b>
      </button>
    );
  })}</div>;
}

function Contacto() {
  const texto = useTranslations("comercial");
  return (
    <div className="grid gap-4">
      <label>{texto("nombre")}<input name="nombre" autoComplete="name" required maxLength={100} pattern=".*\S.*" /></label>
      <label>{texto("correo")}<input name="correo" type="email" autoComplete="email" required maxLength={150} /></label>
      <label>WhatsApp<input name="telefono" type="tel" autoComplete="tel" required pattern="[+]?[0-9]{8,15}" placeholder="+5493811234567" /></label>
      <input name="trampa" hidden tabIndex={-1} autoComplete="off" />
    </div>
  );
}

function useCatalogo() {
  const [catalogo, guardar] = useState<CatalogoPublicoResponse | null>();
  const [intento, cambiar] = useState(0);
  useEffect(() => {
    let vigente = true;
    servicioCatalogo.obtenerCatalogoEnVivo().then(datos => {
      if (vigente) guardar(datos);
    });
    return () => { vigente = false; };
  }, [intento]);
  return { catalogo, recargar: () => { guardar(undefined); cambiar(valor => valor + 1); } };
}

function useSeleccion(entrada: Entrada) {
  const { catalogo, recargar } = useCatalogo();
  const [ruta, cambiarRuta] = useState(() => inicio(entrada));
  const { clave, paso, motivo } = ruta;
  const [extras, seleccionar] = useState<string[]>([]);
  const pagoInicial = useRef(entrada.solucion === "cobros");
  const [secciones, cambiarCantidad] = useState(0);
  const [cupon, aplicar] = useState("");
  const [aviso, informar] = useState("");
  const solucion = catalogo && clave ? resolverSolucion(catalogo, clave === "cobros" ? "tienda" : clave) : null;
  useEffect(() => {
    if (!catalogo || !pagoInicial.current) return;
    pagoInicial.current = false;
    const opcion = resolverSolucion(catalogo, "cobros");
    const pago = opcion?.incluidos.find(item => item.clave === "mercado-pago");
    if (pago) seleccionar([pago.id]);
    else cambiarRuta(inicio({ necesidad: "ventas" }));
  }, [catalogo]);

  const incluyeCobro = solucion?.opcionales.some(item => item.clave === "mercado-pago" && extras.includes(item.id));
  const nombreSolucion = clave === "cobros" || clave === "tienda" ? (incluyeCobro ? "cobros" : "tienda") : clave;

  return { ruta, cambiarRuta, motivo, paso, extras, seleccionar, secciones, cambiarCantidad,
    cupon, aplicar, aviso, informar, catalogo, recargar, solucion, nombreSolucion };
}

type Seleccion = ReturnType<typeof useSeleccion>;

function useNavegacion(seleccion: Seleccion, ocupado: boolean) {
  const { ruta, cambiarRuta, extras, seleccionar, secciones, cambiarCantidad,
    cupon, aplicar, informar, catalogo } = seleccion;
  useEffect(() => {
    function volver(evento: PopStateEvent) {
      const destino = evento.state?.cotizador;
      if (!destino || ocupado || !Array.isArray(destino.extras)) return;
      cambiarRuta({ ...inicio(destino), paso: destino.paso });
      seleccionar(destino.extras);
      cambiarCantidad(destino.secciones);
      aplicar(destino.cupon);
      informar("");
    }
    window.addEventListener("popstate", volver);
    return () => window.removeEventListener("popstate", volver);
  }, [ocupado, cambiarRuta, seleccionar, cambiarCantidad, aplicar, informar]);

  function navegar(destino: typeof ruta, opciones = extras, cantidad = secciones, codigo = cupon) {
    const anterior = guardarPaso({ ...ruta, clave: seleccion.nombreSolucion }, extras, secciones, cupon);
    const siguiente = guardarPaso(destino.paso === 4 ? { ...destino, clave: seleccion.nombreSolucion } : destino, opciones, cantidad, codigo);
    window.history.replaceState({ cotizador: anterior }, "", urlPaso(anterior));
    window.history.pushState({ cotizador: siguiente }, "", urlPaso(siguiente));
    cambiarRuta(destino);
  }

  function elegir(nuevaClave: string) {
    if (!catalogo) return;
    const opcion = resolverSolucion(catalogo, nuevaClave === "cobros" ? "tienda" : nuevaClave);
    if (!opcion) return;
    const validos = opcion.opcionales.filter(item => extras.includes(item.id));
    const pago = opcion.opcionales.find(item => item.clave === "mercado-pago");
    const quitarSecciones = !opcion.servicio.permiteSeccionesExtra && secciones > 0;
    informar(validos.length !== extras.length || quitarSecciones ? "incompatible" : "");
    const ids = validos.map(item => item.id);
    if (nuevaClave === "cobros" && pago && !ids.includes(pago.id)) ids.push(pago.id);
    seleccionar(ids);
    if (quitarSecciones) cambiarCantidad(0);
    if (opcion.aMedida) aplicar("");
    navegar({ ...ruta, paso: 3, clave: nuevaClave }, ids, quitarSecciones ? 0 : secciones, opcion.aMedida ? "" : cupon);
  }

  return { navegar, elegir };
}

function useEmision(datos: Seleccion) {
  const texto = useTranslations("comercial");
  const { paso, solucion, secciones, extras, cupon, informar, nombreSolucion } = datos;
  const [enviando, bloquear] = useState(false);
  const [emitido, finalizar] = useState<CrearPresupuestoResponse>();
  const inicioSesion = useRef(0);
  const solicitud = useRef("");
  const seleccion = solucion && paso >= 3 ? {
    servicioBaseId: solucion.servicio.id, cantidadSeccionesExtra: secciones,
    adicionalesIds: [...solucion.incluidos.map(item => item.id), ...extras],
    codigoPromocion: cupon || null,
  } : null;
  const { estimacion, reintentar } = useEstimacion(seleccion);

  useEffect(() => {
    inicioSesion.current = Date.now();
    solicitud.current = crypto.randomUUID();
  }, []);

  async function emitir(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!seleccion || !estimacion || enviando || paso !== 4) return;
    const tiempoLlenadoMs = Date.now() - inicioSesion.current;
    if (tiempoLlenadoMs < 4000) return informar("minimo");
    const formulario = new FormData(evento.currentTarget);
    const campo = (nombre: string) => String(formulario.get(nombre) ?? "").trim();
    bloquear(true);
    informar("");
    const respuesta = await servicioCatalogo.crearPresupuestoFormal({
      ...seleccion, solicitudId: solicitud.current, revision: estimacion.revision,
      nombreCompleto: campo("nombre"), email: campo("correo"), telefonoWhatsApp: campo("telefono"),
      descripcionNecesidad: texto(nombreSolucion) + " · " + campo("descripcion"),
      tiempoLlenadoMs, trampaSpam: campo("trampa"),
    });
    bloquear(false);
    if (respuesta.exito && respuesta.datos && respuesta.datos.codigo !== "PB-2026-DESC") {
      finalizar(respuesta.datos);
      return;
    }
    document.querySelector<HTMLElement>("#paso-comercial")?.focus();
    informar(respuesta.conflicto ? "cambio" : "fallo");
    reintentar();
  }

  return { emitir, emitido, enviando, estimacion, reintentar };
}

export function CotizadorComercial(entrada: Entrada) {
  const texto = useTranslations("comercial");
  const datos = useSeleccion(entrada);
  const { emitir, emitido, enviando, estimacion, reintentar } = useEmision(datos);
  const { navegar, elegir } = useNavegacion(datos, enviando || !!emitido);
  const { paso, ruta, motivo, aviso, informar, catalogo, recargar, solucion, nombreSolucion,
    extras, seleccionar, secciones, cambiarCantidad, cupon, aplicar } = datos;
  useEffect(() => {
    const cuadro = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>("#paso-comercial")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    });
    return () => cancelAnimationFrame(cuadro);
  }, [paso, emitido]);

  if (emitido) return <ConfirmacionComercial datos={emitido} />;
  const titulo = ["necesidad", "elegir", "opciones", "revision"][paso - 1];
  const pasos = texto("pasos").split(",");
  return (
    <div className="cotizacion-comercial">
      <div className="fila">
        {paso === 1 ? <Link href="/v2">← {texto("volver")}</Link> :
          <button disabled={enviando} onClick={() => { informar(""); navegar({ ...ruta, paso: paso - 1 }); }}>← {texto("volver")}</button>}
        <Ayuda />
      </div>
      <ol>{pasos.map((nombre, indice) => <li key={nombre} aria-current={paso === indice + 1 ? "step" : undefined}>
        {indice + 1} · {nombre}</li>)}</ol>
      <div className="columnas">
        <div className="min-w-0">
          <h1 id="paso-comercial" tabIndex={-1}>{texto(titulo)}</h1>
          {aviso && <p role="alert" className="my-4 text-amber-200">{texto(aviso)}</p>}
          {paso === 1 && <Necesidades elegir={id => navegar({ ...ruta, paso: 2, motivo: NECESIDADES.find(item => item.clave === id) })} />}
          {paso > 1 && !catalogo && (catalogo === undefined ? texto("espera") :
            <button className="secundaria" onClick={recargar}>{texto("reintentar")}</button>)}
          {paso === 2 && motivo && catalogo && <Comparador claves={motivo.soluciones} catalogo={catalogo} elegir={elegir} />}
          {paso >= 3 && catalogo && !solucion && <a href={CONFIGURACION_CONTACTO.urlWhatsApp}>{texto("noDisponible")}</a>}
          {paso >= 3 && solucion && <>
            <h2 className="mb-3">{texto(nombreSolucion)}</h2>
            <p className="mb-5">{texto(nombreSolucion + "Detalle")}</p>
          </>}
          {solucion && paso === 3 && <OpcionesComerciales {...{ solucion, extras, seleccionar, secciones, cambiarCantidad, cupon, aplicar }} />}
          <form id="confirmacion" noValidate={paso !== 4} onSubmit={emitir} hidden={paso < 3 || !solucion}>
            <fieldset disabled={enviando}>
              <div hidden={paso !== 4}><Contacto /></div>
              <label className="block mt-4">{texto("descripcion")}<textarea name="descripcion" maxLength={1000} /></label>
            </fieldset>
          </form>
        </div>
        <ResumenComercial {...{ solucion: paso >= 3 ? solucion : null, estimacion, extras, secciones, reintentar }} />
      </div>
      {paso >= 3 && solucion && <div className="acciones mt-6">
        {paso === 3 ? <button key="continuar" type="button" className="primaria" disabled={!estimacion} onClick={() => {
          informar(""); navegar({ ...ruta, paso: 4 });
        }}>{texto("continuar")} →</button> :
          <button key="emitir" type="submit" className="primaria" form="confirmacion" disabled={!estimacion || enviando}>{texto("emitir")}</button>}
        <a href={CONFIGURACION_CONTACTO.urlWhatsApp}>WhatsApp</a>
      </div>}
    </div>
  );
}
