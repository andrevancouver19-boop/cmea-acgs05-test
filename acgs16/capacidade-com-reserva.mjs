export function capacidadeComReserva(minutos, duracao, pausa, reserva) {
  if (![minutos, duracao, pausa, reserva].every(Number.isInteger)) return null;
  if (minutos < 0 || minutos > 1440 || duracao < 1 || duracao > 1440 || pausa < 0 || pausa > 1440 || reserva < 0 || reserva > 1440) return null;
  return Math.floor((Math.max(0, ((minutos - reserva) + pausa)) / (duracao + pausa)));
}
