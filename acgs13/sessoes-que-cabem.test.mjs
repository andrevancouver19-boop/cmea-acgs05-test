import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sessoesQueCabem } from './sessoes-que-cabem.mjs';

function verificar(calcular) {
  let total = 0;
  let falhas = 0;
  const exemplos = [];
  function conferir(args, esperado) {
    total++;
    const obtido = calcular(...args);
    if (obtido !== esperado) {
      falhas++;
      if (exemplos.length < 3) exemplos.push({ args, esperado, obtido });
    }
  }
  for (const [duracao, pausa] of [[1, 0], [1, 1], [20, 5], [45, 15], [60, 0], [30, 1440], [719, 2], [1440, 1440]]) {
    let completas = 0;
    let proximoFim = duracao;
    for (let minutos = 0; minutos <= 1440; minutos++) {
      if (minutos === proximoFim) {
        completas++;
        proximoFim += pausa + duracao;
      }
      conferir([minutos, duracao, pausa], completas);
    }
  }
  for (const args of [[-1, 20, 0], [1441, 20, 0], [30, 0, 1], [30, -1, 0], [30, 1441, 1], [30, 10, -1], [30, 10, 1441]]) {
    conferir(args, null);
  }
  for (const valor of [true, false, null, undefined, NaN, Infinity, -Infinity, 0.5, '1', [], {}, new Number(1)]) {
    for (let i = 0; i < 3; i++) {
      const args = [60, 15, 5];
      args[i] = valor;
      conferir(args, null);
    }
  }
  return { total, falhas, exemplos };
}

test('sessões completas, pausas intermediárias, limites e tipos', () => {
  assert.deepEqual(verificar(sessoesQueCabem), { total: 11571, falhas: 0, exemplos: [] });
});
