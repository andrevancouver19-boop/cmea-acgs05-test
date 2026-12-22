/** Minutos completos já decorridos na janela [inicio, fim) de um único dia. */
export function minutosDecorridos(inicio, fim, agora) {
  if (![inicio, fim, agora].every(Number.isInteger)) return null;
  if (inicio < 0 || inicio >= fim || fim > 1440 || agora < 0 || agora >= 1440) return null;
  if (agora <= inicio) return 0;
  return Math.min(agora, fim) - inicio;
}
