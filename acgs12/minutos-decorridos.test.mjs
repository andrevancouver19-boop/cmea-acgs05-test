import { test } from 'node:test';
import assert from 'node:assert/strict';
import { minutosDecorridos } from './minutos-decorridos.mjs';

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
  for (const [inicio, fim] of [[0, 1], [0, 1440], [60, 120], [300, 905], [1439, 1440]]) {
    let completos = 0;
    for (let agora = 0; agora < 1440; agora++) {
      conferir([inicio, fim, agora], completos);
      if (agora >= inicio && agora < fim) completos++;
    }
  }
  for (const args of [[-1, 20, 0], [5, 5, 5], [8, 7, 8], [0, 1441, 5], [1, 2, -1], [1, 2, 1440]]) {
    conferir(args, null);
  }
  for (const valor of [true, false, null, undefined, NaN, Infinity, 0.5, '1', [], {}]) {
    for (let i = 0; i < 3; i++) {
      const args = [1, 10, 3];
      args[i] = valor;
      conferir(args, null);
    }
  }
  return { total, falhas, exemplos };
}

test('limites, contagem minuto a minuto e entradas inválidas', () => {
  assert.deepEqual(verificar(minutosDecorridos), { total: 7236, falhas: 0, exemplos: [] });
});
