import { test } from 'node:test';
import assert from 'node:assert/strict';
import { capacidadeComReserva } from './capacidade-com-reserva.mjs';

function testar(calcular) {
  let total = 0, falhas = 0;
  const exemplos = [];
  const grupos = {};
  function conferir(grupo, args, esperado) {
    total++;
    const obtido = calcular(...args);
    if (!Object.is(obtido, esperado)) {
      falhas++;
      grupos[grupo] = (grupos[grupo] || 0) + 1;
      if (exemplos.length < 10) exemplos.push({ grupo, args, esperado, obtido });
    }
  }
  // O relógio avança ao terminar cada sessão. Uma pausa só afeta a próxima.
  const pares = [[1,0],[1,1],[20,5],[45,15],[60,0],[30,1440],[719,2],[1440,1440]];
  for (const reserva of [0,1,7,60,719,1440]) {
    for (const [d,p] of pares) {
      let n = 0, fim = reserva + d;
      for (let m = 0; m <= 1440; m++) {
        if (m === fim) { n++; fim += p + d; }
        conferir('reserva_' + reserva, [m,d,p,reserva], n);
      }
    }
  }
  // Outros intervalos com pontos imediatamente antes e depois de um término.
  for (let i = 1; i <= 400; i++) {
    const d = 1 + (i * 73) % 173, p = (i * 13) % 77, r = (i * 29) % 175;
    const n = 1 + (i % 5);
    let fim = r;
    for (let j = 1; j <= n; j++) fim += d + (j === 1 ? 0 : p);
    for (let m = fim - 1; m <= fim + 1; m++) {
      let tempo = r, count = 0;
      while (tempo + d <= m) { count++; tempo += d + p; }
      conferir('fronteiras', [m,d,p,r], count);
    }
  }
  for (let i = 0; i < 4; i++) {
    for (const v of [-1,1441,true,false,null,undefined,NaN,Infinity,-Infinity,0.5,'1',[],{},new Number(1)]) {
      const a = [60,15,5,4];
      a[i] = v;
      conferir('invalido', a, null);
    }
  }
  conferir('invalido', [30,0,1,0], null);
  // #441. A reserva antecede a primeira sessão. Só há pausa entre sessões.
  conferir('reserva_441', [10,5,2,4], 1);
  conferir('pausa_441', [15,5,2,0], 2);
  // Com um minuto de reserva, as sessões terminam nos minutos 6, 13, 20 e 27.
  conferir('antes_441', [19,5,2,1], 2);
  conferir('exato_441', [20,5,2,1], 3);
  conferir('depois_441', [21,5,2,1], 3);
  // #450. Para cada reserva, acompanhe o trabalho e o descanso minuto a minuto.
  // A contagem aumenta ao concluir a sessão. A pausa só afeta uma sessão futura.
  for (let reserva = 0; reserva <= 1440; reserva++) {
    let trabalho = 5, descanso = 0, concluidas = 0;
    for (let minuto = 0; minuto <= 1440; minuto++) {
      if (minuto > reserva) {
        if (descanso > 0) descanso--;
        else if (--trabalho === 0) {
          concluidas++;
          trabalho = 5;
          descanso = 2;
        }
      }
      conferir('relogio_450', [minuto,5,2,reserva], concluidas);
    }
  }
  return { total, falhas, exemplos, grupos };
}

test('Capacidade com reserva inicial, pausas, limites e tipos', () => {
  assert.deepEqual(testar(capacidadeComReserva), { total: 2146911, falhas: 0, exemplos: [], grupos: {} });
});
