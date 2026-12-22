export function minutosRestantes(inicio, fim, agora) {
  if (![inicio, fim, agora].every(Number.isInteger)) return null;
  if (inicio < 0 || inicio >= fim || fim > 1440 || agora < 0 || agora >= 1440) return null;
  return inicio <= agora && agora < fim ? fim - agora : 0;
}
