import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FondoHumoSutil } from "@/components/animacion/FondoHumoSutil";
import { MenuFlotanteDerecho } from "@/components/diseno-v2/MenuFlotanteDerecho";
import "./comercial.css";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  robots: { index: false, follow: false },
  alternates: null,
  openGraph: null,
};

export default function MarcoComercial({ children }: { children: React.ReactNode }) {
  if (process.env.HABILITAR_VERSION_COMERCIAL !== "true") notFound();
  return (
    <div data-v2="true" className="comercial min-h-screen bg-[#07090d] text-neutral-100">
      <FondoHumoSutil />
      <MenuFlotanteDerecho />
      <main className="relative z-10 lg:pr-20 pb-24">{children}</main>
    </div>
  );
}
