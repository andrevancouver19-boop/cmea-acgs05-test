import test from 'node:test';
import assert from 'node:assert/strict';
import { minutosEmComum } from './sobreposicao.mjs';

test('sobreposição parcial, total, contida e ausente', () => {
  for (const [a, b, c, d, esperado] of [
    [480, 600, 570, 720, 30], [0, 1440, 0, 1440, 1440],
    [0, 1440, 1439, 1440, 1], [10, 20, 12, 15, 3],
    [15, 16, 16, 17, 0], [60, 90, 100, 120, 0], [0, 1, 0, 1, 1],
  ]) {
    assert.equal(minutosEmComum(a, b, c, d), esperado);
    assert.equal(minutosEmComum(c, d, a, b), esperado);
  }
});

test('rejeita intervalos vazios, invertidos ou que cruzam a meia-noite', () => {
  for (const [a, b] of [[0, 0], [600, 600], [1440, 1440], [1380, 60], [12, 9]]) {
    assert.equal(minutosEmComum(a, b, 0, 1440), null);
    assert.equal(minutosEmComum(0, 1440, a, b), null);
  }
});

test('rejeita valores inválidos em qualquer posição sem coerção', () => {
  for (const valor of [-1, 1441, 5.5, '5', false, true, null, undefined, NaN,
    Infinity, -Infinity, 5n, [], {}, Symbol('x')]) {
    for (let i = 0; i < 4; i++) {
      const args = [0, 10, 1, 9];
      args[i] = valor;
      assert.equal(minutosEmComum(...args), null);
    }
  }
  assert.equal(minutosEmComum(0, 1, 0), null);
});

test('confere 10.000 combinações por contagem minuto a minuto', () => {
  const pontos = [0, 1, 2, 59, 60, 61, 720, 1438, 1439, 1440];
  for (const a of pontos) for (const b of pontos) {
    for (const c of pontos) for (const d of pontos) {
      let esperado = null;
      if (a < b && c < d) {
        esperado = 0;
        for (let m = a; m < b; m++) if (c <= m && m < d) esperado++;
      }
      assert.equal(minutosEmComum(a, b, c, d), esperado);
    }
  }
});
