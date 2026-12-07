'use strict';
/* Text normalisation and tokenisation for English and Arabic, shared by indexing and querying so
   both sides agree. Arabic: diacritics and tatweel removed, alef, ya, ta marbuta and hamza forms
   unified, Arabic-Indic digits mapped to ASCII, common prefixes and suffixes lightly stripped.
   English: lower case, possessives and common inflections lightly stripped. */

const AR_DIACRITICS = /[ً-ٰٟۖ-ۭـ]/g;
const AR_DIGITS = /[٠-٩۰-۹]/g;
const ARABIC = /[؀-ۿ]/;

const EN_STOP = new Set(('a an and are as at be been being but by can could do does for from had has have how i if in into is it its ' +
  'of on or our over such than that the their them then there these they this those to was we were what when where which while who ' +
  'whom why will with would you your about across after also any between both each more most other some only own same so very ' +
  'via per not no nor up out off all may might must should shall us he she his her him one two latest new recent use used using').split(' '));
const AR_STOP = new Set(('في من على الى إلى عن مع هذا هذه ذلك تلك التي الذي الذين هو هي هم ما ماذا كيف متى أين اين لماذا هل او أو ' +
  'ثم كما لكن بين كل بعض قد لقد كان كانت يكون تكون عند عندما حيث اي أي ان أن إن لا لم لن بل حتى ضمن خلال دون غير ' +
  'عبر بعد قبل منذ وفق نحو لدى اكثر أكثر احدث أحدث جديد جديدة').split(' ').map(w => normalizeArabic(w)));

function normalizeArabic(s) {
  return s.replace(AR_DIACRITICS, '')
    .replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
    .replace(AR_DIGITS, d => String((d.charCodeAt(0) & 0xF) % 10));
}
function normalize(s) {
  return normalizeArabic(String(s || '').normalize('NFKC').toLowerCase())
    .replace(/[‘’ʼ]/g, "'").replace(/[‐-―]/g, '-');
}

/* light stemmers: enough to join plural and inflected forms, never aggressive */
function stemEn(w) {
  if (w.length <= 3 || /\d/.test(w)) return w;
  if (w.endsWith("'s")) w = w.slice(0, -2);
  if (w.endsWith('ies') && w.length > 4) return w.slice(0, -3) + 'y';
  if (w.endsWith('sses')) return w.slice(0, -2);
  if (w.endsWith('ing') && w.length > 5) return tidy(w.slice(0, -3));
  if (w.endsWith('ed') && w.length > 4 && !w.endsWith('eed')) return tidy(w.slice(0, -2));
  if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us') && !w.endsWith('is')) w = w.slice(0, -1);
  return tidy(w);
}
/* spotting -> spot, planned -> plan; share, shared, sharing -> shar */
function tidy(w) {
  if (w.length > 3 && /([b-df-hj-np-tv-z])\1$/.test(w) && !/(ll|ss|zz)$/.test(w)) w = w.slice(0, -1);
  if (w.length > 4 && w.endsWith('e') && !w.endsWith('ee')) w = w.slice(0, -1);
  return w;
}
const AR_PREFIX = ['وال', 'بال', 'كال', 'فال', 'لل', 'ال'];
const AR_SUFFIX = ['ات', 'ون', 'ين', 'ان', 'ها', 'هم', 'يه', 'ه', 'ي'];
function stemAr(w) {
  if (w.length <= 3) return w;
  for (const p of AR_PREFIX) if (w.startsWith(p) && w.length - p.length >= 3) { w = w.slice(p.length); break; }
  if (w.length > 4 && w.startsWith('و')) w = w.slice(1);
  for (const s of AR_SUFFIX) if (w.endsWith(s) && w.length - s.length >= 3) { w = w.slice(0, -s.length); break; }
  return w;
}

/* tokens of a text: normalised, stop words removed, stemmed; numbers and codes kept (e.g. 921, 800-86) */
function tokens(s) {
  const out = [];
  for (const raw of normalize(s).split(/[^\p{L}\p{N}'-]+/u)) {
    const w = raw.replace(/^['-]+|['-]+$/g, '');
    if (!w) continue;
    const parts = /^\d[\d-]*\d$/.test(w) ? [w] : w.split('-'); // keep "800-86", split "smoke-detection"
    for (const p of parts) {
      if (p.length < 2 && !/\d/.test(p)) continue;
      if (ARABIC.test(p)) { if (AR_STOP.has(p)) continue; out.push(stemAr(p)); }
      else { if (EN_STOP.has(p)) continue; out.push(stemEn(p)); }
    }
  }
  return out;
}
function isArabic(s) {
  const t = String(s || '').replace(/[\s\d\p{P}]/gu, '');
  if (!t) return false;
  let ar = 0; for (const ch of t) if (ARABIC.test(ch)) ar++;
  return ar / t.length > 0.3;
}
module.exports = { normalize, normalizeArabic, tokens, isArabic, stemEn, stemAr };
