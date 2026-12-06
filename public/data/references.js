'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: METHOD REFERENCES
   The published standards and guides the domain content is aligned with. Titles only: the
   application quotes no text from them, and the edition in use is for the programme team
   to confirm. A future knowledge or retrieval layer would index the approved editions of
   these documents, not this list.
   ===================================================================== */
(function (root, factory) {
  const R = factory();
  if (typeof module === 'object' && module.exports) module.exports = R;
  else root.FAIN_REFERENCES = R;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const R = (id, code, publisher, kind, title, scope) => ({ id, code, publisher, kind, title, scope });
  const items = [
    R('nfpa-921', 'NFPA 921', 'NFPA', 'guide', { en: 'Guide for Fire and Explosion Investigations', ar: 'دليل التحقيق في الحرائق والانفجارات' }, { en: 'Systematic method, hypothesis testing and cause classification', ar: 'المنهج المنظم واختبار الفرضيات وتصنيف الأسباب' }),
    R('nfpa-1033', 'NFPA 1033', 'NFPA', 'standard', { en: 'Standard for Professional Qualifications for Fire Investigator', ar: 'معيار المؤهلات المهنية لمحقق الحرائق' }, { en: 'Competence of the investigator', ar: 'كفاءة المحقق' }),
    R('nfpa-1710', 'NFPA 1710', 'NFPA', 'standard', { en: 'Standard for the organisation and deployment of fire suppression and emergency operations by career fire departments', ar: 'معيار تنظيم ونشر عمليات الإطفاء والطوارئ لدى أجهزة الإطفاء المهنية' }, { en: 'Response time components and deployment', ar: 'مكوّنات زمن الاستجابة والنشر' }),
    R('nfpa-1730', 'NFPA 1730', 'NFPA', 'standard', { en: 'Standard on the organisation and deployment of fire prevention inspection, code enforcement, plan review, investigation and public education', ar: 'معيار تنظيم ونشر أعمال التفتيش الوقائي وإنفاذ الاشتراطات ومراجعة المخططات والتحقيق والتوعية' }, { en: 'Risk-based inspection programmes', ar: 'برامج التفتيش القائمة على المخاطر' }),
    R('astm-e1618', 'ASTM E1618', 'ASTM International', 'standard', { en: 'Test method for ignitable liquid residues in fire debris by gas chromatography and mass spectrometry', ar: 'طريقة فحص بقايا السوائل القابلة للاشتعال في مخلفات الحرائق بالكروماتوغرافيا الغازية ومطياف الكتلة' }, { en: 'Laboratory classification of ignitable liquid residues', ar: 'التصنيف المخبري لبقايا السوائل القابلة للاشتعال' }),
    R('iso-17025', 'ISO/IEC 17025', 'ISO/IEC', 'standard', { en: 'General requirements for the competence of testing and calibration laboratories', ar: 'المتطلبات العامة لكفاءة مختبرات الفحص والمعايرة' }, { en: 'Laboratory competence and validated methods', ar: 'كفاءة المختبرات والطرق المعتمدة' }),
    R('iso-27037', 'ISO/IEC 27037', 'ISO/IEC', 'guide', { en: 'Guidelines for identification, collection, acquisition and preservation of digital evidence', ar: 'إرشادات تحديد الأدلة الرقمية وجمعها واستخراجها وحفظها' }, { en: 'Handling of digital evidence', ar: 'التعامل مع الأدلة الرقمية' })
  ];
  const kinds = { standard: { en: 'Standard', ar: 'معيار' }, guide: { en: 'Guide', ar: 'دليل' }, procedure: { en: 'Procedure', ar: 'إجراء' } };
  return { schema: 'fain.references/1', kinds, items };
});
