// Formatos fijos del sistema de diseño. Iguales en español e inglés.

/** Soles siempre como "S/ 1.00": con espacio y dos decimales. */
export function formatFare(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

/** Hora en 24 h: "10:24". */
export function formatTime(date: Date): string {
  const h = String(date.getHours()).padStart(2, '0');
  const m = String(date.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}
