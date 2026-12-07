'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: ASK THE KNOWLEDGE BASE, EXAMPLE QUESTIONS

   The questions offered in the Ask panel (ask-view.js). The activity audit (server/activity.js)
   counts which of them people choose, by their position in this list, so keep their order when
   adding one.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_ASK_EXAMPLES = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  return [
    { en: 'How do investigators determine the area of origin of a fire?', ar: 'كيف يحدّد المحققون منطقة منشأ الحريق؟' },
    { en: 'What did the Grenfell Tower Inquiry find about the fire service response?', ar: 'ما الذي توصّل إليه تحقيق برج غرينفل بشأن استجابة خدمة الإطفاء؟' },
    { en: 'How are drones used at fire scenes?', ar: 'كيف تُستخدم الطائرات المسيّرة في مسارح الحرائق؟' },
    { en: 'What fire risks do lithium-ion batteries pose?', ar: 'ما مخاطر الحريق التي تشكّلها بطاريات الليثيوم أيون؟' }
  ];
});
