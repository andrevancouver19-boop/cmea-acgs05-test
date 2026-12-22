/** Minutos em comum entre dois intervalos [início, fim) do mesmo dia.
 * Use minutos desde a meia-noite. Apenas o fim pode ser 1440.
 * Retorna null para dados inválidos e 0 para intervalos válidos sem sobreposição.
 */
export function minutosEmComum(inicioA, fimA, inicioB, fimB) {
  const limites = [inicioA, fimA, inicioB, fimB];
  if (!limites.every(valor => Number.isInteger(valor) && valor >= 0 && valor <= 1440)) {
    return null;
  }
  if (inicioA >= fimA || inicioB >= fimB) return null;
  return Math.max(0, Math.min(fimA, fimB) - Math.max(inicioA, inicioB));
}
