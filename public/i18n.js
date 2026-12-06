'use strict';
/* =====================================================================
   LANGUAGES: English (default) and Arabic. Framework adapted from the shared navigator framework.
   tr('English text', { name: value }) returns the text in the current language, filling {name} placeholders.
   The English text is the key: a string without an Arabic entry is shown in English, never blank.
   Arabic is a meaning-based adaptation, not a literal translation. It is PROVISIONAL until reviewed
   with the programme team. Organisation acronyms (IAAI, ATF) stay in Latin script.
   Content strings live with their content ({ en, ar } in data/*.js); this file holds the interface.
   test/experience.test.js checks that every interface string has an Arabic entry.
   ===================================================================== */
(function () {
  const AR = {
    // navigation and shell
    "Home": "الرئيسية",
    "Domains": "المجالات",
    "Lifecycle": "دورة التحقيق",
    "Responsible AI": "الذكاء الاصطناعي المسؤول",
    "Main navigation": "التنقّل الرئيسي",
    "Quick navigation": "التنقّل السريع",
    "Reset experience": "إعادة ضبط التجربة",
    "Switch to Arabic": "التبديل إلى العربية",
    "Switch to English": "التبديل إلى الإنجليزية",
    "Close": "إغلاق",
    "Cancel": "إلغاء",
    "Reset": "إعادة الضبط",
    "Presentation mode": "وضع العرض",
    "Exit presentation mode": "الخروج من وضع العرض",
    "Present": "عرض",
    "Full screen is not available in this browser.": "وضع ملء الشاشة غير متاح في هذا المتصفح.",

    // training notice
    "Training environment notice": "تنبيه البيئة التدريبية",
    "Training": "تدريب",

    // home
    "Programme partners": "شركاء البرنامج",
    "Logo placeholder": "موضع الشعار",
    "Main sections": "الأقسام الرئيسية",
    "Area of origin": "منطقة المنشأ",
    "Hypothesis · investigator review": "فرضية · بانتظار مراجعة المحقق",
    "Synthetic incident grid": "شبكة حادث افتراضية",
    "Investigation Domains": "مجالات التحقيق",
    "Seven operational and investigative domains.": "سبعة مجالات تشغيلية وتحقيقية.",
    "Investigation Lifecycle": "دورة التحقيق",
    "From the first call to the final report.": "من البلاغ الأول حتى التقرير النهائي.",
    "Responsible AI & Oversight": "الذكاء الاصطناعي المسؤول والرقابة",
    "AI informs. People decide.": "الذكاء الاصطناعي يُبيّن، والقرار للإنسان.",

    // reset and inactivity (kiosk mode)
    "Reset the experience?": "إعادة ضبط التجربة؟",
    "This returns to the start screen in the starting language.": "سيؤدي ذلك إلى العودة إلى شاشة البداية بلغة البدء.",
    "Experience reset. Ready for the next session.": "تمت إعادة الضبط. التجربة جاهزة للجلسة التالية.",
    "Session cleared after inactivity.": "تم مسح الجلسة بعد فترة من عدم النشاط.",
    "Are you still there?": "هل ما زلت هنا؟",
    "This screen will clear the session and return to the start.": "ستمسح هذه الشاشة الجلسة وتعود إلى البداية.",
    "Reset now": "إعادة الضبط الآن",
    "I'm still here": "ما زلت هنا"
  };
  const I18N = {
    lang: 'en',
    AR,
    tr(s, vars) {
      let out = I18N.lang === 'ar' && Object.prototype.hasOwnProperty.call(AR, s) ? AR[s] : String(s == null ? '' : s);
      if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined && vars[k] !== null ? String(vars[k]) : m));
      return out;
    },
    setLang(lang) { I18N.lang = lang === 'ar' ? 'ar' : 'en'; return I18N.lang; }
  };
  if (typeof module === 'object' && module.exports) module.exports = I18N; else window.I18N = I18N;
})();
