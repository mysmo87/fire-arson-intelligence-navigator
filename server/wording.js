'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: CONTEXT-BASED WORDING RULES

   Shared by the Pulse engine (publishers' headlines, server/pulse.js) and the content tests (the
   portal's own text). No generic technical word is filtered on its own: battery energy storage,
   evidence storage, digital storage, data and capacity are legitimate subjects in fire research and
   investigation. What is kept out is unrelated commercial branding and product marketing:

     - names from the framework's original product setting, held as SHA-256 hashes so that this
       file does not repeat them. Every word and every two-word phrase is checked. A name that is
       also an ordinary English word is matched only in a commercial or IT product context, so a
       paper on sample purity or on evergreen forest fuels is not dropped.
     - IT product and marketing framing: data centre product lines, subscriptions sold as a
       service, and advertising calls to action.

   For the portal's own text, the content tests also ask that storage and capacity words appear
   only in a sector context (evidence, batteries and energy, digital media, fuels and hazardous
   materials, buildings and facilities).
   ===================================================================== */
const crypto = require('crypto');

const sha = s => crypto.createHash('sha256').update(s).digest('hex');

/* names that are not ordinary words: always kept out */
const NAMES = new Set([
  'df420c8a5ac849943c774ed3fa37d3d39bf4d4a1b207f3b1e5872168cd8414df',
  'b66e6d4870faf59277dc92e3fc6d5eee336e07e911718602f543f658d0745f2c',
  '9a280bb7b8bd88df575a10639257899b7316060b8070b41f005652d06cdaefc8',
  '9ea3231b362043831f4b87081b3bea6a3861ac56a92ef97f3b72e622989520f5',
  '35647fea57137aa5aef8ddc9537c882dacc3bf21ec949a1d593999e2f26ab62b',
  '1fd3030ceee7daafd3148e5002226493a4a1957dd85703d549ce82b41b8e866e',
  '8177ce452fe4d68b5b44b177c3a6a8e9061e3f5b7e1ed4d1ac98af70c1703e4e',
  '678bbdac177e2961cc7f656f2803f09dbbd4fcf779b884f31afa88cd98ae6382',
  '127511d6dc2719ce104fd4105e376c4041e4daeabc4be5b991bc096670d5a17c'
]);
/* names that are also ordinary words: kept out only in a commercial or IT product context */
const ORDINARY = new Set([
  '6007b44327a48d4678d7161535ebf32a69d054c9a5d0b321eb1190f89a317d8a',
  '1ccc5212a30a1256c10c9d20c658c1099cd1a3d437b8a00add1e968bdcf7bd1c'
]);

/* IT product and marketing framing, whatever the subject */
const COMMERCIAL = new RegExp('\\b(?:' + [
  '(?:storage|flash|backup|cloud)\\s+(?:arrays?|appliances?|subscriptions?|as[- ]a[- ]service|portfolio)',
  'all[- ]flash', 'hyperconverged', 'data cent(?:re|er) (?:infrastructure|solutions?|products?)',
  '(?:tera|peta|exa)bytes? of (?:capacity|storage)',
  'buy now', 'order now', 'free trial', '(?:request|book) a demo', 'promo(?:tional)? code', 'special offer', 'limited[- ]time offer',
  'advertorial', 'sponsored content', 'partner content'
].join('|') + ')\\b', 'i');
/* the context in which an ordinary-word name reads as a product name */
const PRODUCT_CONTEXT = /\b(?:subscriptions?|storage|arrays?|platforms?|data cent(?:re|er)s?|cloud|as[- ]a[- ]service|operating environment|enterprise|customers?)\b|\/\//i;

function nameIn(text) {
  const w = String(text || '').toLowerCase().match(/[a-z]+/g) || [];
  for (let i = 0; i < w.length; i++) {
    const one = sha(w[i]), two = i + 1 < w.length ? sha(w[i] + ' ' + w[i + 1]) : null;
    if (NAMES.has(one)) return { at: w[i], ordinary: false };
    if (two && NAMES.has(two)) return { at: w[i] + ' ' + w[i + 1], ordinary: false };
    if (ORDINARY.has(one)) return { at: w[i], ordinary: true };
  }
  return null;
}

/* the commercial wording in a text, or null: an unrelated brand name, or product and marketing framing */
function commercial(text) {
  const s = String(text || ''), n = nameIn(s);
  if (n && (!n.ordinary || PRODUCT_CONTEXT.test(s))) return n.at;
  const m = s.match(COMMERCIAL);
  return m ? m[0] : null;
}

/* storage and capacity words in the portal's own text need a sector context within a few words */
const CAPACITY = /\b(?:storage|terabytes?|petabytes?)\b/gi;
const SECTOR = /\b(?:batter(?:y|ies)|energy|bess|lithium|cells?|evidence|exhibits?|samples?|custody|digital|data|devices?|media|footage|video|recordings?|images?|files?|records?|forensic\w*|secure|sealed|fuels?|chemicals?|materials?|hazards?|hazardous|flammable|combustible|gas|cylinders?|tanks?|warehouses?|high[- ]piled|racks?|occupanc(?:y|ies)|facilit(?:y|ies)|premises|rooms?|buildings?|garages?|retention|retained)\b/i;
function capacityOutOfContext(text) {
  const s = String(text || '');
  for (const m of s.matchAll(CAPACITY)) {
    const around = s.slice(Math.max(0, m.index - 60), m.index + m[0].length + 60);
    if (!SECTOR.test(around.replace(m[0], ' '))) return around.trim();
  }
  return null;
}

module.exports = { commercial, nameIn, capacityOutOfContext, COMMERCIAL, PRODUCT_CONTEXT };
