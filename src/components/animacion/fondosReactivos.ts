import { estrellas, nube } from "./ruidoAmbiental";
const { floor, sin, cos, abs, exp, min, max } = Math;
export interface Puntero {
  x: number;
  y: number;
}
function halo(
  contexto: CanvasRenderingContext2D,
  x: number,
  y: number,
  radio: number,
  color: string,
  brillo: number,
) {
  const luz = contexto.createRadialGradient(x, y, 0, x, y, radio);
  luz.addColorStop(0, "rgba(" + color + "," + brillo + ")");
  luz.addColorStop(1, "rgba(" + color + ",0)");
  contexto.fillStyle = luz;
  contexto.fillRect(x - radio, y - radio, radio * 2, radio * 2);
}
function trazo(
  contexto: CanvasRenderingContext2D,
  x: number,
  y: number,
  u: number,
  v: number,
  color: string,
  grosor = 1,
) {
  contexto.strokeStyle = color;
  contexto.lineWidth = grosor;
  contexto.beginPath();
  contexto.moveTo(x, y);
  contexto.lineTo(u, v);
  contexto.stroke();
}
function circuito(contexto: CanvasRenderingContext2D, tiempo: number, paso: number, datos: number[]) {
  const { width: ancho, height: alto } = contexto.canvas;
  const [a, b, r, f] = datos;
  const x = Math.floor((a * ancho) / paso) * paso + 0.5,
    y = Math.floor((b * alto) / paso) * paso + 0.5;
  const sentido = r > 0.5 ? 1 : -1;
  const color = f > 0.73 ? "146,128,255" : "38,212,255";
  const avance = (tiempo * (0.35 + 0.35 * r) + f * 7) % 7;
  const punto = (s: number): [number, number] => [
    x + sentido * min(s - 3, 0) * paso,
    y + max(0, s - 3) * (a > 0.5 ? 1 : -1) * paso,
  ];
  for (let i = 0; i < 28; i++) {
    const s = avance - i * 0.052;
    if (s < 0 || s > 6) continue;
    trazo(contexto, ...punto(s), ...punto(s - 0.054), "rgba(" + color + "," + 0.88 * (1 - i / 28) + ")", 1.7);
  }
  if (avance > 6) return;
  const [u, v] = punto(avance);
  halo(contexto, u, v, 17, color, 0.45);
  contexto.fillStyle = "#b2f7ff";
  contexto.fillRect(u - 1.5, v - 1.5, 3, 3);
}
export function dibujarReticula(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  tiempo: number,
  puntero: Puntero,
) {
  const paso = ancho < 650 ? 44 : 68;
  const base = "rgba(51,168,221,.155)";
  for (let x = 0.5; x < ancho; x += paso) trazo(contexto, x, 0, x, alto, base);
  for (let y = 0.5; y < alto; y += paso) trazo(contexto, 0, y, ancho, y, base);
  for (let x = 0.5; x < ancho; x += paso) {
    for (let y = 0.5; y < alto; y += paso) {
      const distancia = Math.hypot(x - puntero.x, y - puntero.y);
      const luz = max(0, 1 - distancia / 190);
      const color = "rgba(86,209,255," + (0.32 + luz * 0.65) + ")";
      trazo(contexto, x - 3, y, x + 3, y, color);
      trazo(contexto, x, y - 3, x, y + 3, color);
      if (luz > 0) halo(contexto, x, y, 28, "30,186,255", luz * 0.55);
    }
  }
  halo(contexto, puntero.x, puntero.y, 200, "15,145,255", 0.18);
  const cantidad = min(36, Math.ceil((ancho * alto) / 47000) + 5);
  for (let i = 0; i < cantidad; i++) circuito(contexto, tiempo, paso, estrellas[i]);
}
export function crearPolvo(ancho: number, alto: number) {
  const polvo = document.createElement("canvas");
  polvo.width = 460;
  polvo.height = Math.round((460 * alto) / ancho);
  const fondo = polvo.getContext("2d");
  if (!fondo) return null;
  const capa = fondo.createImageData(polvo.width, polvo.height);
  for (let i = 0; i < capa.data.length; i += 4) {
    const x = ((i / 4) % 460) / 460,
      y = floor(i / 1840) / polvo.height;
    const giro = nube(x * 4, y * 4);
    const gas = nube(x * 6 + giro * 2, y * 5 + giro);
    const curva = y - 0.51 - 0.22 * sin(x * 6.6 + 2) - giro * 0.22;
    const densidad = exp(-abs(curva) * 6) * max(0.04, 0.49 + gas + giro * 0.45);
    const violeta = 0.5 + 0.5 * cos(x * 10 + giro * 3);
    capa.data[i] = (16 + violeta * 116) * densidad;
    capa.data[i + 1] = (148 - violeta * 92) * densidad;
    capa.data[i + 2] = 211 * densidad;
    capa.data[i + 3] = 255;
  }
  fondo.putImageData(capa, 0, 0);
  return polvo;
}
export function dibujarNebulosa(
  contexto: CanvasRenderingContext2D,
  ancho: number,
  alto: number,
  tiempo: number,
  puntero: Puntero,
  polvo: HTMLCanvasElement | null,
) {
  contexto.save();
  contexto.globalCompositeOperation = "lighter";
  if (polvo)
    contexto.drawImage(polvo, -40 + 35 * sin(tiempo * 0.07), -30 + 24 * cos(tiempo * 0.08), ancho + 80, alto + 60);
  halo(contexto, puntero.x, puntero.y, 180, "39,143,245", 0.23);
  const cantidad = min(130, Math.ceil((ancho * alto) / 10700) + 12);
  const puntos: number[][] = [];
  for (let i = 0; i < cantidad; i++) {
    const [a, b, r, f] = estrellas[i];
    let x = a * ancho + 18 * sin(tiempo * 0.19 + f * 18),
      y = b * alto + 18 * cos(tiempo * 0.16 + r * 14);
    const fuerza = max(0, 1 - Math.hypot(x - puntero.x, y - puntero.y) / 195);
    x += (puntero.x - x) * fuerza * 0.44;
    y += (puntero.y - y) * fuerza * 0.44;
    if (fuerza) trazo(contexto, x, y, puntero.x, puntero.y, "rgba(151,223,255," + fuerza * 0.8 + ")");
    for (const [u, v] of puntos) {
      const cercania = 1 - Math.hypot(x - u, y - v) / min(155, ancho * 0.32);
      if (cercania > 0) trazo(contexto, x, y, u, v, "rgba(112,189,255," + cercania * (0.42 + fuerza * 0.55) + ")");
    }
    puntos.push([x, y]);
    const radio = 0.65 + r * 1.3 + fuerza;
    halo(contexto, x, y, radio * 7, "82,168,255", 0.12 + r * 0.24 + fuerza * 0.3);
    contexto.beginPath();
    contexto.arc(x, y, radio, 0, Math.PI * 2);
    contexto.fillStyle = "rgba(194,233,255," + (0.63 + 0.23 * sin(tiempo * 0.57 + f * 35)) + ")";
    contexto.fill();
  }
  contexto.restore();
}
