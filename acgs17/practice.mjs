// Isolated practice policy. This module has no media, storage or network access.
const flags = Object.freeze({
  AUD01:0, AUD02:7, AUD03:0, AUD04:0, AUD05:5,
  AUD06:7, AUD07:7, AUD08:7, AUD09:4, AUD10:5, AUD11:7, AUD12:0,
  AUD13:7, AUD14:5, AUD15:0, AUD16:5, AUD17:5, AUD18:5, AUD19:4, AUD20:5, AUD21:5
});
const steps = Object.freeze({question:4, answer:2, feedback:1});
export function enabled(id, step, action, previous = false) {
  if (typeof step !== 'string' || !Object.hasOwn(steps, step) || !['tap','auto','prepare'].includes(action)) return false;
  if (typeof id !== 'string' || !Object.hasOwn(flags, id)) return previous === true;
  if (id === 'AUD16' && step === 'feedback' && action !== 'tap') return false;
  return Boolean(flags[id] & steps[step]);
}

export function begin(id, voice, question) {
  if (!['emma','daniel'].includes(voice) || typeof question !== 'string' || !question.trim()) return null;
  return Object.freeze({id, voice, question, answer:null, feedback:null});
}

export function evaluate(current, target, answer, feedback) {
  if (!current || target !== current || current.answer !== null) return current;
  if (![answer,feedback].every(x => typeof x === 'string' && x.trim())) return current;
  return Object.freeze({...current, answer, feedback});
}

export function clip(current, target, step, action, previous = false) {
  if (!current || target !== current || !enabled(current.id,step,action,previous)) return null;
  const text = current[step];
  if (typeof text !== 'string' || !text.trim()) return null;
  return Object.freeze({step, voice:current.voice, text, complete:true});
}
