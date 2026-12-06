'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: CONTENT MODEL
   The identity, who the portal serves, the four journeys on the landing page and the slim
   disclosure line. Domains live in data/domains.js, the investigation lifecycle in
   data/lifecycle.js and the responsible AI framework in data/oversight.js.

   Branding: no organisation's logo is used, and no partner strip is shown; organisations appear
   only as attributed sources (Industry Pulse, the evidence register).
   Arabic is a meaning-based adaptation and is provisional until reviewed.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_EXPERIENCE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const EXPERIENCE = {
    meta: { phase: 3, status: 'portal review', statusText: { en: 'Portal release · content in review', ar: 'إصدار البوابة · المحتوى قيد المراجعة' } },

    identity: {
      name: { en: 'Fire & Arson Intelligence Navigator', ar: 'مستكشف ذكاء الحرائق وجرائم الحرق العمد' },
      short: { en: 'Intelligence Navigator', ar: 'مستكشف الذكاء' },
      /* the two-line wordmark in the header and on the landing page; on phones only the first line shows */
      mark: { en: 'Fire & Arson', ar: 'مستكشف ذكاء الحرائق' },
      markSub: { en: 'Intelligence Navigator', ar: 'وجرائم الحرق العمد' },
      tagline: { en: 'Explore the Industry. Discover the Technology. Envision the Future.', ar: 'استكشف القطاع. اكتشف التقنية. استشرف المستقبل.' },
      /* the tagline in three weights on the landing page */
      taglineParts: [
        { en: 'Explore the Industry.', ar: 'استكشف القطاع.' },
        { en: 'Discover the Technology.', ar: 'اكتشف التقنية.' },
        { en: 'Envision the Future.', ar: 'استشرف المستقبل.' }
      ],
      kicker: { en: 'Vendor-neutral industry intelligence', ar: 'معرفة قطاعية محايدة' },
      headline: {
        en: 'How AI, advanced analytics and emerging technologies support fire investigation, firefighting, forensic science, law enforcement and emergency response, with live industry intelligence and a forward view.',
        ar: 'كيف يدعم الذكاء الاصطناعي والتحليلات المتقدمة والتقنيات الناشئة تحقيقات الحرائق ومكافحتها والعلوم الجنائية وإنفاذ القانون والاستجابة للطوارئ، مع متابعة حية لمستجدات القطاع ونظرة إلى المستقبل.'
      }
    },

    /* who the portal serves. It is introduced during an international fire investigation programme and
       stays a long-term reference afterwards; it is not an instructional platform or a simulator. */
    programme: {
      title: { en: 'Introduced at an international fire investigation programme', ar: 'أُطلقت ضمن برنامج دولي متخصص في تحقيقات الحرائق' },
      audience: {
        en: 'For fire investigators, firefighting professionals, forensic specialists, law enforcement officers, emergency response professionals and industry decision-makers.',
        ar: 'لمحققي الحرائق ومختصي مكافحتها وخبراء الأدلة الجنائية وضباط إنفاذ القانون ومختصي الاستجابة للطوارئ وصنّاع القرار في القطاع.'
      }
    },

    /* the landing page offers the four journeys. Card text is kept to one short line. */
    sections: [
      { id: 'usecases', view: 'domains', icon: 'grid', title: 'Explore Use Cases', text: 'Real operational problems, with interactive showcases.' },
      { id: 'technologies', view: 'technologies', icon: 'cpu', title: 'Discover Technologies', text: 'Twelve technologies and where the evidence stands.' },
      { id: 'pulse', view: 'pulse', icon: 'news', title: 'Industry Pulse', text: 'Dated, attributed intelligence from authoritative sources.' },
      { id: 'outlook', view: 'outlook', icon: 'horizon', title: 'Industry Outlook', text: 'Proven now, emerging next, speculative beyond.' }
    ],

    /* the slim disclosure line across the top of every screen, and the portal's signature */
    notice: [
      { en: 'Interactive showcases use synthetic data', ar: 'العروض التفاعلية تستخدم بيانات افتراضية' },
      { en: 'AI is simulated', ar: 'قدرات الذكاء الاصطناعي محاكاة' }
    ],
    signature: { en: 'AI informs. People decide.', ar: 'الذكاء الاصطناعي يُبيّن، والقرار للإنسان.' }
  };
  return EXPERIENCE;
});
