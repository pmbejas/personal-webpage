import { CotizadorComercial } from "@/components/comercial/CotizadorComercial";

export default async function PaginaCotizacion({ searchParams }: {
  searchParams: Promise<{ necesidad?: string; solucion?: string }>;
}) {
  const { necesidad, solucion } = await searchParams;
  return <CotizadorComercial necesidad={necesidad} solucion={solucion} />;
}
