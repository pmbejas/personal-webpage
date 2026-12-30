let semilla = 170;
function azar() {
  semilla = (semilla * 16807) % 2147483647;
  return semilla / 2147483647;
}
const mapa = Float32Array.from({ length: 65536 }, () => azar() - 0.5);
export function ruido(x: number, y: number) {
  const i = Math.floor(x),
    j = Math.floor(y),
    a = (i + j * 256) & 65535;
  let u = x - i,
    v = y - j;
  u = u * u * (3 - 2 * u);
  v = v * v * (3 - 2 * v);
  return (
    (mapa[a] * (1 - u) + mapa[(a + 1) & 65535] * u) * (1 - v) +
    (mapa[(a + 256) & 65535] * (1 - u) + mapa[(a + 257) & 65535] * u) * v
  );
}
export function nube(x: number, y: number) {
  return (
    ruido(x, y) +
    0.49 * ruido(1.8 * x + y, 1.8 * y - x) +
    0.24 * ruido(2.2 * x + 3.6 * y, 2.2 * y - 3.6 * x) +
    0.11 * ruido(x * 8, y * 8) +
    0.05 * ruido(x * 17, y * 17)
  );
}
export const estrellas = Array.from({ length: 2100 }, () => [azar(), azar(), azar(), azar()]);
