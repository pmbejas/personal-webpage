"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Mail,
  MessageCircle,
  MessageSquare,
  Phone,
  RefreshCw,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { CONFIGURACION_CONTACTO } from "@/data/datosContacto";
import {
  AdicionalResponse,
  CatalogoPublicoResponse,
  CrearPresupuestoResponse,
  ServicioBaseResponse,
  ValidarCuponResponse,
} from "@/types/Catalogo";
import { servicioCatalogo } from "@/services/ServicioCatalogo";
import { VERSION_SITIO } from "@/data/datosVersion";
import { FondoHumoSutil } from "@/components/animacion/FondoHumoSutil";
import { MenuFlotanteDerecho } from "@/components/diseno-v2/MenuFlotanteDerecho";
import { TarjetaServicioCotizador } from "./TarjetaServicioCotizador";
import { ModalDetalleServicioBase } from "./ModalDetalleServicioBase";
import { SelectorAdicionalesPorGrupo } from "./SelectorAdicionalesPorGrupo";
import { ResumenCotizacionLateral } from "./ResumenCotizacionLateral";
import { EsqueletoCotizador } from "./EsqueletoCotizador";

const TIEMPO_LIMITE_SINCRONIZACION_CLIENTE_MS = 55000;
const INTERVALO_REVALIDACION_PESTANA_MS = 30000;

interface PropiedadesExperienciaCotizador {
  catalogoInicial: CatalogoPublicoResponse | null;
}

type PasoCotizador = 1 | 2 | 3;

/**
 * Contenedor interactivo principal del Cotizador Online (/cotizador) con flujo guiado por pasos (Wizard):
 * - Sincroniza las tarifas oficiales en vivo desde el Backend sin recurrir nunca a precios estáticos viejos.
 * - Un solo paso abierto por vez: Paso 1 (Tipo de producto) -> Paso 2 (Secciones y Adicionales) -> Paso 3 (Descripción + Datos + Finalizar).
 * - Al hacer clic en 'Finalizar', persiste el presupuesto en el Backend y habilita los botones de PDF y WhatsApp en el Resumen izquierdo.
 */
