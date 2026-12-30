import { ColoresTemaHumo } from "./tiposEfectoFondo";

export interface MotaLuzBokeh {
  coordenadaX: number;
  coordenadaY: number;
  velocidadX: number;
  velocidadY: number;
  radioMota: number;
  opacidadMaxima: number;
  faseParpadeo: number;
  tipoProfundidad: "fondo-difuso" | "medio-suave" | "frente-nitido";
}

export function crearListaMotasBokeh(ancho: number, alto: number): MotaLuzBokeh[] {
  const cantidad = ancho < 768 ? 28 : 54;
  const listaMotas: MotaLuzBokeh[] = [];

  for (let indice = 0; indice < cantidad; indice++) {
    let tipoProfundidad: MotaLuzBokeh["tipoProfundidad"] = "frente-nitido";
    let radioMota = 1.2 + Math.random() * 1.6;
    let opacidadMaxima = 0.5 + Math.random() * 0.4;

    if (indice % 5 === 0) {
      tipoProfundidad = "fondo-difuso";
      radioMota = 16 + Math.random() * 24;
      opacidadMaxima = 0.12 + Math.random() * 0.1;
    } else if (indice % 3 === 0) {
      tipoProfundidad = "medio-suave";
      radioMota = 4 + Math.random() * 5;
      opacidadMaxima = 0.22 + Math.random() * 0.16;
    }

    listaMotas.push({
      coordenadaX: Math.random() * ancho,
      coordenadaY: Math.random() * alto,
      velocidadX: (Math.random() - 0.5) * 0.2,
      velocidadY: -(0.14 + Math.random() * 0.3),
      radioMota,
      opacidadMaxima,
      faseParpadeo: Math.random() * Math.PI * 2,
      tipoProfundidad,
    });
  }

  return listaMotas;
}

export function actualizarYDibujarMotasBokeh(
  contextoDifuso: CanvasRenderingContext2D,
  contextoNitido: CanvasRenderingContext2D,
  listaMotas: MotaLuzBokeh[],
  ancho: number,
  alto: number,
  tiempo: number,
  colores: ColoresTemaHumo
): void {
  for (const mota of listaMotas) {
    mota.coordenadaX += mota.velocidadX + Math.sin(tiempo * 0.65 + mota.faseParpadeo) * 0.14;
    mota.coordenadaY += mota.velocidadY;

    if (mota.coordenadaY < -40) {
      mota.coordenadaY = alto + 35;
      mota.coordenadaX = Math.random() * ancho;
    }

    const factorParpadeo = 0.5 + 0.5 * Math.sin(tiempo * 1.5 + mota.faseParpadeo);
    const opacidadActual = mota.opacidadMaxima * factorParpadeo;

    if (mota.tipoProfundidad === "fondo-difuso") {
      contextoDifuso.beginPath();
      contextoDifuso.arc(mota.coordenadaX, mota.coordenadaY, mota.radioMota, 0, Math.PI * 2);
      contextoDifuso.fillStyle = `rgba(${colores.acentoClaroRgb}, ${opacidadActual})`;
      contextoDifuso.fill();
    } else if (mota.tipoProfundidad === "medio-suave") {
      const gradienteOrbe = contextoNitido.createRadialGradient(
        mota.coordenadaX,
        mota.coordenadaY,
        0,
        mota.coordenadaX,
        mota.coordenadaY,
        mota.radioMota
      );
      gradienteOrbe.addColorStop(0, `rgba(255, 255, 255, ${opacidadActual})`);
      gradienteOrbe.addColorStop(0.5, `rgba(${colores.acentoClaroRgb}, ${opacidadActual * 0.7})`);
      gradienteOrbe.addColorStop(1, "rgba(0, 0, 0, 0)");

      contextoNitido.fillStyle = gradienteOrbe;
      contextoNitido.beginPath();
      contextoNitido.arc(mota.coordenadaX, mota.coordenadaY, mota.radioMota, 0, Math.PI * 2);
      contextoNitido.fill();
    } else {
      contextoNitido.beginPath();
      contextoNitido.arc(mota.coordenadaX, mota.coordenadaY, mota.radioMota, 0, Math.PI * 2);
      contextoNitido.fillStyle = `rgba(245, 250, 255, ${opacidadActual})`;
      contextoNitido.fill();
    }
  }
}

export function dibujarRayosCenitales(
  contextoDifuso: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  tiempo: number,
  colores: ColoresTemaHumo
): void {
  const posicionesOrigenX = [ancho * 0.18, ancho * 0.5, ancho * 0.82];

  posicionesOrigenX.forEach((origenX, indice) => {
    const oscilacion = Math.sin(tiempo * 0.35 + indice * 1.7) * 65;
    const destinoInferiorX = origenX + 180 + oscilacion;
    const anchoSuperior = 90 + indice * 20;
    const anchoInferior = 290 + indice * 45;
    const opacidadHaz = (0.095 + 0.03 * Math.sin(tiempo * 0.5 + indice)) * 1.15;

    const gradienteHaz = contextoDifuso.createLinearGradient(origenX, 0, destinoInferiorX, alto * 0.94);
    gradienteHaz.addColorStop(0, `rgba(${colores.acentoClaroRgb}, ${opacidadHaz * 1.4})`);
    gradienteHaz.addColorStop(0.45, `rgba(${colores.acentoRgb}, ${opacidadHaz * 0.8})`);
    gradienteHaz.addColorStop(0.8, `rgba(225, 232, 245, ${opacidadHaz * 0.32})`);
    gradienteHaz.addColorStop(1, "rgba(7, 6, 6, 0)");

    contextoDifuso.fillStyle = gradienteHaz;
    contextoDifuso.beginPath();
    contextoDifuso.moveTo(origenX - anchoSuperior * 0.5, -20);
    contextoDifuso.lineTo(origenX + anchoSuperior * 0.5, -20);
    contextoDifuso.lineTo(destinoInferiorX + anchoInferior * 0.5, alto * 0.96);
    contextoDifuso.lineTo(destinoInferiorX - anchoInferior * 0.5, alto * 0.96);
    contextoDifuso.closePath();
    contextoDifuso.fill();
  });
}
