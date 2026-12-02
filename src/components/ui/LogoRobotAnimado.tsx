"use client";

import React, { useId } from "react";

const RELACION_ASPECTO_ISOTIPO = 144 / 212;
const TAMANO_POR_DEFECTO = 120;

export interface PropiedadesLogoRobotAnimado {
  /** Altura base del SVG en píxeles (escala proporcionalmente el ancho). */
  size?: number;
  /** Muestra el bloque tipográfico "PABLO BEJAS" y subtítulo junto a Bracey. */
  showText?: boolean;
  /** Clases CSS opcionales para el contenedor o el SVG. */
  className?: string;
}

/**
 * Genera la hoja de estilos encapsulada con animaciones CSS puras (60fps)
 * para Bracey: flotación viva, inclinación curiosa de cabeza con antena
 * solidaria, mirada de pupilas, parpadeo natural y gestualidad en llaves { }.
 */
function obtenerEstilosAnimacionBracey(): string {
  return `
    .logo-robot-animado .robot-trazo {
      stroke: rgb(var(--tema-acento-claro-rgb, 41 182 246));
      stroke-width: 6.5;
      stroke-linecap: round;
      stroke-linejoin: round;
      fill: none;
      transition: stroke 0.3s ease;
    }

    .logo-robot-animado .robot-relleno {
      fill: rgb(var(--tema-acento-claro-rgb, 41 182 246));
      transition: fill 0.3s ease;
    }

    .logo-robot-animado .robot-flotacion {
      animation: braceyFlotacionViva 3.8s ease-in-out infinite;
      will-change: transform;
    }

    .logo-robot-animado .robot-cabeza-inclinacion {
      transform-origin: 85px 106px;
      animation: braceyInclinacionCabeza 6.4s ease-in-out infinite;
      will-change: transform;
    }

    .logo-robot-animado .robot-antena-vaiven {
      transform-origin: 85px 36px;
      animation: braceyVaivenAntena 6.4s ease-in-out infinite;
      will-change: transform;
    }

    .logo-robot-animado .robot-antena-pulso {
      transform-origin: 85px 14px;
      animation: braceyPulsoAntena 2.4s ease-in-out infinite;
      will-change: transform, filter;
    }

    .logo-robot-animado .robot-ojos-parpadeo {
      transform-origin: 85px 70px;
      animation: braceyParpadeoNatural 4.8s ease-in-out infinite;
      will-change: transform;
    }

    .logo-robot-animado .robot-pupilas-mirada {
      animation: braceyMiradaPupilas 6.4s ease-in-out infinite;
      will-change: transform;
    }

    .logo-robot-animado .robot-llave-izq {
      transform-origin: 50px 166px;
      animation: braceyGestoLlaveIzq 3.6s ease-in-out infinite;
      will-change: transform;
    }

    .logo-robot-animado .robot-llave-der {
      transform-origin: 120px 166px;
      animation: braceyGestoLlaveDer 3.6s ease-in-out infinite;
      will-change: transform;
    }

    @keyframes braceyFlotacionViva {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-10px);
      }
    }

    @keyframes braceyInclinacionCabeza {
      0%, 14%, 100% {
        transform: rotate(0deg) translateY(0px);
      }
      24%, 38% {
        transform: rotate(7deg) translateY(-1px);
      }
      48%, 58% {
        transform: rotate(0deg) translateY(0px);
      }
      68%, 82% {
        transform: rotate(-6deg) translateY(-1px);
      }
      92% {
        transform: rotate(0deg) translateY(0px);
      }
    }

    @keyframes braceyVaivenAntena {
      0%, 16%, 100% {
        transform: rotate(0deg);
      }
      28%, 40% {
        transform: rotate(4deg);
      }
      50%, 60% {
        transform: rotate(-1.5deg);
      }
      72%, 84% {
        transform: rotate(-4deg);
      }
      94% {
        transform: rotate(1deg);
      }
    }

    @keyframes braceyPulsoAntena {
      0%, 100% {
        transform: scale(1);
        filter: drop-shadow(0 0 4px rgb(var(--tema-acento-rgb, 41 182 246)));
      }
      50% {
        transform: scale(1.18);
        filter: drop-shadow(0 0 12px rgb(var(--tema-acento-rgb, 41 182 246)));
      }
    }

    @keyframes braceyParpadeoNatural {
      0%, 44%, 51%, 100% {
        transform: scaleY(1);
      }
      46%, 49% {
        transform: scaleY(0.1);
      }
    }

    @keyframes braceyMiradaPupilas {
      0%, 12%, 100% {
        transform: translate(0px, 0px);
      }
      22%, 38% {
        transform: translate(2.2px, -0.5px);
      }
      48%, 58% {
        transform: translate(0px, 0px);
      }
      66%, 82% {
        transform: translate(-2.2px, -0.5px);
      }
      92% {
        transform: translate(0px, 0px);
      }
    }

    @keyframes braceyGestoLlaveIzq {
      0%, 100% {
        transform: translate(0px, 0px) rotate(0deg);
      }
      50% {
        transform: translate(-6px, -2.5px) rotate(-6deg);
      }
    }

    @keyframes braceyGestoLlaveDer {
      0%, 100% {
        transform: translate(0px, 0px) rotate(0deg);
      }
      50% {
        transform: translate(6px, -2.5px) rotate(6deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .logo-robot-animado .robot-flotacion,
      .logo-robot-animado .robot-cabeza-inclinacion,
      .logo-robot-animado .robot-antena-vaiven,
      .logo-robot-animado .robot-antena-pulso,
      .logo-robot-animado .robot-ojos-parpadeo,
      .logo-robot-animado .robot-pupilas-mirada,
      .logo-robot-animado .robot-llave-izq,
      .logo-robot-animado .robot-llave-der {
        animation: none;
      }
    }
  `;
}

