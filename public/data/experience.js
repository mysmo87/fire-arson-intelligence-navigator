'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: CONTENT MODEL
   The identity, the programme and its partners, and the three primary sections of the
   landing page. Domains live in data/domains.js, the investigation lifecycle in
   data/lifecycle.js and the responsible AI framework in data/oversight.js.

   Branding: no organisation's logo is used. Each partner has a placeholder slot until an
   approved asset is supplied (set `logo` to the file under assets/partners/ once approved).
   Arabic is a meaning-based adaptation and is provisional until reviewed.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_EXPERIENCE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const EXPERIENCE = {
    meta: { phase: 2, status: 'domain review', statusText: { en: 'Phase 2 · Domain review', ar: 'المرحلة الثانية · مراجعة المجالات' } },

    identity: {
      name: { en: 'Fire & Arson Intelligence Navigator', ar: 'مستكشف ذكاء الحرائق وجرائم الحرق العمد' },
      short: { en: 'Intelligence Navigator', ar: 'مستكشف الذكاء' },
      /* the two-line wordmark in the header and on the landing page; on phones only the first line shows */
      mark: { en: 'Fire & Arson', ar: 'مستكشف ذكاء الحرائق' },
      markSub: { en: 'Intelligence Navigator', ar: 'وجرائم الحرق العمد' },
      tagline: { en: 'From Incident Response to Investigative Intelligence', ar: 'من الاستجابة للحادث إلى الذكاء التحقيقي' },
      headline: {
        en: 'Explore how AI, advanced analytics and intelligent decisioning are transforming fire investigation, forensic intelligence and emergency response.',
        ar: 'اكتشف كيف يُحدث الذكاء الاصطناعي والتحليلات المتقدمة وأنظمة القرار الذكية تحولاً في تحقيقات الحرائق والاستخبارات الجنائية والاستجابة للطوارئ.'
      }
    },

    /* the training programme this application is built for; the badge stays in Latin script */
    programme: {
      badge: 'IAAI · ATF',
      title: { en: 'International fire investigation training programme', ar: 'برنامج دولي متخصص في تدريب محققي الحرائق' },
      audience: {
        en: 'For fire investigators, forensic specialists, law enforcement officers and emergency response professionals.',
        ar: 'لمحققي الحرائق وخبراء الأدلة الجنائية وضباط إنفاذ القانون والمختصين في الاستجابة للطوارئ.'
      }
    },

    /* branding placeholders: official logos are added only when approved assets are provided */
    partners: [
      { id: 'iaai', mark: 'IAAI', name: { en: 'International Association of Arson Investigators', ar: 'الرابطة الدولية لمحققي الحرائق المتعمدة' }, logo: null },
      { id: 'atf', mark: 'ATF', name: { en: 'Bureau of Alcohol, Tobacco, Firearms and Explosives', ar: 'مكتب الكحول والتبغ والأسلحة النارية والمتفجرات' }, logo: null },
      { id: 'dubai-police', mark: { en: 'Dubai Police', ar: 'شرطة دبي' }, name: { en: 'Dubai Police', ar: 'شرطة دبي' }, logo: null },
      { id: 'dubai-civil-defence', mark: { en: 'Dubai Civil Defence', ar: 'الدفاع المدني دبي' }, name: { en: 'Dubai Civil Defence', ar: 'الدفاع المدني دبي' }, logo: null }
    ],

    /* the landing page has exactly three primary sections: what (domains), how they connect
       (lifecycle) and under which rules (responsible AI). Card text is kept to one short line. */
    sections: [
      { id: 'domains', view: 'domains', icon: 'grid', title: 'Investigation Domains', text: 'Seven operational and investigative domains.' },
      { id: 'lifecycle', view: 'lifecycle', icon: 'route', title: 'Investigation Lifecycle', text: 'From the first call to the final report.' },
      { id: 'oversight', view: 'oversight', icon: 'badge', title: 'Responsible AI & Oversight', text: 'AI informs. People decide.' }
    ],

    /* the persistent notice across the top of every screen */
    notice: [
      { en: 'Training environment', ar: 'بيئة تدريبية' },
      { en: 'Synthetic, sanitised data only', ar: 'بيانات افتراضية ومنقّحة فقط' },
      { en: 'AI outputs are indications for human review, not findings', ar: 'مخرجات الذكاء الاصطناعي مؤشرات للمراجعة البشرية، وليست نتائج' },
      { en: 'AI is simulated in this phase', ar: 'قدرات الذكاء الاصطناعي في هذه المرحلة محاكاة فقط' }
    ]
  };
  return EXPERIENCE;
});
