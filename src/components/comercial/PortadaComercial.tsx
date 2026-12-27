"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowRight, Github, Linkedin, Instagram } from "lucide-react";
import { Link } from "@/i18n/routing";
import { CuboCodigo } from "@/components/animacion/CuboCodigo";
import { CintaStack } from "@/components/diseno-v2/CintaStack";
import { CtaContacto } from "@/components/diseno-v2/CtaContacto";
import { PreguntasFrecuentes } from "@/components/diseno-v2/PreguntasFrecuentes";
import { ProcesoTrabajo } from "@/components/diseno-v2/ProcesoTrabajo";
import { LogoRobotAnimado } from "@/components/ui/LogoRobotAnimado";
import { CONFIGURACION_CONTACTO as CONTACTO } from "@/data/datosContacto";
import { servicioProyectos } from "@/services/ServicioProyectos";
import { Ayuda, Necesidades } from "./Necesidades";

const CASOS = [
  ["soluciones-proyectables", "catalogo"], ["finis-utn", "sistema"],
  ["guia-escalada-tucuman", "sistema"], ["camara-federal-tucuman", "institucional"],
];

function Perfil() {
  const texto = useTranslations("comercial");
  return (
    <aside className="perfil">
      <span className="estado">{texto("estado")}</span>
      <div>
        <div className="flex items-center gap-2 text-3xl font-bold"><LogoRobotAnimado size={52} />Pablo Bejas</div>
        <p className="rotulo">{texto("rol")}</p>
        <p className="my-4">{texto("bio")}</p>
        <small>Tucumán, Argentina</small>
        <div className="acciones mt-5">
          <a className="primaria" href={CONTACTO.urlWhatsApp}>{texto("contacto")}</a>
          <a href="/cv-pablo-bejas.pdf">CV</a>
          <a aria-label="GitHub" href={CONTACTO.urlGitHub}><Github size={19} /></a>
          <a aria-label="LinkedIn" href={CONTACTO.urlLinkedIn}><Linkedin size={19} /></a>
          <a aria-label="Instagram" href={CONTACTO.urlInstagram}><Instagram size={19} /></a>
        </div>
      </div>
    </aside>
  );
}

function Presentacion() {
  const texto = useTranslations("comercial");
  return (
    <section id="inicio" className="presentacion">
      <div className="lg:hidden flex gap-2 items-center font-bold text-xl">
        <Image src="/imagenes/pablo.png" width={56} height={56} alt="" className="rounded-full grayscale object-cover h-14" />
        Pablo Bejas <LogoRobotAnimado size={38} />
      </div>
      <span className="estado lg:hidden">{texto("estado")}</span>
      <p className="rotulo hidden lg:block">{texto("rol")}</p>
      <h1>{texto("titulo")}<br /><span>{texto("destino")}</span></h1>
      <p className="oferta">{texto("oferta")}</p>
      <div className="acciones">
        <Link className="primaria" href="/v2/cotizador">{texto("cotizar")} <ArrowRight size={18} /></Link>
        <a className="secundaria" href="#proyectos">{texto("ver")}</a>
      </div>
      <div className="cubo-secundario"><CuboCodigo /></div>
    </section>
  );
}

function Casos() {
  const texto = useTranslations("comercial");
  const proyectos = useTranslations("proyectos");
  const lista = servicioProyectos.obtenerTodosSincrono();
  return (
    <section id="proyectos" className="mt-20">
      <div className="fila"><h2>{texto("destacados")}</h2>
        <Link className="enlace" href="/v2/proyectos">{texto("todos")} →</Link>
      </div>
      <div className="grid sm:grid-cols-2 gap-5">
        {CASOS.map(([clave, solucion]) => {
          const caso = lista.find(proyecto => proyecto.identificador === "proyecto-" + clave);
          if (!caso) return null;
          const titulo = proyectos(caso.claveTraduccion + ".titulo");
          return (
            <article className="caso" key={clave}>
              <Image src={caso.imagenUrl} alt={titulo} width={720} height={375} />
              <div className="flex flex-col flex-1 gap-3 p-5">
                <h3 className="text-xl font-bold"><a href={caso.enlaceDemo} target="_blank" rel="noopener noreferrer">{titulo}</a></h3>
                <p>{proyectos(caso.claveTraduccion + ".descripcion")}</p>
                <Link className="enlace mt-auto" href={"/v2/cotizador?solucion=" + solucion}>{texto("similar")} →</Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export function PortadaComercial() {
  const texto = useTranslations("comercial");
  return (
    <div className="portada-comercial">
      <Perfil />
      <div className="min-w-0">
        <Presentacion />
        <section id="servicios">
          <span className="rotulo">{texto("servicios")}</span>
          <div className="fila"><h2>{texto("necesidad")}</h2><Ayuda /></div>
          <Necesidades />
        </section>
        <Casos />
        <div className="fila llamada"><h2>{texto("costo")}</h2>
          <Link className="primaria" href="/v2/cotizador">{texto("cotizar")} →</Link>
        </div>
        <ProcesoTrabajo />
        <h2 className="text-2xl font-bold">{texto("experiencia")}</h2>
        <CintaStack />
        <PreguntasFrecuentes />
        <CtaContacto />
      </div>
    </div>
  );
}
