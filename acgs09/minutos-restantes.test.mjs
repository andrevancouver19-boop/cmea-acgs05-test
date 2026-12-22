import test from 'node:test';
import assert from 'node:assert/strict';
import { minutosRestantes } from './minutos-restantes.mjs';

function medir(fn) {
  const pontos = [-1, 0, 1, 2, 59, 60, 61, 90, 119, 120, 121, 720, 1438, 1439, 1440, 1441];
  let total = 0, falhas = 0;
  const exemplos = [];
  function conferir(inicio, fim, agora, esperado) {
    const obtido = fn(inicio, fim, agora);
    total++;
    if (obtido !== esperado) {
      falhas++;
      if (exemplos.length < 8) exemplos.push({inicio, fim, agora, esperado, obtido});
    }
  }
  for (const inicio of pontos) for (const fim of pontos) for (const agora of pontos) {
    let esperado = null;
    if (inicio >= 0 && inicio < fim && fim <= 1440 && agora >= 0 && agora < 1440) {
      esperado = 0;
      if (agora >= inicio) for (let m = agora; m < fim; m++) esperado++;
    }
    conferir(inicio, fim, agora, esperado);
  }
  for (const valor of [null, undefined, true, false, 1.5, '1', '', NaN, Infinity, -Infinity, [], {}, 1n, Symbol('x')]) {
    for (let i = 0; i < 3; i++) {
      const args = [0, 60, 30];
      args[i] = valor;
      conferir(...args, null);
    }
  }
  return { total, falhas, exemplos };
}

test('conta a partir do início e exclui o minuto final', () => {
  for (const [agora, esperado] of [[59, 0], [60, 60], [61, 59], [90, 30], [119, 1], [120, 0], [121, 0]]) {
    assert.equal(minutosRestantes(60, 120, agora), esperado);
  }
});

test('cobre um único minuto e os dois limites do dia', () => {
  assert.equal(minutosRestantes(0, 1440, 0), 1440);
  assert.equal(minutosRestantes(1439, 1440, 1439), 1);
  assert.equal(minutosRestantes(0, 1440, 1440), null);
});

test('rejeita janelas inválidas e entradas sem coerção', () => {
  for (const args of [[30, 30, 30], [2, 1, 1], [1380, 60, 0], [0, 60], [0, 60, '1'], [0, 60, true], [0, 60, 2.5]]) {
    assert.equal(minutosRestantes(...args), null);
  }
});

test('confere o resultado por contagem minuto a minuto e testa tipos inválidos', () => {
  const medicao = medir(minutosRestantes);
  assert.equal(medicao.total, 4138);
  assert.deepEqual(medicao.exemplos, []);
  assert.equal(medicao.falhas, 0);
});
