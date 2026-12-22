import { test } from 'node:test';
import * as policy from './practice.mjs';

function verify(api, first = 'ISOLATION') {
  const {begin, enabled, evaluate, clip} = api;
  let checks = 0, matrix = 0;
  function must(condition, label) {
    checks++;
    if (!condition) throw Error('Practice check failed ' + label);
  }
  // Independent specification by stage. No dependency on the implementation masks.
  const ids = {
    question:[2,5,6,7,8,9,10,11,13,14,16,17,18,19,20,21],
    answer:[2,6,7,8,11,13],
    feedback:[2,5,6,7,8,10,11,13,14,16,17,18,20,21]
  };
  const groups = {
    ISOLATION() {
      for (const id of ['AUD06','AUD07','AUD16','unmapped',null]) {
        const start = begin(id,'emma','prompt');
        const turn = evaluate(start,start,'wrong student answer','separate coaching');
        const spoken = clip(turn,turn,'feedback','tap',true);
        must(spoken?.text === 'separate coaching' && !spoken.text.includes('wrong student answer'),'separate');
        must(clip(start,start,'answer','tap',true) === null && clip(start,start,'feedback','tap',true) === null,'early');
        must(evaluate(turn,turn,'other','late') === turn,'repeat');
        must(clip(turn,start,'question','tap',true) === null,'old question');
      }
    },
    MANUAL() {
      const t = begin('AUD16','daniel','prompt');
      const end = evaluate(t,t,'response','comment');
      must(clip(end,end,'feedback','tap')?.text === 'comment','manual');
      for (const a of ['auto','prepare']) must(!clip(end,end,'feedback',a),'manual only');
      for (const a of ['tap','auto','prepare']) must(!clip(end,end,'answer',a),'no narration');
      for (const id of ['AUD12','AUD19']) must(!enabled(id,'feedback','tap',true),'silent');
    },
    TRANSITION() {
      const a = begin('AUD07','daniel','initial');
      const b = begin('AUD12','daniel','next');
      const c = begin('AUD07','daniel','initial');
      for (const live of [b,c,null]) {
        must(clip(live,a,'question','auto') === null,'stale media');
        must(evaluate(live,a,'answer','comment') === live,'stale grade');
      }
      must(evaluate(a,a,' ','f') === a && evaluate(a,a,'a','') === a,'empty');
      must(begin('AUD07','other','q') === null,'invalid voice');
    },
    FALLBACK() {
      for (const id of [null,undefined,'AUD99','aud07',' AUD07','toString','__proto__']) {
        for (const inherited of [true,false]) {
          must(enabled(id,'question','tap',inherited) === inherited,'fallback');
          must(!enabled(id,'other','tap',inherited),'unknown stage');
          must(!enabled(id,'answer','other',inherited),'unknown action');
        }
      }
    }
  };
  if (!Object.hasOwn(groups,first)) throw Error('Unknown priority');
  const order = [first,...Object.keys(groups).filter(g => g !== first)];
  for (const group of order) groups[group]();
  for (let i=1;i<=21;i++) {
    const id = 'AUD' + String(i).padStart(2,'0');
    for (const voice of ['emma','daniel']) {
      const q = begin(id,voice,'Q');
      const t = evaluate(q,q,'A','F');
      for (const step of Object.keys(ids)) {
        for (const action of ['tap','auto','prepare']) {
          const expect = ids[step].includes(i) && !(i === 16 && step === 'feedback' && action !== 'tap');
          const out = clip(t,t,step,action,true);
          must(expect ? out?.text === {question:'Q',answer:'A',feedback:'F'}[step] &&
            out.voice === voice && out.complete === true && out.step === step : out === null, id+' '+voice+' '+step+' '+action);
          matrix++;
        }
      }
    }
  }
  must(matrix === 378,'matrix size');
  return {checks,matrix,order};
}

test('21 explicit activities, two voices, three stages, three actions', () => {
  verify(policy);
});
