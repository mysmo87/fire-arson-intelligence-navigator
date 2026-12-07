'use strict';
/* Where a knowledge base document lives in the portal: an in-app navigation target and a deep link.
   Targets use the portal's own views and the domain page's tabs; the frontend (Phase D) passes a
   target to the views it already has (FAIN_DOMAIN.goto, the technology and Outlook views). The deep
   link's view parameter works today; domain, tab, use case, technology and theme parameters are
   read once the Phase D frontend adds them. */
function create({ portalUrl, useCaseIndex = {}, caseDomain = {}, evidenceUses = {}, linkedFrom = {} }) {
  const url = t => {
    if (!t) return null;
    const q = new URLSearchParams({ view: t.view });
    for (const k of ['domain', 'tab', 'uc', 'technology', 'theme', 'stage']) if (t[k] != null) q.set(k, t[k]);
    return `${portalUrl}/?${q}`;
  };
  function target(id) {
    const p = String(id).replace(/^fain:/, '').split('/');
    let t = null;
    switch (p[0]) {
      case 'domain': {
        const d = p[1], kind = p[2], x = p[3];
        if (!kind) t = { view: 'domains', domain: d, tab: 'overview' };
        else if (['challenge', 'practice', 'outcome'].includes(kind)) t = { view: 'domains', domain: d, tab: 'overview', part: kind === 'challenge' ? 'challenges' : kind === 'outcome' ? 'outcomes' : 'practice' };
        else if (kind === 'use-case') t = { view: 'domains', domain: d, tab: 'capabilities', uc: x, focus: (useCaseIndex[d] || {})[x] ?? null };
        else if (kind === 'source') t = { view: 'domains', domain: d, tab: 'evidence' };
        else if (kind === 'maturity') t = { view: 'domains', domain: d, tab: 'applications', uc: x };
        else if (kind === 'scenario') t = { view: 'domains', domain: d, tab: 'capabilities', sub: 'scenario' };
        else if (kind === 'safeguard') t = { view: 'oversight' };
        break;
      }
      case 'technology': t = { view: 'technologies', technology: p[1] }; break;
      case 'outlook': t = { view: 'outlook', theme: p[1] }; break;
      case 'pulse': case 'event': t = { view: 'pulse' }; break;
      case 'lifecycle': t = { view: 'lifecycle', stage: p[1] }; break;
      case 'principle': t = { view: 'oversight' }; break;
      /* a data source type is shown in the data and evidence tab of the domains that use it; a method
         reference in the current industry practice of the domains that cite it */
      case 'source': { const d = (linkedFrom[id] || [])[0]; t = d ? { view: 'domains', domain: d, tab: 'evidence' } : { view: 'domains' }; break; }
      case 'reference': { const d = (linkedFrom[id] || [])[0]; t = d ? { view: 'domains', domain: d, tab: 'overview', part: 'practice' } : { view: 'domains' }; break; }
      case 'case': { const d = caseDomain[p[1]]; t = d ? { view: 'domains', domain: d, tab: 'capabilities', sub: 'scenario' } : null; break; }
      case 'evidence': { const u = (evidenceUses[p[1]] || [])[0]; t = u ? { view: 'domains', domain: u.split('/')[0], tab: 'applications', uc: u.split('/')[1] } : { view: 'pulse' }; break; }
      default: t = null;
    }
    return t ? { ...t, url: url(t) } : null;
  }
  return { target, url };
}
module.exports = { create };
