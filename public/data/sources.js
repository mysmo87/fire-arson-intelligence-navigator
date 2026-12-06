'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SOURCE CATALOGUE
   The types of data and evidence the domains draw on, with the metadata a future retrieval
   or agent layer needs to respect them: what kind of source it is, whether it holds personal
   data, whether it is evidential (chain of custody), and the baseline handling rule.

   Each domain's "Data & Evidence Sources" rows refer to an entry here by `source` and add what
   that source provides in the domain. Every source shown in the application is synthetic.
   ===================================================================== */
(function (root, factory) {
  const S = factory();
  if (typeof module === 'object' && module.exports) module.exports = S;
  else root.FAIN_SOURCES = S;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const kinds = {
    image: { en: 'Imagery', ar: 'صور' },
    model: { en: 'Scene model', ar: 'نموذج المسرح' },
    record: { en: 'Record', ar: 'سجل' },
    exhibit: { en: 'Physical evidence', ar: 'دليل مادي' },
    log: { en: 'System log', ar: 'سجل نظام' },
    video: { en: 'Video and media', ar: 'فيديو ووسائط' },
    statement: { en: 'Account', ar: 'إفادة' },
    lab: { en: 'Laboratory', ar: 'مختبر' },
    registry: { en: 'Register', ar: 'سجل رسمي' },
    sensor: { en: 'Sensor', ar: 'مستشعر' },
    external: { en: 'External data', ar: 'بيانات خارجية' },
    intelligence: { en: 'Intelligence', ar: 'معلومات استخبارية' },
    digital: { en: 'Digital evidence', ar: 'دليل رقمي' },
    financial: { en: 'Financial', ar: 'مالي' },
    reference: { en: 'Reference', ar: 'مرجع' }
  };
  const S = (id, icon, kind, personal, evidential, name, handling) => ({ id, icon, kind, personal, evidential, name, handling });
  const items = [
    S('scene-imagery', 'camera', 'image', false, true, { en: 'Scene photography and 360° capture', ar: 'تصوير المسرح والتصوير بزاوية 360°' }, { en: 'Hashed at capture; originals preserved and analysed on copies', ar: 'تُبصم رقمياً عند الالتقاط، وتُحفظ الأصول وتُحلَّل النسخ' }),
    S('scene-scan', 'cube', 'model', false, true, { en: '3D scan and photogrammetry', ar: 'المسح ثلاثي الأبعاد والتصوير المساحي' }, { en: 'Each derived model records what it was built from', ar: 'يسجّل كل نموذج مشتق ما بُني منه' }),
    S('investigator-notes', 'doc', 'record', false, true, { en: 'Investigator observations and sketches', ar: 'ملاحظات المحقق ورسوماته' }, { en: 'The investigator’s own record, kept apart from AI suggestions', ar: 'سجل المحقق الخاص، منفصل عن اقتراحات الذكاء الاصطناعي' }),
    S('physical-evidence', 'evidence', 'exhibit', false, true, { en: 'Physical evidence and samples', ar: 'الأدلة المادية والعينات' }, { en: 'Sealed, labelled and tracked under chain of custody', ar: 'تُختم وتُوسم وتُتتبَّع ضمن سلسلة الحيازة' }),
    S('building-systems', 'siren', 'log', false, true, { en: 'Detector, alarm and building system logs', ar: 'سجلات الكواشف والإنذار وأنظمة المبنى' }, { en: 'Exported with the system’s own clock reference', ar: 'تُستخرج مع المرجع الزمني للنظام' }),
    S('cctv', 'video', 'video', true, true, { en: 'CCTV and multimedia', ar: 'كاميرات المراقبة والوسائط المتعددة' }, { en: 'Exported with hashes and clock checks; viewing logged', ar: 'تُستخرج مع البصمات والتحقق من التوقيت، ويُسجَّل الاطلاع' }),
    S('statements', 'users', 'statement', true, true, { en: 'Witness and responder accounts', ar: 'إفادات الشهود والمستجيبين' }, { en: 'Personal data: lawful basis, access limited to the case', ar: 'بيانات شخصية: بسند قانوني، والوصول مقصور على القضية' }),
    S('lab-results', 'lab', 'lab', false, true, { en: 'Laboratory results', ar: 'نتائج المختبر' }, { en: 'Reported only after validation by a qualified examiner', ar: 'لا تُعتمد إلا بعد تحقق فاحص مؤهل' }),
    S('building-records', 'building', 'registry', false, false, { en: 'Building and premises records', ar: 'سجلات المباني والمنشآت' }, { en: 'Shared under the service’s data-sharing arrangements', ar: 'تُشارَك وفق ترتيبات تبادل البيانات المعتمدة' }),
    S('dispatch', 'siren', 'log', true, true, { en: 'Emergency call and dispatch records', ar: 'سجلات بلاغات الطوارئ والإرسال' }, { en: 'Retained as the record of the response; personal details restricted', ar: 'تُحفظ بوصفها سجل الاستجابة، مع تقييد البيانات الشخصية' }),
    S('vehicle-location', 'route', 'sensor', false, false, { en: 'Appliance location and status', ar: 'مواقع الآليات وحالتها' }, { en: 'Operational data; retained for performance review', ar: 'بيانات تشغيلية تُحفظ لمراجعة الأداء' }),
    S('incident-sensors', 'thermal', 'sensor', false, true, { en: 'Incident sensors and crew telemetry', ar: 'مستشعرات الحادث وبيانات الطواقم' }, { en: 'Live feed; thresholds set and owned by the service', ar: 'بث مباشر بعتبات تحددها الجهة وتتحمل مسؤوليتها' }),
    S('aerial-imagery', 'camera', 'image', true, true, { en: 'Drone and robot imagery with flight logs', ar: 'صور الطائرات المسيّرة والروبوتات مع سجلات الطيران' }, { en: 'Originals kept unedited with their flight log; analysed on copies; people in frame protected beyond the investigation', ar: 'تُحفظ الأصول دون تعديل مع سجل الطيران، وتُحلَّل النسخ، وتُحمى هوية الأشخاص الظاهرين فيها خارج نطاق التحقيق' }),
    S('weather', 'horizon', 'external', false, false, { en: 'Weather and environmental data', ar: 'بيانات الطقس والبيئة' }, { en: 'From an authorised provider; time and station recorded', ar: 'من مزوّد معتمد مع تسجيل الوقت والمحطة' }),
    S('incident-records', 'ledger', 'record', true, false, { en: 'Incident and case records', ar: 'سجلات الحوادث والقضايا' }, { en: 'Used for analysis in line with retention and access rules', ar: 'تُستخدم للتحليل وفق قواعد الحفظ والوصول' }),
    S('intelligence', 'shield', 'intelligence', true, false, { en: 'Intelligence reports', ar: 'التقارير الاستخبارية' }, { en: 'Graded, need-to-know access, dissemination controlled', ar: 'مُصنّفة، والوصول بحسب الحاجة، والتعميم مضبوط' }),
    S('digital-devices', 'cpu', 'digital', true, true, { en: 'Device extractions', ar: 'مستخرجات الأجهزة' }, { en: 'Acquired under legal authority; examined within its scope', ar: 'تُستخرج بموجب سند قانوني وتُفحص في حدود نطاقه' }),
    S('communications', 'network', 'digital', true, true, { en: 'Communications and location data', ar: 'بيانات الاتصالات والمواقع' }, { en: 'Obtained under legal authority; minimised to the request', ar: 'تُطلب بسند قانوني ويُقتصر على المطلوب' }),
    S('telematics', 'route', 'digital', true, true, { en: 'Vehicle telematics', ar: 'بيانات تتبّع المركبات' }, { en: 'Acquired under legal authority; device clock verified', ar: 'تُستخرج بسند قانوني مع التحقق من ساعة الجهاز' }),
    S('insurance-claims', 'doc', 'financial', true, false, { en: 'Insurance claims and policies', ar: 'مطالبات التأمين ووثائقه' }, { en: 'Shared under the applicable legal gateway; minimised', ar: 'تُشارَك عبر المسار القانوني المعتمد وبالحد الأدنى' }),
    S('financial-records', 'ledger', 'financial', true, true, { en: 'Financial records', ar: 'السجلات المالية' }, { en: 'Obtained under legal authority; access restricted', ar: 'تُطلب بسند قانوني ويُقيَّد الوصول إليها' }),
    S('corporate-registry', 'list', 'registry', true, false, { en: 'Company and ownership records', ar: 'سجلات الشركات والملكية' }, { en: 'Official registers; extract date recorded', ar: 'سجلات رسمية مع تسجيل تاريخ الاستخراج' }),
    S('vehicle-registration', 'list', 'registry', true, false, { en: 'Vehicle registration and keeper records', ar: 'سجلات تسجيل المركبات وحائزيها' }, { en: 'Checked for a stated purpose; extract date recorded', ar: 'يُطَّلع عليها لغرض محدد، مع تسجيل تاريخ الاستخراج' }),
    S('inspection-records', 'badge', 'registry', false, false, { en: 'Inspection, permit and licence records', ar: 'سجلات التفتيش والتصاريح والتراخيص' }, { en: 'Service records; findings reviewed by inspectors', ar: 'سجلات الجهة، ويراجع المفتشون نتائجها' }),
    S('land-use', 'map', 'registry', false, false, { en: 'Land use and occupancy data', ar: 'بيانات استخدامات الأراضي والإشغال' }, { en: 'Aggregated; no individual-level data', ar: 'بيانات مجمّعة دون بيانات على مستوى الأفراد' }),
    S('custody-records', 'lock', 'record', true, true, { en: 'Chain-of-custody records', ar: 'سجلات سلسلة الحيازة' }, { en: 'Append-only; every transfer signed and time-stamped', ar: 'سجل إضافي فقط، وكل نقل موقَّع ومؤرَّخ' }),
    S('reference', 'openbook', 'reference', false, false, { en: 'Standards, procedures and guidance', ar: 'المعايير والإجراءات والأدلة الإرشادية' }, { en: 'Controlled versions with an owner and a review date', ar: 'نسخ مضبوطة لها مالك وتاريخ مراجعة' })
  ];
  return { schema: 'fain.sources/1', kinds, items };
});
