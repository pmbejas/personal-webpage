import { EncabezadoPaginaProyectos } from "@/components/proyectos/EncabezadoPaginaProyectos";
import { CatalogoProyectos } from "@/components/proyectos/CatalogoProyectos";
import { CtaContacto } from "@/components/diseno-v2/CtaContacto";

export default async function ProyectosComerciales({ searchParams }: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;
  const filtro = categoria === "web" || categoria === "outdoor" || categoria === "sistemas" ? categoria : "todos";
  return (
    <>
      <EncabezadoPaginaProyectos inicio="/v2" />
      <CatalogoProyectos key={filtro} filtro={filtro} />
      <CtaContacto />
    </>
  );
}