export function ExperienciaCotizador({
  catalogoInicial,
}: PropiedadesExperienciaCotizador) {
  const traducciones = useTranslations("cotizador");
  const traduccionesPie = useTranslations("piePagina");
  const router = useRouter();

  // Estado del catálogo oficial siempre sincronizado con el servidor
  const [catalogoActual, setCatalogoActual] =
    useState<CatalogoPublicoResponse | null>(catalogoInicial);
  const [cargandoCatalogo, setCargandoCatalogo] = useState<boolean>(
    catalogoInicial === null
  );
  const [errorCargaCatalogo, setErrorCargaCatalogo] = useState<boolean>(false);
  const ultimaSincronizacionRef = useRef<number>(
    catalogoInicial ? Date.now() : 0
  );
  const sincronizandoRef = useRef<boolean>(false);
  const inicioSesionCotizadorRef = useRef<number>(Date.now());

  const serviciosOrdenados = useMemo(
    () =>
      catalogoActual
        ? [...catalogoActual.servicios].sort(
            (a, b) => a.ordenVisualizacion - b.ordenVisualizacion
          )
        : [],
    [catalogoActual]
  );

  const gruposOrdenados = useMemo(
    () =>
      catalogoActual
        ? [...catalogoActual.gruposAdicionales].sort(
            (a, b) => a.ordenVisualizacion - b.ordenVisualizacion
          )
        : [],
    [catalogoActual]
  );

  const servicioInicialId = serviciosOrdenados[0]?.id ?? "";

  // Estado de configuración del presupuesto
  const [pasoActual, setPasoActual] = useState<PasoCotizador>(1);
  const [servicioBaseId, setServicioBaseId] = useState<string>(servicioInicialId);
  const [cantidadSeccionesExtra, setCantidadSeccionesExtra] = useState<number>(0);
  const [adicionalesSeleccionadosIds, setAdicionalesSeleccionadosIds] = useState<
    string[]
  >([]);

  // Estado del formulario del último paso (Descripción + Contacto)
  const [descripcionProyecto, setDescripcionProyecto] = useState<string>("");
  const [nombreCliente, setNombreCliente] = useState<string>("");
  const [emailCliente, setEmailCliente] = useState<string>("");
  const [whatsappCliente, setWhatsappCliente] = useState<string>("");
  const [trampaSpam, setTrampaSpam] = useState<string>("");
  const [mensajeErrorFormulario, setMensajeErrorFormulario] = useState<
    string | null
  >(null);
  const [falloEnvioServidor, setFalloEnvioServidor] = useState<boolean>(false);

  // Estado de finalización y sincronización con el Backend
  const [enviandoPresupuesto, setEnviandoPresupuesto] = useState<boolean>(false);
  const [cotizacionFinalizada, setCotizacionFinalizada] =
    useState<boolean>(false);
  const [presupuestoCreado, setPresupuestoCreado] =
    useState<CrearPresupuestoResponse | null>(null);
  const [cuponAplicado, setCuponAplicado] =
    useState<ValidarCuponResponse | null>(null);

  // Control de cambios al salir
  const [huboCambioManual, setHuboCambioManual] = useState<boolean>(false);
  const [modalConfirmarSalidaAbierto, setModalConfirmarSalidaAbierto] =
    useState<boolean>(false);
  const [servicioDetalleModal, setServicioDetalleModal] =
    useState<ServicioBaseResponse | null>(null);

  /**
   * Consulta en vivo el tarifario oficial desde la API del Backend con reintento automático
   * ante cold starts de Render Free. Nunca reemplaza las tarifas reales por datos estáticos viejos.
   */
  const sincronizarCatalogoEnVivo = useCallback(
    async (esCargaBloqueante: boolean) => {
      if (sincronizandoRef.current) {
        return;
      }

      sincronizandoRef.current = true;
      if (esCargaBloqueante) {
        setCargandoCatalogo(true);
        setErrorCargaCatalogo(false);
      }

      let catalogoFresco = await servicioCatalogo.obtenerCatalogoEnVivo({
        tiempoLimiteMs: TIEMPO_LIMITE_SINCRONIZACION_CLIENTE_MS,
        evitarCacheUrl: true,
      });

      if (!catalogoFresco && esCargaBloqueante) {
        await new Promise((resolver) => setTimeout(resolver, 2500));
        catalogoFresco = await servicioCatalogo.obtenerCatalogoEnVivo({
          tiempoLimiteMs: TIEMPO_LIMITE_SINCRONIZACION_CLIENTE_MS,
          evitarCacheUrl: true,
        });
      }

      sincronizandoRef.current = false;

      if (catalogoFresco) {
        setCatalogoActual(catalogoFresco);
        ultimaSincronizacionRef.current = Date.now();
        setErrorCargaCatalogo(false);
        setCargandoCatalogo(false);

        const serviciosFrescosOrdenados = [...catalogoFresco.servicios].sort(
          (a, b) => a.ordenVisualizacion - b.ordenVisualizacion
        );
        const idsServiciosVigentes = new Set(
          serviciosFrescosOrdenados.map((s) => s.id)
        );
        const idsAdicionalesVigentes = new Set(
          catalogoFresco.gruposAdicionales.flatMap((g) =>
            g.adicionales.map((a) => a.id)
          )
        );

        setServicioBaseId((actual) =>
          actual && idsServiciosVigentes.has(actual)
            ? actual
            : serviciosFrescosOrdenados[0]?.id ?? ""
        );
        setAdicionalesSeleccionadosIds((previos) =>
          previos.filter((id) => idsAdicionalesVigentes.has(id))
        );
        return;
      }

      if (esCargaBloqueante) {
        setCargandoCatalogo(false);
        setErrorCargaCatalogo(true);
      }
    },
    []
  );

  // Sincronización inicial garantizada en el navegador (anula cualquier caché del router cliente)
  useEffect(() => {
    void sincronizarCatalogoEnVivo(catalogoInicial === null);
  }, [catalogoInicial, sincronizarCatalogoEnVivo]);

  // Revalidación silenciosa al volver el foco a la pestaña si la cotización sigue abierta
  useEffect(() => {
    const manejarVisibilidad = () => {
      if (document.hidden || cotizacionFinalizada) {
        return;
      }
      const transcurridoMs = Date.now() - ultimaSincronizacionRef.current;
      if (transcurridoMs >= INTERVALO_REVALIDACION_PESTANA_MS) {
        void sincronizarCatalogoEnVivo(false);
      }
    };

    document.addEventListener("visibilitychange", manejarVisibilidad);
    return () => {
      document.removeEventListener("visibilitychange", manejarVisibilidad);
    };
  }, [cotizacionFinalizada, sincronizarCatalogoEnVivo]);

  const tieneCambiosEnCotizador =
    huboCambioManual ||
    pasoActual > 1 ||
    servicioBaseId !== servicioInicialId ||
    cantidadSeccionesExtra > 0 ||
    adicionalesSeleccionadosIds.length > 0 ||
    descripcionProyecto.trim().length > 0 ||
    nombreCliente.trim().length > 0 ||
    emailCliente.trim().length > 0 ||
    whatsappCliente.trim().length > 0;

  const servicioSeleccionado = useMemo(
    () =>
      serviciosOrdenados.find((item) => item.id === servicioBaseId) ??
      serviciosOrdenados[0],
    [serviciosOrdenados, servicioBaseId]
  );

  // Determina si el producto elegido tiene adicionales o secciones extra (Paso 02)
  const productoTieneAdicionales = useMemo(() => {
    if (!servicioSeleccionado) {
      return false;
    }
    const tieneCompatibles =
      Array.isArray(servicioSeleccionado.adicionalesCompatiblesIds) &&
      servicioSeleccionado.adicionalesCompatiblesIds.length > 0;
    return servicioSeleccionado.permiteSeccionesExtra || tieneCompatibles;
  }, [servicioSeleccionado]);

  const todosLosAdicionales = useMemo(() => {
    const mapa = new Map<string, AdicionalResponse>();
    gruposOrdenados.forEach((grupo) => {
      grupo.adicionales.forEach((adicional) => {
        mapa.set(adicional.id, adicional);
      });
    });
    return mapa;
  }, [gruposOrdenados]);

  const adicionalesSeleccionados = useMemo(() => {
    return adicionalesSeleccionadosIds
      .map((id) => todosLosAdicionales.get(id))
      .filter((item): item is AdicionalResponse => item !== undefined);
  }, [adicionalesSeleccionadosIds, todosLosAdicionales]);

  const promocionActivaServicioActual = useMemo(() => {
    if (!catalogoActual || !servicioSeleccionado || servicioSeleccionado.precioBase === 0) {
      return null;
    }
    return servicioCatalogo.resolverPromocionParaServicio(
      servicioSeleccionado.id,
      catalogoActual.promocionesActivas
    );
  }, [catalogoActual, servicioSeleccionado]);

  const limpiarFalloEnvioSiCorresponde = () => {
    if (falloEnvioServidor) {
      setFalloEnvioServidor(false);
    }
  };

  // Selección de producto en el Paso 01 (bloqueada una vez emitido el presupuesto hasta recargar)
  const seleccionarServicioBase = (nuevoServicioId: string) => {
    if (cotizacionFinalizada) {
      return;
    }

    setHuboCambioManual(true);
    limpiarFalloEnvioSiCorresponde();

    if (nuevoServicioId === servicioBaseId) {
      return;
    }

    const nuevoServicio = serviciosOrdenados.find(
      (item) => item.id === nuevoServicioId
    );
    setServicioBaseId(nuevoServicioId);

    if (!nuevoServicio) {
      return;
    }

    if (nuevoServicio.precioBase === 0) {
      setCuponAplicado(null);
    }

    if (!nuevoServicio.permiteSeccionesExtra) {
      setCantidadSeccionesExtra(0);
    }

    if (
      !nuevoServicio.adicionalesCompatiblesIds ||
      nuevoServicio.adicionalesCompatiblesIds.length === 0
    ) {
      setAdicionalesSeleccionadosIds([]);
    } else {
      setAdicionalesSeleccionadosIds((previos) =>
        previos.filter((id) =>
          nuevoServicio.adicionalesCompatiblesIds.includes(id)
        )
      );
    }
  };

  const cambiarSeccionesExtra = (nuevaCantidad: number) => {
    if (cotizacionFinalizada) {
      return;
    }
    setHuboCambioManual(true);
    limpiarFalloEnvioSiCorresponde();
    setCantidadSeccionesExtra(nuevaCantidad);
  };

  const alternarAdicional = (adicionalId: string) => {
    if (cotizacionFinalizada) {
      return;
    }
    setHuboCambioManual(true);
    limpiarFalloEnvioSiCorresponde();
    setAdicionalesSeleccionadosIds((previos) =>
      previos.includes(adicionalId)
        ? previos.filter((id) => id !== adicionalId)
        : [...previos, adicionalId]
    );
  };

  // Navegación entre pasos del Wizard
  const avanzarDesdePaso1 = () => {
    setHuboCambioManual(true);
    if (productoTieneAdicionales) {
      setPasoActual(2);
    } else {
      setPasoActual(3);
    }
  };

  const avanzarDesdePaso2 = () => {
    setPasoActual(3);
  };

  const volverPasoAnterior = () => {
    setMensajeErrorFormulario(null);
    if (pasoActual === 3) {
      setPasoActual(productoTieneAdicionales ? 2 : 1);
    } else if (pasoActual === 2) {
      setPasoActual(1);
    }
  };

  const irAPasoDesdeBarraSuperior = (pasoDestino: PasoCotizador) => {
    if (pasoDestino === 2 && !productoTieneAdicionales) {
      return;
    }
    setMensajeErrorFormulario(null);
    setPasoActual(pasoDestino);
  };

  // Finalizar cotización y bloquear nuevas emisiones hasta recargar la página
  const manejarFinalizarCotizacion = async (evento: React.FormEvent) => {
    evento.preventDefault();
    if (cotizacionFinalizada || enviandoPresupuesto) {
      return;
    }

    setMensajeErrorFormulario(null);
    setFalloEnvioServidor(false);

    if (!servicioSeleccionado) {
      return;
    }

    const nombreLimpio = nombreCliente.trim();
    const emailLimpio = emailCliente.trim();
    const whatsappLimpio = whatsappCliente.trim();
    const descripcionLimpia = descripcionProyecto.trim();

    if (
      !descripcionLimpia ||
      !nombreLimpio ||
      !emailLimpio.includes("@") ||
      !emailLimpio.includes(".") ||
      whatsappLimpio.length < 6
    ) {
      setMensajeErrorFormulario(traducciones("errorCamposPasoFinal"));
      return;
    }

    setEnviandoPresupuesto(true);

    const respuesta = await servicioCatalogo.crearPresupuestoFormal({
      nombreCompleto: nombreLimpio,
      email: emailLimpio,
      telefonoWhatsApp: whatsappLimpio,
      descripcionNecesidad: descripcionLimpia,
      servicioBaseId: servicioSeleccionado.id,
      cantidadSeccionesExtra: productoTieneAdicionales
        ? cantidadSeccionesExtra
        : 0,
      adicionalesIds: productoTieneAdicionales
        ? adicionalesSeleccionadosIds
        : [],
      codigoPromocion:
        cuponAplicado?.codigo ?? promocionActivaServicioActual?.clave ?? null,
      trampaSpam: trampaSpam || undefined,
      tiempoLlenadoMs: Math.max(0, Date.now() - inicioSesionCotizadorRef.current),
    });

    setEnviandoPresupuesto(false);

    if (!respuesta.exito || !respuesta.datos) {
      setFalloEnvioServidor(true);
      setMensajeErrorFormulario(
        respuesta.mensaje || traducciones("errorCrearPresupuesto")
      );
      return;
    }

    setPresupuestoCreado(respuesta.datos);
    setCotizacionFinalizada(true);
  };

  const manejarIntentoVolverInicio = () => {
    if (tieneCambiosEnCotizador) {
      setModalConfirmarSalidaAbierto(true);
      return;
    }
    router.push("/");
  };

  const confirmarSalidaAlInicio = () => {
    setModalConfirmarSalidaAbierto(false);
    router.push("/");
  };

  // Skeleton continuo mientras el servidor despierta (nunca se muestran tarifas estáticas viejas)
  if (cargandoCatalogo && !catalogoActual) {
    return <EsqueletoCotizador />;
  }

  // Pantalla de error explícito si no hubo conexión tras reintento (prohibido cotizar con precios viejos)
  if (!catalogoActual || !servicioSeleccionado) {
    return (
      <div
        data-v2="true"
        className="relative min-h-screen bg-[#070606] text-neutral-100 flex items-center justify-center px-4"
      >
        <FondoHumoSutil />
        <MenuFlotanteDerecho />
        <div className="relative z-10 max-w-md w-full rounded-3xl bg-[#0c0a09]/95 border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.85)] p-7 sm:p-8 text-center flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-white">
            {errorCargaCatalogo
              ? traducciones("errorCargaTarifasTitulo")
              : traducciones("cargandoTarifasTitulo")}
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
            {traducciones("errorCargaTarifasDescripcion")}
          </p>
          <div className="flex flex-col sm:flex-row gap-2.5 w-full pt-2">
            <button
              type="button"
              onClick={() => void sincronizarCatalogoEnVivo(true)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-[rgb(var(--tema-acento-rgb))] text-black shadow-[0_0_20px_rgba(var(--tema-acento-rgb),0.4)] transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{traducciones("botonReintentarCarga")}</span>
            </button>
            <a
              href={CONFIGURACION_CONTACTO.urlWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/10 hover:bg-white/15 text-white border border-white/15 transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
              <span>{traducciones("botonContactarWhatsAppDirecto")}</span>
            </a>
          </div>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="text-xs text-neutral-400 hover:text-white transition-colors mt-1 cursor-pointer"
          >
            {traducciones("volverAlPortafolio")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-v2="true"
      className="relative min-h-screen bg-[#070606] text-neutral-100 selection:bg-[rgb(var(--tema-acento-rgb))] selection:text-black"
    >
      {/* Fondo Ambiental de Humo Sutil + Grilla de puntos muy tenue */}
      <FondoHumoSutil />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 fondo-grilla-puntos-cotizador"
      />

      {/* Menú Dock Flotante Derecho */}
      <MenuFlotanteDerecho />

      {/* Disposición Espacial Split-Screen (Resumen Fijo a la Izquierda + Wizard por Pasos a la Derecha) */}
      <div className="relative z-10 max-w-[1700px] mx-auto px-3 sm:px-6 lg:px-8 pt-16 sm:pt-20 lg:pt-6 pb-28 lg:pb-24 flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* Placeholder invisible para reservar el ancho exacto del Resumen en el flujo flex */}
        <div
          className="hidden lg:block lg:w-[360px] xl:w-[395px] shrink-0 pointer-events-none opacity-0"
          aria-hidden="true"
        />

        {/* 1. Columna Izquierda Fija: Resumen de Presupuesto a alto completo del viewport */}
        <ResumenCotizacionLateral
          servicioSeleccionado={servicioSeleccionado}
          cantidadSeccionesExtra={
            productoTieneAdicionales ? cantidadSeccionesExtra : 0
          }
          adicionalesSeleccionados={
            productoTieneAdicionales ? adicionalesSeleccionados : []
          }
          promocionAplicada={promocionActivaServicioActual}
          cuponAplicado={cuponAplicado}
          alAplicarCupon={setCuponAplicado}
          alRemoverCupon={() => setCuponAplicado(null)}
          cotizacionFinalizada={cotizacionFinalizada}
          presupuestoCreado={presupuestoCreado}
          descripcionProyecto={descripcionProyecto}
          nombreCliente={nombreCliente}
        />

        {/* 2. Columna Principal Derecha: Wizard por Pasos con margen derecho libre del Dock */}
        <main className="flex-1 min-w-0 w-full pr-0 lg:pr-16 xl:pr-20 flex flex-col gap-6">
          {/* FILA SUPERIOR ÚNICA: Botón 'Volver al inicio' + Indicadores PASO 01, PASO 02, PASO 03 en la misma fila */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <button
              type="button"
              onClick={manejarIntentoVolverInicio}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold bg-white/[0.04] hover:bg-white/[0.09] text-neutral-200 hover:text-white border border-white/10 hover:border-white/25 transition-all cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-neutral-300" />
              <span>{traducciones("volverAlPortafolio")}</span>
            </button>

            {/* Títulos PASO 01, PASO 02 y PASO 03 con barra conectora horizontal y paso activo en ámbar cálido */}
            <nav
              aria-label="Pasos del cotizador"
              className="flex flex-wrap items-center gap-2 sm:gap-0"
            >
              {/* PASO 01 */}
              <button
                type="button"
                onClick={() => irAPasoDesdeBarraSuperior(1)}
                aria-current={pasoActual === 1 ? "step" : undefined}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  pasoActual === 1
                    ? "bg-amber-500/15 text-amber-300 border-amber-400/45 shadow-[0_0_18px_rgba(245,158,11,0.18)]"
                    : pasoActual > 1
                    ? "bg-amber-500/[0.08] text-amber-200 border-amber-400/30 hover:bg-amber-500/15 hover:border-amber-400/50"
                    : "bg-white/[0.04] text-neutral-300 border-white/10 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {pasoActual > 1 ? (
                  <Check className="w-3.5 h-3.5 stroke-[3] text-amber-400" aria-hidden="true" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                )}
                <span>
                  {traducciones("paso1Etiqueta")} · {traducciones("paso1Corto")}
                </span>
              </button>

              {/* Barra conectora 01 -> 02 */}
              <span
                aria-hidden="true"
                className={`hidden sm:block h-px w-5 md:w-7 transition-colors ${
                  pasoActual > 1 ? "bg-amber-400/45" : "bg-white/15"
                }`}
              />

              {/* PASO 02 (Visible siempre. Si el producto elegido no tiene adicionales, se muestra deshabilitado con contraste legible) */}
              <button
                type="button"
                onClick={() => irAPasoDesdeBarraSuperior(2)}
                disabled={!productoTieneAdicionales}
                aria-disabled={!productoTieneAdicionales}
                aria-current={pasoActual === 2 ? "step" : undefined}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition-all border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  !productoTieneAdicionales
                    ? "bg-white/[0.03] text-neutral-400 border-white/10 cursor-not-allowed select-none"
                    : pasoActual === 2
                    ? "bg-amber-500/15 text-amber-300 border-amber-400/45 shadow-[0_0_18px_rgba(245,158,11,0.18)] cursor-pointer"
                    : pasoActual > 2
                    ? "bg-amber-500/[0.08] text-amber-200 border-amber-400/30 hover:bg-amber-500/15 hover:border-amber-400/50 cursor-pointer"
                    : "bg-white/[0.04] text-neutral-300 border-white/10 hover:bg-white/[0.08] hover:text-white cursor-pointer"
                }`}
              >
                {productoTieneAdicionales && pasoActual > 2 ? (
                  <Check className="w-3.5 h-3.5 stroke-[3] text-amber-400" aria-hidden="true" />
                ) : (
                  <Sparkles
                    className={`w-3.5 h-3.5 ${
                      pasoActual === 2 ? "text-amber-400" : "text-neutral-400"
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {traducciones("paso2Etiqueta")} · {traducciones("paso2Corto")}
                  {!productoTieneAdicionales && (
                    <span className="ml-1 text-[10px] font-normal">
                      {traducciones("paso2NoAplica")}
                    </span>
                  )}
                </span>
              </button>

              {/* Barra conectora 02 -> 03 */}
              <span
                aria-hidden="true"
                className={`hidden sm:block h-px w-5 md:w-7 transition-colors ${
                  pasoActual > 2 ? "bg-amber-400/45" : "bg-white/15"
                }`}
              />

              {/* PASO 03 (Proyecto y Contacto) */}
              <button
                type="button"
                onClick={() => irAPasoDesdeBarraSuperior(3)}
                aria-current={pasoActual === 3 ? "step" : undefined}
                className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono font-bold transition-all cursor-pointer border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                  pasoActual === 3
                    ? "bg-amber-500/15 text-amber-300 border-amber-400/45 shadow-[0_0_18px_rgba(245,158,11,0.18)]"
                    : cotizacionFinalizada
                    ? "bg-amber-500/[0.08] text-amber-200 border-amber-400/30 hover:bg-amber-500/15 hover:border-amber-400/50"
                    : "bg-white/[0.04] text-neutral-300 border-white/10 hover:bg-white/[0.08] hover:text-white"
                }`}
              >
                {cotizacionFinalizada ? (
                  <Check className="w-3.5 h-3.5 stroke-[3] text-amber-400" aria-hidden="true" />
                ) : (
                  <Sparkles
                    className={`w-3.5 h-3.5 ${
                      pasoActual === 3 ? "text-amber-400" : "text-neutral-400"
                    }`}
                    aria-hidden="true"
                  />
                )}
                <span>
                  {traducciones("paso3Etiqueta")} · {traducciones("paso3Corto")}
                </span>
              </button>
            </nav>
          </div>

          {/* CONTENIDO DEL PASO ACTIVO (Un solo paso abierto por vez) */}
          <AnimatePresence mode="wait">
            {/* ==================== PASO 01: ELEGIR TIPO DE PRODUCTO ==================== */}
            {pasoActual === 1 && (
              <motion.section
                key="wizard-paso-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                aria-labelledby="titulo-paso-1"
                className="flex flex-col gap-5"
              >
                <div>
                  <h1
                    id="titulo-paso-1"
                    className="text-xl sm:text-2xl font-bold text-white"
                  >
                    {traducciones("paso1Titulo")}
                  </h1>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                    {traducciones("paso1Descripcion")}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {serviciosOrdenados.map((servicio) => {
                    const promoParaServicio =
                      servicio.precioBase === 0
                        ? null
                        : servicioCatalogo.resolverPromocionParaServicio(
                            servicio.id,
                            catalogoActual.promocionesActivas
                          );
                    const calculoPrecio =
                      servicioCatalogo.calcularPrecioConPromocion(
                        servicio.precioBase,
                        promoParaServicio
                      );

                    return (
                      <TarjetaServicioCotizador
                        key={servicio.id}
                        servicio={servicio}
                        calculoPrecio={calculoPrecio}
                        estaSeleccionado={
                          servicio.id === servicioSeleccionado.id
                        }
                        alSeleccionar={seleccionarServicioBase}
                        alVerDetalle={setServicioDetalleModal}
                      />
                    );
                  })}
                </div>

                {/* CTA principal del Paso 01 en ámbar cálido unificado */}
                <div className="flex items-center justify-end pt-2">
                  <button
                    type="button"
                    onClick={avanzarDesdePaso1}
                    className="group inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-neutral-950 border border-amber-300/60 shadow-[0_8px_24px_rgba(245,158,11,0.28)] hover:shadow-[0_10px_30px_rgba(245,158,11,0.42)] hover:scale-[1.01] active:scale-[0.99] motion-reduce:transform-none transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                  >
                    <span>
                      {productoTieneAdicionales
                        ? traducciones("continuarAAdicionales")
                        : traducciones("continuarAContacto")}
                    </span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:transform-none"
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </motion.section>
            )}

            {/* ==================== PASO 02: SECCIONES EXTRA Y ADICIONALES ==================== */}
            {pasoActual === 2 && productoTieneAdicionales && (
              <motion.section
                key="wizard-paso-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                aria-labelledby="titulo-paso-2"
                className="flex flex-col gap-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2
                      id="titulo-paso-2"
                      className="text-xl sm:text-2xl font-bold text-white"
                    >
                      {traducciones("paso2Titulo")}
                    </h2>
                    <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                      {traducciones("paso2Descripcion")}
                    </p>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={volverPasoAnterior}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>{traducciones("botonAnterior")}</span>
                    </button>

                    <button
                      type="button"
                      onClick={avanzarDesdePaso2}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[rgb(var(--tema-acento-rgb))] text-black shadow-[0_0_20px_rgba(var(--tema-acento-rgb),0.4)] hover:shadow-[0_0_28px_rgba(var(--tema-acento-rgb),0.65)] transition-all cursor-pointer"
                    >
                      <span>{traducciones("botonSiguiente")}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <SelectorAdicionalesPorGrupo
                  servicioSeleccionado={servicioSeleccionado}
                  cantidadSeccionesExtra={cantidadSeccionesExtra}
                  alCambiarSeccionesExtra={cambiarSeccionesExtra}
                  grupos={gruposOrdenados}
                  adicionalesCompatiblesIds={
                    servicioSeleccionado.adicionalesCompatiblesIds
                  }
                  adicionalesSeleccionadosIds={adicionalesSeleccionadosIds}
                  alAlternarAdicional={alternarAdicional}
                />

                {/* Botones inferiores del Paso 02 */}
                <div className="flex items-center justify-between pt-2">
                  <button
                    type="button"
                    onClick={volverPasoAnterior}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 transition-all cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{traducciones("botonAnterior")}</span>
                  </button>

                  <button
                    type="button"
                    onClick={avanzarDesdePaso2}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-[rgb(var(--tema-acento-rgb))] text-black shadow-[0_0_22px_rgba(var(--tema-acento-rgb),0.4)] hover:shadow-[0_0_30px_rgba(var(--tema-acento-rgb),0.65)] hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                  >
                    <span>{traducciones("botonSiguiente")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {/* ==================== PASO 03: BREVE DESCRIPCIÓN + DATOS DE CONTACTO Y FINALIZAR ==================== */}
            {pasoActual === 3 && (
              <motion.section
                key="wizard-paso-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
                aria-labelledby="titulo-paso-3"
                className="flex flex-col gap-5"
              >
                <div>
                  <h2
                    id="titulo-paso-3"
                    className="text-xl sm:text-2xl font-bold text-white"
                  >
                    {traducciones("paso3Titulo")}
                  </h2>
                  <p className="text-xs sm:text-sm text-neutral-400 mt-1">
                    {traducciones("paso3Descripcion")}
                  </p>
                </div>

                <form
                  onSubmit={manejarFinalizarCotizacion}
                  className="rounded-3xl bg-[#0c0a09]/90 border border-white/10 p-5 sm:p-7 flex flex-col gap-5"
                >
                  {/* Campo invisible señuelo para control anti-spam (honeypot) */}
                  <input
                    type="text"
                    name="sitioWebEmpresaOculto"
                    value={trampaSpam}
                    onChange={(e) => setTrampaSpam(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    className="hidden"
                    aria-hidden="true"
                  />

                  {/* 1. Breve Descripción de lo que quiere */}
                  <div>
                    <label
                      htmlFor="campo-descripcion-proyecto"
                      className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold flex items-center gap-2 mb-2"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-[rgb(var(--tema-acento-claro-rgb))]" />
                      <span>{traducciones("campoDescripcionEtiqueta")} *</span>
                    </label>
                    <textarea
                      id="campo-descripcion-proyecto"
                      rows={3}
                      required
                      disabled={cotizacionFinalizada}
                      value={descripcionProyecto}
                      onChange={(evento) => {
                        setHuboCambioManual(true);
                        limpiarFalloEnvioSiCorresponde();
                        setDescripcionProyecto(evento.target.value);
                      }}
                      placeholder={traducciones("campoDescripcionPlaceholder")}
                      className="w-full rounded-2xl bg-black/60 border border-white/15 focus:border-[rgb(var(--tema-acento-rgb))] focus-visible:ring-2 focus-visible:ring-[rgb(var(--tema-acento-rgb)/0.5)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed px-4 py-3 text-xs sm:text-sm text-white placeholder:text-neutral-500 transition-colors resize-none"
                    />
                  </div>

                  {/* 2. Nombre, Email y WhatsApp en grilla limpia */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label
                        htmlFor="campo-nombre-cliente"
                        className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold flex items-center gap-2 mb-2"
                      >
                        <User className="w-3.5 h-3.5 text-[rgb(var(--tema-acento-claro-rgb))]" />
                        <span>{traducciones("campoNombreEtiqueta")} *</span>
                      </label>
                      <input
                        id="campo-nombre-cliente"
                        type="text"
                        required
                        disabled={cotizacionFinalizada}
                        value={nombreCliente}
                        onChange={(evento) => {
                          setHuboCambioManual(true);
                          limpiarFalloEnvioSiCorresponde();
                          setNombreCliente(evento.target.value);
                        }}
                        placeholder={traducciones("campoNombrePlaceholder")}
                        className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-[rgb(var(--tema-acento-rgb))] focus-visible:ring-2 focus-visible:ring-[rgb(var(--tema-acento-rgb)/0.5)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-neutral-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="campo-email-cliente"
                        className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold flex items-center gap-2 mb-2"
                      >
                        <Mail className="w-3.5 h-3.5 text-[rgb(var(--tema-acento-claro-rgb))]" />
                        <span>{traducciones("campoEmailEtiqueta")} *</span>
                      </label>
                      <input
                        id="campo-email-cliente"
                        type="email"
                        required
                        disabled={cotizacionFinalizada}
                        value={emailCliente}
                        onChange={(evento) => {
                          setHuboCambioManual(true);
                          limpiarFalloEnvioSiCorresponde();
                          setEmailCliente(evento.target.value);
                        }}
                        placeholder={traducciones("campoEmailPlaceholder")}
                        className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-[rgb(var(--tema-acento-rgb))] focus-visible:ring-2 focus-visible:ring-[rgb(var(--tema-acento-rgb)/0.5)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-neutral-500 transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="campo-whatsapp-cliente"
                        className="text-xs font-mono uppercase tracking-wider text-neutral-300 font-semibold flex items-center gap-2 mb-2"
                      >
                        <Phone className="w-3.5 h-3.5 text-[rgb(var(--tema-acento-claro-rgb))]" />
                        <span>{traducciones("campoWhatsappEtiqueta")} *</span>
                      </label>
                      <input
                        id="campo-whatsapp-cliente"
                        type="tel"
                        required
                        disabled={cotizacionFinalizada}
                        value={whatsappCliente}
                        onChange={(evento) => {
                          setHuboCambioManual(true);
                          limpiarFalloEnvioSiCorresponde();
                          setWhatsappCliente(evento.target.value);
                        }}
                        placeholder={traducciones("campoWhatsappPlaceholder")}
                        className="w-full rounded-xl bg-black/60 border border-white/15 focus:border-[rgb(var(--tema-acento-rgb))] focus-visible:ring-2 focus-visible:ring-[rgb(var(--tema-acento-rgb)/0.5)] focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-neutral-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Mensaje de validación o error de servidor con alternativa explícita de WhatsApp */}
                  {mensajeErrorFormulario && (
                    <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 flex flex-col gap-2.5">
                      <span>{mensajeErrorFormulario}</span>
                      {falloEnvioServidor && (
                        <a
                          href={CONFIGURACION_CONTACTO.urlWhatsApp}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 w-fit px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{traducciones("enviarConsultaWhatsAppManual")}</span>
                        </a>
                      )}
                    </div>
                  )}

                  {/* Aviso de éxito cuando ya hizo clic en Finalizar */}
                  {cotizacionFinalizada && (
                    <div className="p-4 rounded-2xl bg-[rgb(var(--tema-acento-rgb)/0.12)] border border-[rgb(var(--tema-acento-rgb)/0.45)] flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[rgb(var(--tema-acento-claro-rgb))] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-sm font-bold text-white block">
                          {traducciones("cotizacionListaTitulo")}
                        </span>
                        <p className="text-xs text-neutral-300 mt-0.5">
                          {traducciones("cotizacionListaTexto")}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Botones Paso Anterior y Finalizar */}
                  <div className="flex items-center justify-between pt-2 border-t border-white/10">
                    <button
                      type="button"
                      onClick={volverPasoAnterior}
                      className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-semibold bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 transition-all cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>{traducciones("botonAnterior")}</span>
                    </button>

                    <button
                      type="submit"
                      disabled={enviandoPresupuesto || cotizacionFinalizada}
                      className={`inline-flex items-center gap-2 px-7 py-3 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                        cotizacionFinalizada
                          ? "bg-white/10 text-neutral-400 border border-white/15 cursor-not-allowed opacity-70"
                          : "bg-[rgb(var(--tema-acento-rgb))] text-black shadow-[0_0_24px_rgba(var(--tema-acento-rgb),0.45)] hover:shadow-[0_0_32px_rgba(var(--tema-acento-rgb),0.7)] hover:scale-[1.02] active:scale-95 disabled:opacity-60 cursor-pointer"
                      }`}
                    >
                      {enviandoPresupuesto ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>{traducciones("procesandoFinalizar")}</span>
                        </>
                      ) : cotizacionFinalizada ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{traducciones("botonFinalizado")}</span>
                        </>
                      ) : (
                        <>
                          <Check className="w-4 h-4 stroke-[3]" />
                          <span>{traducciones("botonFinalizar")}</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </motion.section>
            )}
          </AnimatePresence>

          {/* Pie de página sutil con contraste WCAG AA/AAA verificado */}
          <footer className="mt-4 pt-6 border-t border-white/5 text-center text-xs text-neutral-400 font-mono flex items-center justify-center gap-2">
            <span>{traduccionesPie("derechos")}</span>
            <span aria-hidden="true">·</span>
            <span className="text-neutral-300 font-semibold">
              v{VERSION_SITIO}
            </span>
          </footer>
        </main>
      </div>

      {/* Popup informativo completo del Servicio Base ('Ver más') */}
      <ModalDetalleServicioBase
        servicio={servicioDetalleModal}
        calculoPrecio={
          servicioDetalleModal
            ? servicioCatalogo.calcularPrecioConPromocion(
                servicioDetalleModal.precioBase,
                servicioDetalleModal.precioBase === 0 || !catalogoActual
                  ? null
                  : servicioCatalogo.resolverPromocionParaServicio(
                      servicioDetalleModal.id,
                      catalogoActual.promocionesActivas
                    )
              )
            : null
        }
        adicionalesCompatibles={
          servicioDetalleModal
            ? servicioDetalleModal.adicionalesCompatiblesIds
                .map((id) => todosLosAdicionales.get(id))
                .filter((item): item is AdicionalResponse => Boolean(item))
            : []
        }
        estaSeleccionado={
          Boolean(
            servicioDetalleModal &&
              servicioSeleccionado &&
              servicioDetalleModal.id === servicioSeleccionado.id
          )
        }
        alCerrar={() => setServicioDetalleModal(null)}
        alSeleccionarServicio={seleccionarServicioBase}
      />

      {/* Ventana Modal de Control de Cambios al pulsar 'Volver al inicio' */}
      <AnimatePresence>
        {modalConfirmarSalidaAbierto && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setModalConfirmarSalidaAbierto(false)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 12 }}
              transition={{ type: "spring", stiffness: 360, damping: 28 }}
              onClick={(evento) => evento.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="titulo-modal-salida"
              className="relative w-full max-w-md rounded-3xl bg-[#0c0a09]/95 border border-white/15 shadow-[0_24px_64px_rgba(0,0,0,0.9)] p-6 overflow-hidden"
            >
              {/* Halo ambiental del tema activo */}
              <div className="pointer-events-none absolute -top-20 -left-20 w-52 h-52 rounded-full bg-[rgb(var(--tema-acento-rgb)/0.16)] blur-3xl" />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[rgb(var(--tema-acento-rgb)/0.12)] border border-[rgb(var(--tema-acento-rgb)/0.35)] flex items-center justify-center text-[rgb(var(--tema-acento-claro-rgb))] shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>

                <button
                  type="button"
                  onClick={() => setModalConfirmarSalidaAbierto(false)}
                  aria-label={traducciones("modalSalidaCancelar")}
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-400 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="relative z-10 mt-4">
                <h3
                  id="titulo-modal-salida"
                  className="text-lg sm:text-xl font-bold text-white"
                >
                  {traducciones("modalSalidaTitulo")}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-neutral-300 leading-relaxed">
                  {traducciones("modalSalidaDescripcion")}
                </p>
              </div>

              <div className="relative z-10 mt-6 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setModalConfirmarSalidaAbierto(false)}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold bg-white/5 hover:bg-white/10 text-neutral-200 hover:text-white border border-white/10 transition-all cursor-pointer"
                >
                  {traducciones("modalSalidaCancelar")}
                </button>

                <button
                  type="button"
                  onClick={confirmarSalidaAlInicio}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold bg-[rgb(var(--tema-acento-rgb))] text-black shadow-[0_0_18px_rgba(var(--tema-acento-rgb),0.4)] hover:shadow-[0_0_24px_rgba(var(--tema-acento-rgb),0.65)] transition-all cursor-pointer"
                >
                  {traducciones("modalSalidaConfirmar")}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
