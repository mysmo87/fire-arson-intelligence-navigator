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


    // home
    "Main sections": "الأقسام الرئيسية",
    "Area of origin": "منطقة المنشأ",
    "Hypothesis · investigator review": "فرضية · بانتظار مراجعة المحقق",
    "Synthetic incident grid": "شبكة حادث افتراضية",
    "Investigation Lifecycle": "دورة التحقيق",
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
    "I'm still here": "ما زلت هنا",

    // portal journeys: home, Discover Technologies, Industry Pulse, Industry Outlook
    "Explore Use Cases": "استكشف حالات الاستخدام",
    "Discover Technologies": "اكتشف التقنيات",
    "Industry Pulse": "نبض القطاع",
    "Industry Outlook": "آفاق القطاع",
    "Journeys": "المسارات",
    "What is new": "الجديد",
    "Latest in Industry Pulse": "أحدث ما في نبض القطاع",
    "All items": "جميع العناصر",
    "Curated": "منتقى",
    "Real operational problems, with interactive showcases.": "تحديات تشغيلية حقيقية، مع عروض تفاعلية.",
    "Twelve technologies and where the evidence stands.": "اثنتا عشرة تقنية وما تقوله الأدلة عنها.",
    "Dated, attributed intelligence from authoritative sources.": "معلومات مؤرخة ومنسوبة إلى مصادر موثوقة.",
    "Proven now, emerging next, speculative beyond.": "المثبت الآن، والناشئ تالياً، والاستشرافي في الأفق الأبعد.",
    "Technologies": "التقنيات",
    "Twelve technologies": "اثنتا عشرة تقنية",
    "No showcase yet": "لا يوجد عرض تفاعلي بعد",
    "1 showcase": "عرض تفاعلي واحد",
    "{n} showcases": "عروض تفاعلية: {n}",
    "What it is": "ما هي",
    "How it works": "كيف تعمل",
    "Why it matters": "لماذا تهمّ",
    "Where the evidence stands": "ما تقوله الأدلة",
    "Qualitative assessments from verified, published sources. No adoption statistics, scores or projections.": "تقييمات نوعية مستندة إلى مصادر منشورة جرى التحقق منها، من دون إحصاءات اعتماد أو درجات أو توقعات.",
    "Reported by {via}": "بحسب {via}",
    "No published evidence verified yet": "لم يُتحقق بعد من أدلة منشورة",
    "Practical applications": "التطبيقات العملية",
    "Implementation considerations": "اعتبارات التطبيق",
    "Showcases that demonstrate it": "العروض التفاعلية التي توضّحها",
    "No showcase demonstrates this technology yet.": "لا يوجد بعد عرض تفاعلي يوضّح هذه التقنية.",
    "In Industry Pulse": "في نبض القطاع",
    "No Pulse items yet.": "لا توجد عناصر في نبض القطاع بعد.",
    "In Industry Outlook": "في آفاق القطاع",
    "No Outlook theme yet.": "لا يوجد محور في آفاق القطاع بعد.",
    "Draft for subject matter expert review. The portal names organisations, never products or suppliers.": "مسودة بانتظار مراجعة المختصين. تذكر البوابة الجهات، ولا تذكر المنتجات أو الموردين.",
    "Technology pages are being prepared.": "صفحات التقنيات قيد الإعداد.",
    "Automatic feeds are not available in this copy; curated items are shown.": "التغذيات الآلية غير متاحة في هذه النسخة، وتُعرض العناصر المنتقاة.",
    "Automatic feeds: the first scheduled refresh is pending. Curated items are shown.": "التغذيات الآلية: لم يُنفَّذ التحديث المجدول الأول بعد، وتُعرض العناصر المنتقاة.",
    "never": "لم يتم بعد",
    "Last successful refresh {time}": "آخر تحديث ناجح: {time}",
    "every {h} hours on the public site, every {m} minutes self-hosted": "كل {h} ساعات على الموقع العام، وكل {m} دقيقة في الاستضافة الذاتية",
    "some sources could not be read this time (see Sources)": "تعذّرت قراءة بعض المصادر هذه المرة (راجع قائمة المصادر)",
    "the latest refresh failed; the last verified items are shown": "تعذّر التحديث الأخير، وتُعرض آخر العناصر التي جرى التحقق منها",
    "All": "الكل",
    "Automatic": "آلي",
    "cached": "محفوظ",
    "Curated · verified {date}": "منتقى · تم التحقق في {date}",
    "Open the source": "فتح المصدر",
    "Curated · {n} items": "منتقى · العناصر: {n}",
    "Curated · none verified yet": "منتقى · لم يُتحقق من أي عنصر بعد",
    "Feed · {n} kept": "تغذية · المعتمد: {n}",
    "Cached · last success {date}": "محفوظ · آخر نجاح في {date}",
    "No feed reached · {n} curated": "تعذّر الوصول إلى التغذية · المنتقى: {n}",
    "No feed reached": "تعذّر الوصول إلى التغذية",
    "Awaiting first refresh": "بانتظار التحديث الأول",
    "Stay informed": "ابقَ على اطلاع",
    "Industry intelligence, not incident news: innovation, research, technology adoption, standards and events in fire investigation, firefighting, forensic science and emergency response.": "معلومات القطاع، لا أخبار الحوادث: الابتكار والبحث وتبنّي التقنيات والمعايير والفعاليات في التحقيق في الحرائق ومكافحتها والعلوم الجنائية والاستجابة للطوارئ.",
    "Categories": "الفئات",
    "Technology": "التقنية",
    "Domain": "المجال",
    "Source": "المصدر",
    "Automatic · from the publisher’s feed": "آلي · من تغذية الناشر",
    "Curated · verified by hand": "منتقى · تم التحقق يدوياً",
    "No items match these filters yet.": "لا توجد عناصر تطابق هذه المرشحات بعد.",
    "Upcoming events": "الفعاليات القادمة",
    "Dates from the organiser": "المواعيد كما يعلنها المنظّم",
    "Standards and regulation": "المعايير والتنظيم",
    "Sources": "المصادر",
    "In priority order": "مرتبة حسب الأولوية",
    "Fire investigation, firefighting, forensic science and emergency response sources come first; law enforcement and climate sources appear only for directly relevant items. Sources without permitted automated access are curated by hand.": "تأتي مصادر التحقيق في الحرائق ومكافحتها والعلوم الجنائية والاستجابة للطوارئ أولاً، ولا تظهر مصادر إنفاذ القانون والمناخ إلا في العناصر ذات الصلة المباشرة. أما المصادر التي لا تتيح وصولاً آلياً مأذوناً به فتُنتقى عناصرها يدوياً.",
    "1 source": "مصدر واحد",
    "{n} sources": "المصادر: {n}",
    "Now": "الآن",
    "Next": "المرحلة المقبلة",
    "Beyond": "الأفق الأبعد",
    "Evidence, limits and outlook": "الأدلة والحدود والآفاق",
    "What the evidence does not yet show": "ما لا تُظهره الأدلة بعد",
    "Opportunities": "الفرص",
    "Challenges": "التحديات",
    "What would change this assessment": "ما الذي قد يغيّر هذا التقييم",
    "Verified {date}": "تم التحقق في {date}",
    "Where the evidence stands, by technology": "ما تقوله الأدلة، حسب التقنية",
    "Each cell names the Outlook themes that involve the technology at that horizon. Themes, not counts: the portal publishes no adoption statistics or maturity scores.": "تذكر كل خانة محاور الآفاق المرتبطة بالتقنية في ذلك الأفق. محاور لا أعداد: لا تنشر البوابة إحصاءات اعتماد أو درجات نضج.",
    "The Outlook is being prepared.": "آفاق القطاع قيد الإعداد.",
    "Envision the future": "استشرف المستقبل",
    "Where fire investigation, firefighting, forensic science and emergency response are heading, graded by the evidence: what is proven now, what is emerging next, and what is still speculative.": "إلى أين يتجه التحقيق في الحرائق ومكافحتها والعلوم الجنائية والاستجابة للطوارئ، مصنّفاً حسب الأدلة: ما هو مثبت الآن، وما هو ناشئ في المرحلة المقبلة، وما يبقى استشرافياً.",
    "Reviewed {date}": "تمت المراجعة في {date}",
    "Themes": "المحاور",
    "All themes": "جميع المحاور",
    "No theme at this horizon for this lens.": "لا يوجد محور في هذا الأفق ضمن هذا المنظور.",
    "Draft for subject matter expert review. Grades rise or fall as new evidence is verified.": "مسودة بانتظار مراجعة المختصين. ترتفع التصنيفات أو تنخفض كلما جرى التحقق من أدلة جديدة."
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
