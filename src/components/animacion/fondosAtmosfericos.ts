import { estrellas, nube, ruido } from "./ruidoAmbiental";
import type { TipoEfectoFondo } from "./tiposEfectoFondo";
const { sin, cos, abs, exp, pow, min, max } = Math;
type Textura = Extract<TipoEfectoFondo, "humo-bokeh" | "reflejos-agua" | "via-lactea">;

function pintarPixel(
  tipo: Textura,
  pixeles: Uint8ClampedArray,
  indice: number,
  x: number,
  y: number,
  tiempo: number,
) {
  const u = x * 4.6,
    v = y * 2.7 + tiempo * 0.103;
  let luz, rojo, verde, azul;
  if (tipo === "humo-bokeh") {
    const giro = nube(u * 0.84 + tiempo * 0.035, v * 0.85),
      pliegue = nube(u + giro * 1.65, v + giro * 0.8 + 12);
    const f = u + giro * 0.99 + pliegue * 0.54,
      g = v + pliegue * 0.82;
    const densidad = nube(f * 1.7, g * 1.18 - tiempo * 0.04);
    const flujo = sin(f * 3.65 + densidad * 1.9 + sin(g * 2) + tiempo * 0.08);
    const velo = exp(-abs(flujo) * 3.4) + 0.31 * exp(-abs(flujo - 0.23) * 10);
    luz = (0.11 + velo * 0.65) * max(0, 0.57 + densidad + pliegue * 0.52) * (0.46 + 0.45 * x + 0.22 * cos(y * 6));
    rojo = 136 * luz;
    verde = 192 * luz;
    azul = 228 * luz;
  } else if (tipo === "reflejos-agua") {
    const a = nube(u * 0.78 + tiempo * 0.04, y * 2.4),
      b = nube(u * 0.96 + a, y * 3.2 + tiempo * 0.055);
    const borde = abs(sin(7 * a + 4 * b + y * 3));
    luz = (0.09 + 0.65 * exp(-borde * 7) + 0.23 * exp(-borde * 2)) * pow(1 - y, 1.65) * (0.45 + x);
    rojo = 33 * luz;
    verde = 193 * luz;
    azul = 207 * luz;
  } else {
    const polvo = nube(u * 1.5 + tiempo * 0.025, y * 4.8),
      banda = y - 0.85 + x * 0.75 + polvo * 0.23 + 0.08 * sin(u * 2 + tiempo * 0.04);
    luz = exp(-abs(banda) * 6) * max(0, 0.56 + polvo) * (0.52 + nube(u * 5, y * 11) * 0.7);
    rojo = 143 * luz;
    verde = 121 * luz;
    azul = 249 * luz;
  }

  pixeles[indice] = 7 + rojo;
  pixeles[indice + 1] = 6 + verde;
  pixeles[indice + 2] = 6 + azul;
  pixeles[indice + 3] = 255;
}

export function crearTextura(contexto: CanvasRenderingContext2D, tipo: Textura) {
  const { width: ancho, height: alto } = contexto.canvas;
  const imagen = contexto.createImageData(ancho, alto);
  return (tiempo: number) => {
    let indice = 0;
    for (let fila = 0; fila < alto; fila++) {
      for (let columna = 0; columna < ancho; columna++) {
        pintarPixel(tipo, imagen.data, indice, columna / ancho, fila / alto, tiempo);
        indice += 4;
      }
    }
    contexto.putImageData(imagen, 0, 0);
    if (tipo === "via-lactea") cielo(contexto, ancho, alto, tiempo, false);
  };
}
function cielo(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  tiempo: number,
  esAurora: boolean,
) {
  for (const [x, y, r, fase] of estrellas) {
    if (esAurora && r < 0.84) continue;
    const brillo =
      (0.65 + 0.24 * sin(tiempo * 0.42 + fase * 35)) * (esAurora ? 0.55 : exp(-abs(y - 0.85 + x * 0.75) * 3));
    contexto.fillStyle = "rgba(215,229,255," + brillo + ")";
    contexto.fillRect(x * ancho, y * alto, 0.35 + r * r * 1.05, 0.35 + r * r * 1.05);
  }
}
export function dibujarAurora(contexto: CanvasRenderingContext2D, ancho: number, alto: number, tiempo: number) {
  cielo(contexto, ancho, alto, tiempo, true);
  contexto.globalCompositeOperation = "lighter";
  for (let capa = 0; capa < 2; capa++) {
    for (let i = -100; i < ancho + 100; i += 2) {
      const x = i / ancho,
        z = 6 * x + 0.24 * tiempo + capa * 2.6;
      const base =
        alto * (0.31 + 0.12 * sin(z) + 0.064 * sin(2 * z - tiempo * 0.12) + 0.026 * sin(5 * z) + capa * 0.21);
      const brillo = (0.64 + 0.26 * sin(z * 2) + 0.32 * ruido(i * 0.08 + tiempo * 0.3, capa)) * (capa ? 0.57 : 1);
      const largo = alto * (0.45 + 0.15 * cos(z * 3));
      const color = contexto.createLinearGradient(0, base - largo, 0, base + 45);
      color.addColorStop(0, "#381d8100");
      color.addColorStop(0.52, "#5545a834");
      color.addColorStop(0.82, capa ? "#39a2ff68" : "#19d2be74");
      color.addColorStop(0.89, capa ? "#7cbaff90" : "#69ffcdad");
      color.addColorStop(1, "#009f9900");
      contexto.globalAlpha = min(1, max(0, brillo));
      contexto.fillStyle = color;
      contexto.setTransform(1, 0, -0.19, 1, i, base);
      contexto.translate(0, -base);
      contexto.fillRect(0, base - largo, 2.3, largo + 45);
    }
  }
  contexto.resetTransform();
  contexto.globalAlpha = 1;
  contexto.globalCompositeOperation = "source-over";
}
export function dibujarSeda(contexto: CanvasRenderingContext2D, ancho: number, alto: number, tiempo: number) {
  for (let i = 0; i < 125; i++) {
    const k = i / 124;
    contexto.beginPath();
    for (let j = 0; j <= ancho + 5; j += 5) {
      const x = j / ancho;
      const y =
        0.57 +
        0.22 * sin(x * 6 + k * 2 + tiempo * 0.1) +
        0.11 * cos(8 * x - k * 3 - tiempo * 0.08) +
        0.32 * (k - 0.5);
      contexto.lineTo(j, y * alto);
    }
    contexto.strokeStyle = "rgba(255," + (135 + 92 * k) + ",128," + (0.09 + 0.38 * pow(sin(k * 3.14), 2)) + ")";
    contexto.lineWidth = 0.85;
    contexto.stroke();
  }
}
