import type { Metadata } from "next";
/* [MEJORA-VISUAL-03] Carga exclusiva de las 2 familias tipográficas en uso (Inter + Plus Jakarta Sans) */
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { NextIntlClientProvider } from "next-intl";
import { getMessages, setRequestLocale, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { ruteo } from "@/i18n/routing";
import { WarmUpBackend } from "@/components/sistema/WarmUpBackend";
import { WidgetChatbotBracey } from "@/components/chatbot/WidgetChatbotBracey";
import {
  IMAGEN_OPENGRAPH_SITIO,
  IMAGENES_TWITTER_SITIO,
} from "@/data/metadatosSociales";
import "../globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});
/* [/MEJORA-VISUAL-03] */

export function generateStaticParams() {
  return ruteo.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "metadatos.inicio" });
  const urlBaseSitio =
    process.env.NEXT_PUBLIC_SITIO_URL || "https://pablobejas.vercel.app";

  return {
    metadataBase: new URL(urlBaseSitio),
    title: t("titulo"),
    description: t("descripcion"),
    keywords: [
      "Pablo Bejas",
      "Full Stack Developer",
      "Desarrollador Web",
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Node.js",
      "PostgreSQL",
    ],
    alternates: {
      canonical: locale === "es" ? "/" : `/${locale}`,
      languages: {
        es: "/",
        en: "/en",
        pt: "/pt",
      },
    },
    openGraph: {
      title: t("titulo"),
      description: t("descripcion"),
      locale: locale === "en" ? "en_US" : locale === "pt" ? "pt_BR" : "es_ES",
      type: "website",
      images: IMAGEN_OPENGRAPH_SITIO,
    },
    twitter: {
      card: "summary_large_image",
      title: t("titulo"),
      description: t("descripcion"),
      images: IMAGENES_TWITTER_SITIO,
    },
    icons: {
      icon: [
        { url: "/favicon.svg", type: "image/svg+xml" },
      ],
      apple: "/apple-touch-icon.png",
    },
  };
}

export default async function LayoutLocalizado({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!ruteo.locales.includes(locale as "es" | "en" | "pt")) {
    notFound();
  }

  setRequestLocale(locale);
  const mensajes = await getMessages();

  return (
    <html
      lang={locale}
      className={`dark ${inter.variable} ${plusJakarta.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Aplica el tema cromático y el efecto ambiental seleccionados síncronamente antes del primer render */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var temaGuardado=localStorage.getItem("tema");if(temaGuardado==="azul"||temaGuardado==="verde"||temaGuardado==="ambar"||temaGuardado==="rosa"){document.documentElement.setAttribute("data-tema",temaGuardado)}else{document.documentElement.setAttribute("data-tema","azul")}var efectoGuardado=localStorage.getItem("efectoFondo");if(efectoGuardado){document.documentElement.setAttribute("data-efecto",efectoGuardado)}else{document.documentElement.setAttribute("data-efecto","humo-bokeh")}}catch(error){}`,
          }}
        />
      </head>
      {/* [MEJORA-VISUAL-02] Fondo base del documento alineado a #070606 */}
      <body className="bg-[#070606] text-slate-100 min-h-screen flex flex-col font-sans">
        <WarmUpBackend />
        <NextIntlClientProvider locale={locale} messages={mensajes}>
          {/* Desactiva las animaciones cuando el usuario activa "reducir movimiento" en su sistema */}
          <MotionConfig reducedMotion="user">
            <div className="relative z-10 flex flex-col min-h-screen overflow-x-clip w-full max-w-full">
              {children}
            </div>
            <WidgetChatbotBracey />
          </MotionConfig>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

