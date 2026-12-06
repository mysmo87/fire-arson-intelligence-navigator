'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: CONTEXT LAYER (RAG-READY SEAM)

   A read-only view of the structured content for a future retrieval and agent layer.
   It holds no AI, calls no service, stores nothing and adds nothing to the interface.
   It does two things:

   1. documents()  Turns the content into retrieval-ready documents: one per domain, use case,
                   challenge, evidence source, scenario, outcome, safeguard, synthetic case,
                   lifecycle stage, principle, source type and method reference. Each has a
                   stable global id (fain:...), a type, English and Arabic text, its content
                   labels, the review status of its domain, and links to related documents.
   2. current()    Describes what the user is looking at (view, domain, section, open use case,
                   lifecycle stage, language) with the ids of the documents that frame it.
                   publish() announces it as a "fain:context" event on window, so a later
                   assistant can follow the session without the views knowing about it.

   The same module runs in Node (scripts/export-context.js) to export the corpus.
   Global ids: fain:domain/<domain>[/<type>/<id>], fain:case/<id>, fain:lifecycle/<stage>,
   fain:principle/<id>, fain:source/<id>, fain:reference/<id>.
   ===================================================================== */
(function (root, factory) {
  const create = factory();
  if (typeof module === 'object' && module.exports) module.exports = { create };
  else {
    root.FAIN_CONTEXT = create(() => ({
      experience: root.FAIN_EXPERIENCE, domains: root.FAIN_DOMAINS, lifecycle: root.FAIN_LIFECYCLE,
      oversight: root.FAIN_OVERSIGHT, sources: root.FAIN_SOURCES, references: root.FAIN_REFERENCES,
      content: root.FAIN_DOMAIN_CONTENT || {}, cases: root.FAIN_CASES || {}
    }), () => ({
      view: (document.body && document.body.dataset.view) || 'home',
      lang: root.I18N ? root.I18N.lang : 'en',
      domain: root.FAIN_DOMAIN ? root.FAIN_DOMAIN.current() : null,
      lifecycle: root.FAIN_LIFE ? root.FAIN_LIFE.current() : null
    }), detail => root.dispatchEvent(new CustomEvent('fain:context', { detail })));
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const isText = o => o && typeof o === 'object' && typeof o.en === 'string';
  const join = (...parts) => {
    const xs = parts.flat().filter(isText);
    return { en: xs.map(x => x.en).join('\n'), ar: xs.map(x => x.ar || x.en).join('\n') };
  };
  const line = (label, o) => (isText(o) ? { en: `${label.en}: ${o.en}`, ar: `${label.ar}: ${o.ar || o.en}` } : null);

  /* bundle(): the loaded content; view(): the session state; emit(detail): announce context */
  return function create(bundle, view = () => ({}), emit = () => {}) {
    let cache = null;
    const B = () => bundle();
    const uri = (...parts) => 'fain:' + parts.join('/');
    const domainUri = (d, type, id) => (type ? uri('domain', d, type, id) : uri('domain', d));

    function build() {
      const b = B(), docs = [], D = b.domains, kinds = D.kinds;
      const add = doc => { docs.push({ synthetic: true, labels: [], links: [], ...doc }); };
      const statusOf = id => (D.domains.find(m => m.id === id) || {}).status || 'framework';

      /* programme level: lifecycle, principles, source types, references */
      /* the use cases a stage is linked to (data/lifecycle.js useCases), where their content is loaded */
      const stageUses = s => (s.useCases || []).filter(x => b.content[x.domain] && b.content[x.domain].useCases.some(u => u.id === x.uc));
      for (const s of b.lifecycle.stages) {
        add({ id: uri('lifecycle', s.id), type: 'lifecycle-stage', domain: null, status: 'draft', title: s.title,
          text: join(s.purpose, line({ en: 'AI may support', ar: 'ما يدعمه الذكاء الاصطناعي' }, s.ai), line({ en: 'Remains a human decision', ar: 'يبقى قراراً بشرياً' }, s.human), line({ en: 'Decision gate', ar: 'بوابة القرار' }, s.gate)),
          labels: ['decision'], links: [...s.domains.primary, ...s.domains.supporting].map(d => domainUri(d)).concat(stageUses(s).map(x => domainUri(x.domain, 'use-case', x.uc))) });
      }
      for (const p of b.oversight.principles) {
        add({ id: uri('principle', p.id), type: 'principle', domain: null, status: 'draft', title: p.title, text: join(p.text, p.detail) });
      }
      for (const s of (b.sources || { items: [] }).items) {
        add({ id: uri('source', s.id), type: 'source-type', domain: null, status: 'draft', title: s.name, text: join(s.handling),
          meta: { kind: s.kind, personal: s.personal, evidential: s.evidential } });
      }
      for (const r of (b.references || { items: [] }).items) {
        add({ id: uri('reference', r.id), type: 'reference', domain: null, status: 'reference', synthetic: false,
          title: { en: `${r.code}: ${r.title.en}`, ar: `${r.code}: ${r.title.ar}` }, text: join(r.scope), meta: { code: r.code, publisher: r.publisher, kind: r.kind } });
      }
      for (const k of Object.values(b.cases)) {
        add({ id: uri('case', k.id), type: 'case', domain: null, status: 'synthetic', title: { en: `${k.ref}: ${k.title.en}`, ar: `${k.ref}: ${k.title.ar}` },
          text: join(k.summary), labels: ['synthetic'], links: (k.domains || []).map(d => domainUri(d)), meta: { ref: k.ref } });
      }

      /* domains: the catalogue entry, then the developed content where there is one */
      for (const m of D.domains) {
        const c = b.content[m.id], status = statusOf(m.id), base = { domain: m.id, status, version: c ? c.version : null };
        add({ ...base, id: domainUri(m.id), type: 'domain', title: m.title,
          text: join(m.tagline, m.intro, line({ en: 'Focus areas', ar: 'مجالات التركيز' }, join(m.focus))),
          links: c ? [c.case && uri('case', c.case), ...c.useCases.map(u => domainUri(m.id, 'use-case', u.id)), c.scenario && domainUri(m.id, 'scenario', c.scenario.id)].filter(Boolean) : [] });
        if (!c) continue;
        const ucUri = id => domainUri(m.id, 'use-case', id);
        for (const x of c.challenges.items) add({ ...base, id: domainUri(m.id, 'challenge', x.id), type: 'challenge', title: x.title, text: join(x.text, line({ en: 'At stake', ar: 'ما هو على المحك' }, x.stake)) });
        for (const r of c.evidence.rows) {
          add({ ...base, id: domainUri(m.id, 'source', r.id), type: 'evidence-source', title: r.name, text: join(r.gives, line({ en: 'Handling', ar: 'طريقة التعامل' }, r.handling)),
            labels: ['synthetic'], links: [uri('source', r.source), ...r.uses.map(ucUri)] });
        }
        c.useCases.forEach((u, i) => {
          const P = D.useCaseParts.map(p => line(p.title, u.parts[p.id]));
          add({ ...base, id: ucUri(u.id), type: 'use-case', title: m.focus[i],
            text: join(u.summary, P, line({ en: 'Limits', ar: 'الحدود' }, u.limits)),
            labels: ['synthetic', 'simulation', 'indication', 'decision', 'illustrative'],
            links: [c.case && uri('case', c.case), ...c.evidence.rows.filter(r => r.uses.includes(u.id)).map(r => domainUri(m.id, 'source', r.id)),
              ...c.oversight.items.filter(x => x.uses.includes(u.id)).map(x => domainUri(m.id, 'safeguard', x.id)),
              ...b.lifecycle.stages.filter(s => stageUses(s).some(x => x.domain === m.id && x.uc === u.id)).map(s => uri('lifecycle', s.id))].filter(Boolean),
            meta: { demo: u.demo, demoMode: 'simulation', focus: i } });
        });
        if (c.scenario) {
          const A = c.scenario;
          add({ ...base, id: domainUri(m.id, 'scenario', A.id), type: 'scenario', title: A.title,
            text: join(A.scenario, A.steps.map((s, i) => ({ en: `${i + 1}. ${s.title.en}: ${s.text.en}`, ar: `${i + 1}. ${s.title.ar}: ${s.text.ar}` })), line({ en: 'Limitations', ar: 'القيود' }, A.limitations)),
            labels: [A.kind, 'indication', 'decision'], links: [c.case && uri('case', c.case)].filter(Boolean) });
        }
        for (const x of c.outcomes.items) add({ ...base, id: domainUri(m.id, 'outcome', x.id), type: 'outcome', title: x.to, text: join(line({ en: 'Today', ar: 'الوضع الحالي' }, x.from), line({ en: 'With decision support', ar: 'مع دعم القرار' }, x.to), line({ en: 'Measure', ar: 'المؤشر' }, x.measure)), labels: ['illustrative'] });
        for (const x of c.oversight.items) add({ ...base, id: domainUri(m.id, 'safeguard', x.id), type: 'safeguard', title: x.risk, text: join(x.safeguard), links: x.uses.map(ucUri) });
      }
      for (const d of docs) d.labels = d.labels.filter(k => kinds[k] || k === 'synthetic');
      return docs;
    }

    const documents = () => (cache = cache || build());
    const index = () => new Map(documents().map(d => [d.id, d]));

    /* what the user is looking at, as document ids, from the views' own state */
    function current() {
      const v = view(), b = B(), out = { view: v.view, lang: v.lang, domain: null, tab: null, useCase: null, stage: null, documents: [] };
      if (v.view === 'domains' && v.domain && v.domain.id) {
        const id = v.domain.id, c = b.content[id];
        out.domain = id; out.tab = v.domain.tab;
        out.documents.push(domainUri(id));
        if (c) {
          if (c.case) out.documents.push(uri('case', c.case));
          const open = v.domain.open != null && c.useCases[v.domain.open];
          if (out.tab === 'capabilities' && open) { out.useCase = open.id; out.documents.push(domainUri(id, 'use-case', open.id)); }
          if (out.tab === 'scenario' && c.scenario) out.documents.push(domainUri(id, 'scenario', c.scenario.id));
          const each = { challenges: c.challenges.items.map(x => domainUri(id, 'challenge', x.id)), evidence: c.evidence.rows.map(x => domainUri(id, 'source', x.id)), outcomes: c.outcomes.items.map(x => domainUri(id, 'outcome', x.id)), oversight: c.oversight.items.map(x => domainUri(id, 'safeguard', x.id)) }[out.tab];
          if (each) out.documents.push(...each);
        }
      } else if (v.view === 'lifecycle' && v.lifecycle) {
        out.stage = v.lifecycle.stage; out.documents.push(uri('lifecycle', v.lifecycle.stage));
      } else if (v.view === 'oversight') {
        out.documents.push(...b.oversight.principles.map(p => uri('principle', p.id)));
      }
      return out;
    }
    let queued = false;
    function publish() {
      if (queued) return; queued = true;
      const run = () => { queued = false; emit(current()); };
      if (typeof requestAnimationFrame === 'function') requestAnimationFrame(run); else run();
    }
    return { uri, documents, get: id => index().get(id) || null, current, publish, invalidate: () => { cache = null; } };
  };
});