const ESTILOS_ANIMACION_BRACEY = obtenerEstilosAnimacionBracey();

/**
 * Componente vectorial animado de Bracey, el isotipo oficial de Pablo Bejas
 * (robot minimalista con torso de llaves de código { }). Conserva fielmente
 * las curvas de `/public/isotipo-dark.svg` con animaciones CSS puras a 60fps.
 */
export function LogoRobotAnimado({
  size = TAMANO_POR_DEFECTO,
  showText = false,
  className = "",
}: PropiedadesLogoRobotAnimado) {
  const identificadorUnico = useId().replace(/:/g, "");
  const idFiltroNeon = `neon-glow-${identificadorUnico}`;
  const anchoCalculado = Math.round(size * RELACION_ASPECTO_ISOTIPO);

  const isotipoSvg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="28 10 144 212"
      width={anchoCalculado}
      height={size}
      fill="none"
      role="img"
      aria-label="Bracey, logo animado Pablo Bejas"
      className={`logo-robot-animado overflow-visible ${showText ? "flex-shrink-0" : className}`.trim()}
    >
      <defs>
        <filter
          id={idFiltroNeon}
          x="-50%"
          y="-50%"
          width="200%"
          height="200%"
        >
          <feGaussianBlur
            in="SourceGraphic"
            stdDeviation="3.5"
            result="desenfoqueNeon"
          />
          <feMerge>
            <feMergeNode in="desenfoqueNeon" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <style>{ESTILOS_ANIMACION_BRACEY}</style>
      </defs>

      <g className="robot-flotacion">
        <g transform="translate(15, 10)" filter={`url(#${idFiltroNeon})`}>
          {/* Conjunto solidario de cabeza y antena para inclinación natural */}
          <g className="robot-cabeza-inclinacion">
            {/* Antena con vaivén secundario */}
            <g id="robot-antena" className="robot-antena-vaiven">
              <line className="robot-trazo" x1="85" y1="36" x2="85" y2="18" />
              <circle
                className="robot-relleno robot-antena-pulso"
                cx="85"
                cy="14"
                r="8"
              />
            </g>

            {/* Cabeza, orejas, ojos con mirada y sonrisa */}
            <g id="robot-cabeza">
              <rect
                className="robot-trazo"
                x="18"
                y="58"
                width="10"
                height="24"
                rx="5"
              />
              <rect
                className="robot-trazo"
                x="142"
                y="58"
                width="10"
                height="24"
                rx="5"
              />
              <rect
                className="robot-trazo"
                x="28"
                y="36"
                width="114"
                height="68"
                rx="22"
              />

              <g id="robot-ojos" className="robot-ojos-parpadeo">
                <circle
                  className="robot-trazo"
                  cx="62"
                  cy="70"
                  r="10"
                  strokeWidth="5.5"
                />
                <circle
                  className="robot-trazo"
                  cx="108"
                  cy="70"
                  r="10"
                  strokeWidth="5.5"
                />
                <g className="robot-pupilas-mirada">
                  <circle className="robot-relleno" cx="62" cy="70" r="4.5" />
                  <circle className="robot-relleno" cx="108" cy="70" r="4.5" />
                </g>
              </g>

              <path
                className="robot-trazo"
                d="M 71 85 Q 85 96 99 85"
                strokeWidth="5.5"
              />
            </g>
          </g>

          {/* Torso izquierdo: llave de apertura { */}
          <g id="llave-izq" className="robot-llave-izq">
            <path
              className="robot-trazo"
              d="M 64 126 C 52 126, 46 135, 46 148 C 46 158, 44 163, 31 166 C 44 169, 46 174, 46 184 C 46 197, 52 206, 64 206"
              strokeWidth="7"
            />
          </g>

          {/* Torso derecho: llave de cierre } */}
          <g id="llave-der" className="robot-llave-der">
            <path
              className="robot-trazo"
              d="M 106 126 C 118 126, 124 135, 124 148 C 124 158, 126 163, 139 166 C 126 169, 124 174, 124 184 C 124 197, 118 206, 106 206"
              strokeWidth="7"
            />
          </g>
        </g>
      </g>
    </svg>
  );

  if (!showText) {
    return isotipoSvg;
  }

  return (
    <div className={`inline-flex items-center gap-4 ${className}`.trim()}>
      {isotipoSvg}
      <div className="flex flex-col leading-none select-none">
        <span className="font-bold tracking-tight text-white text-2xl sm:text-3xl uppercase">
          PABLO{" "}
          <span className="text-[rgb(var(--tema-acento-claro-rgb,41_182_246))]">
            BEJAS
          </span>
        </span>
        <span className="mt-1.5 font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-neutral-400">
          FULL STACK &amp; SOFTWARE ARCHITECTURE
        </span>
      </div>
    </div>
  );
}
