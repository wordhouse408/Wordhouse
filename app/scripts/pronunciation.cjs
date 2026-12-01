// Written pronunciation for every word, from the CMU Pronouncing Dictionary (content-src/pron/cmudict.dict, BSD licence).
// Gives US IPA, a UK IPA made by rule (non-rhotic, əʊ, ɒ, ɜː), and an easy respelling such as FAM-uh-lee.
const fs = require('fs');
const path = require('path');

const V = { AA: 'ɑ', AE: 'æ', AH: 'ʌ', AO: 'ɔ', AW: 'aʊ', AY: 'aɪ', EH: 'ɛ', ER: 'ɝ', EY: 'eɪ', IH: 'ɪ', IY: 'i', OW: 'oʊ', OY: 'ɔɪ', UH: 'ʊ', UW: 'u' };
const C = { B: 'b', CH: 'tʃ', D: 'd', DH: 'ð', F: 'f', G: 'ɡ', HH: 'h', JH: 'dʒ', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ŋ', P: 'p', R: 'r', S: 's', SH: 'ʃ', T: 't', TH: 'θ', V: 'v', W: 'w', Y: 'j', Z: 'z', ZH: 'ʒ' };
const SAYV = { AA: 'ah', AE: 'a', AH: 'uh', AO: 'aw', AW: 'ow', AY: 'eye', EH: 'e', ER: 'ur', EY: 'ay', IH: 'i', IY: 'ee', OW: 'oh', OY: 'oy', UH: 'uu', UW: 'oo' };
const SAYC = { B: 'b', CH: 'ch', D: 'd', DH: 'th', F: 'f', G: 'g', HH: 'h', JH: 'j', K: 'k', L: 'l', M: 'm', N: 'n', NG: 'ng', P: 'p', R: 'r', S: 's', SH: 'sh', T: 't', TH: 'th', V: 'v', W: 'w', Y: 'y', Z: 'z', ZH: 'zh' };
const ONSETS = new Set(['P R', 'P L', 'B R', 'B L', 'T R', 'D R', 'K R', 'K L', 'G R', 'G L', 'F R', 'F L', 'TH R', 'SH R', 'S P', 'S T', 'S K', 'S M', 'S N', 'S L', 'S W', 'T W', 'K W', 'D W', 'G W', 'P Y', 'B Y', 'K Y', 'F Y', 'M Y', 'V Y', 'HH Y', 'S P R', 'S T R', 'S K R', 'S P L', 'S K W']);
const SHORT = new Set(['IH', 'EH', 'AE', 'AH', 'UH', 'AA']);

let dict;
function load() {
  if (dict) return dict;
  dict = new Map();
  for (const line of fs.readFileSync(path.join(__dirname, '../content-src/pron/cmudict.dict'), 'utf8').split('\n')) {
    const m = line.match(/^([^\s(]+)(\(\d\))?\s+([^#]+)/);
    if (m && !m[2] && !dict.has(m[1])) dict.set(m[1], m[3].trim().split(' '));
  }
  // Words the dictionary lacks (hand-written, ARPAbet).
  const extra = { verbose: 'V ER0 B OW1 S', counterargument: 'K AW1 N T ER0 AA2 R G Y AH0 M AH0 N T', liaise: 'L IY0 EY1 Z', begrudging: 'B IH0 G R AH1 JH IH0 NG', simile: 'S IH1 M AH0 L IY0', chiasmus: 'K AY0 AE1 Z M AH0 S', tricolon: 'T R AY1 K OW0 L AH0 N', candour: 'K AE1 N D ER0' };
  for (const [k, v] of Object.entries(extra)) dict.set(k, v.split(' '));
  return dict;
}

/** Split phones into syllables: [{on:[], v:'AE1', co:[]}] using maximal onset, but a stressed short vowel keeps one consonant. */
function syllables(ph) {
  const vi = ph.map((p, i) => (/\d$/.test(p) ? i : -1)).filter((i) => i >= 0);
  if (!vi.length) return null;
  const syl = vi.map((i) => ({ on: [], v: ph[i], co: [] }));
  syl[0].on = ph.slice(0, vi[0]);
  syl[syl.length - 1].co = ph.slice(vi[vi.length - 1] + 1);
  for (let k = 0; k < vi.length - 1; k++) {
    const mid = ph.slice(vi[k] + 1, vi[k + 1]);
    let split = mid.length; // how many go to the coda
    for (let j = 0; j <= mid.length; j++) {
      const on = mid.slice(j);
      if (on.length <= 1 || ONSETS.has(on.join(' '))) { split = j; break; }
    }
    const pv = ph[vi[k]];
    if (split === 0 && mid.length && /1$/.test(pv) && SHORT.has(pv.slice(0, -1)) && mid[0] !== 'R') split = 1;
    syl[k].co = mid.slice(0, split);
    syl[k + 1].on = mid.slice(split);
  }
  return syl;
}

function vowelUS(v, last) {
  const b = v.slice(0, -1), s = v.slice(-1);
  if (b === 'AH' && s === '0') return 'ə';
  if (b === 'ER') return s === '0' ? 'ɚ' : 'ɝ';
  if (b === 'IY' && s === '0' && last) return 'i';
  return V[b];
}
function vowelUK(v, spell, nextR, last) {
  const b = v.slice(0, -1), s = v.slice(-1);
  if (b === 'AH' && s === '0') return 'ə';
  if (b === 'ER') return s === '0' ? 'ə' : 'ɜː';
  if (b === 'OW') return 'əʊ';
  if (b === 'AA') return nextR ? 'ɑː' : /o/.test(spell) ? 'ɒ' : 'ɑː';
  if (b === 'AO') return nextR ? 'ɔː' : /o/.test(spell) && !/au|aw|ough|al/.test(spell) ? 'ɒ' : 'ɔː';
  if (b === 'IY') return s === '0' && last ? 'i' : 'iː';
  if (b === 'UW') return 'uː';
  if (b === 'EH' && nextR) return 'eə';
  if (b === 'IH' && nextR) return 'ɪə';
  if (b === 'UH' && nextR) return 'ʊə';
  if (b === 'EH') return 'e';
  return V[b];
}

function one(word) {
  const ph = load().get(word.toLowerCase());
  if (!ph) return null;
  const syl = syllables(ph);
  if (!syl) return null;
  const mark = (s) => (/1$/.test(s.v) ? 'ˈ' : /2$/.test(s.v) && syl.length > 2 ? 'ˌ' : '');
  const flat = syl.flatMap((s) => [...s.on, s.v, ...s.co]);
  let us = '', uk = '', say = [];
  let idx = 0;
  syl.forEach((s, k) => {
    const last = k === syl.length - 1;
    const m = syl.length > 1 ? mark(s) : '';
    us += m + s.on.map((c) => C[c]).join('') + vowelUS(s.v, last) + s.co.map((c) => C[c]).join('');
    // UK: drop R unless a vowel follows it.
    const ukC = (arr, start) =>
      arr
        .map((c, j) => {
          const after = flat[start + j + 1];
          return c === 'R' && !(after && /\d$/.test(after)) ? '' : C[c];
        })
        .join('');
    const onStart = idx, vPos = idx + s.on.length, coStart = vPos + 1;
    const nextR = flat[coStart] === 'R' && !(flat[coStart + 1] && /\d$/.test(flat[coStart + 1]));
    uk += m + ukC(s.on, onStart) + vowelUK(s.v, word.toLowerCase(), nextR, last) + ukC(s.co, coStart);
    idx = coStart + s.co.length;
    let piece = s.on.map((c) => SAYC[c]).join('') + SAYV[s.v.slice(0, -1)] + s.co.map((c) => SAYC[c]).join('');
    if (/1$/.test(s.v) && syl.length > 1) piece = piece.toUpperCase();
    say.push(piece);
  });
  return { us, uk, say: say.join('-') };
}

/** Pronunciation of a word or phrase, or null when a part is unknown. */
function pronounce(text) {
  const parts = text.toLowerCase().replace(/[^a-z' -]/g, '').split(/[\s-]+/).filter(Boolean);
  const r = parts.map(one);
  if (!parts.length || r.some((x) => !x)) return null;
  return { us: `/${r.map((x) => x.us).join(' ')}/`, uk: `/${r.map((x) => x.uk).join(' ')}/`, say: r.map((x) => x.say).join(' ') };
}
module.exports = { pronounce };
if (require.main === module) for (const w of process.argv.slice(2)) console.log(w, pronounce(w));
