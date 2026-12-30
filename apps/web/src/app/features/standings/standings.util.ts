// Convierte los puntos a su representación de ajedrez: 3.5 -> "3½", 0.5 -> "½".
export function formatPoints(points: number): string {
  const whole = Math.floor(points);
  const hasHalf = Math.abs(points - whole - 0.5) < Number.EPSILON;

  if (!hasHalf) {
    return String(whole);
  }

  return whole === 0 ? '½' : `${whole}½`;
}
