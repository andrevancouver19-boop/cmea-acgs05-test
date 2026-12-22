/** Máximo de sessões completas com pausa somente entre sessões. Valores em minutos. */
export function sessoesQueCabem(minutos, duracao, pausa) {
  if (![minutos, duracao, pausa].every(Number.isInteger)) return null;
  if (minutos < 0 || minutos > 1440 || duracao < 1 || duracao > 1440 || pausa < 0 || pausa > 1440) return null;
  return Math.floor((minutos + pausa) / (duracao + pausa));
}
