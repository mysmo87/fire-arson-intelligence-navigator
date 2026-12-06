'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SYNTHETIC CASE FILE CF-0147, THE FILE OF SYNTHETIC CASE FC-0147
   Used by domain 07, AI & Agentic Investigation (content/ai-agentic.js and demos/ai-agentic.js).

   The investigation file of the apartment fire in Unit 3B (cases/fc-0147.js, domain 02): the
   same rooms, detectors, times, hypotheses and evidence, seen as the records an investigator
   keeps. It holds the document index, the exhibit register, the chain-of-custody log, the
   knowledge source register, the recorded decisions, the scripted task plan, the report
   template and the transcript of the occupant's interview with its scripted summary draft.
   A few issues are planted on purpose, for the checks to flag:
     - a courier holds sample EX-02 for 29 h 40 min with no further record (custody T-06 to T-07)
     - the seal of EX-01 is recorded as SB-204817 at T-03, not SB-204871
     - working copy WC-3 of the CCTV export carries a different hash (T-19)
     - the transfer of the battery pack EX-04 to the store has no recorded signature (T-13)
     - the occupant's statement puts the alarm at about 01:55; the panel logs 02:04:10
     - the neighbour's statement names a phone video, DX-05, that is not in the register
     - the laboratory request lists EX-02 and EX-03; the result reports EX-02 only
     - the scripted summary of the occupant's interview states the "about 01:55" as exact (S3) and
       adds a detail no transcript line holds, a sparking extension lead (S7)

   Published standards are cited by name and title only (data/references.js), with no edition or
   section number. The internal procedures, forms and templates are illustrative: invented, with
   ILL- codes, flagged `illustrative: true` and labelled in the interface as pending validation.

   Entirely synthetic: no real building, person, company, address or record. People are roles
   with pseudonymous codes. Dates are local, times 24-hour; the fire was on 2026-11-14.
   ===================================================================== */
(function (root, factory) {
  const K = factory();
  if (typeof module === 'object' && module.exports) module.exports = K;
  else { root.FAIN_CASES = root.FAIN_CASES || {}; root.FAIN_CASES[K.id] = K; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = (en, ar) => ({ en, ar });
  return {
    schema: 'fain.case/1', id: 'fc-0147-file', ref: 'CF-0147', synthetic: true, domains: ['ai-agentic'], related: 'fc-0147',
    title: T('Case file of FC-0147, Unit 3B', 'ملف القضية FC-0147، الوحدة 3B'),
    summary: T('The investigation file of the apartment fire in Unit 3B: 16 documents, 7 exhibits, 21 custody transfers, 16 knowledge sources, the decisions recorded so far and the transcript of the occupant’s interview. A few issues are planted for the checks to flag. All details are invented for this showcase.',
      'ملف التحقيق في حريق الشقة بالوحدة 3B: 16 مستنداً و7 أحراز و21 عملية نقل حيازة و16 مصدراً معرفياً والقرارات المسجّلة حتى الآن ومحضر مقابلة الساكن. وقد زُرعت فيه عمداً بعض الملاحظات لتنبّه إليها الفحوص. جميع التفاصيل مُختلَقة لأغراض هذا العرض.'),
    incidentDate: '2026-11-14', today: '2026-12-06', firstAlarm: '02:04:10', firstDetector: 'D1',

    /* ------------------------------------------------------------ people, places and systems (pseudonymous) */
    parties: [
      { id: 'I-01', type: 'person', name: T('Investigator I-01, lead', 'المحقق I-01، المحقق الرئيسي') },
      { id: 'I-02', type: 'person', name: T('Investigator I-02', 'المحقق I-02') },
      { id: 'EO-1', type: 'person', name: T('Evidence officer EO-1', 'مسؤول الأدلة EO-1') },
      { id: 'SV-1', type: 'person', name: T('Supervisor SV-1', 'المشرف SV-1') },
      { id: 'LX-4', type: 'person', name: T('Laboratory examiner LX-4', 'فاحص المختبر LX-4') },
      { id: 'CC-1', type: 'person', name: T('Crew commander CC-1', 'قائد الطاقم CC-1') },
      { id: 'KM-1', type: 'person', name: T('Knowledge manager KM-1', 'مدير المعرفة KM-1') },
      { id: 'C-2', type: 'courier', name: T('Courier C-2', 'مندوب النقل C-2') },
      { id: 'STORE', type: 'store', name: T('Evidence store, Station S2', 'مخزن الأدلة، المحطة S2') },
      { id: 'LAB', type: 'lab', name: T('Forensic laboratory, fire debris section', 'المختبر الجنائي، قسم مخلفات الحرائق') },
      { id: 'DFL', type: 'lab', name: T('Digital forensics laboratory', 'مختبر الأدلة الرقمية') },
      { id: 'EEX', type: 'lab', name: T('Electrical examiner, Company K-7', 'الفاحص الكهربائي، الشركة K-7') },
      { id: 'SCENE', type: 'scene', name: T('Scene, Unit 3B', 'المسرح، الوحدة 3B') },
      { id: 'PANEL', type: 'source', name: T('Alarm panel, residential tower', 'لوحة الإنذار، البرج السكني') },
      { id: 'BMS', type: 'source', name: T('Building CCTV system, Company K-2', 'نظام كاميرات المبنى، الشركة K-2') },
      { id: 'P-01', type: 'person', name: T('Occupant, Person P-01', 'الساكن، الشخص P-01') },
      { id: 'P-02', type: 'person', name: T('Neighbour opposite, Person P-02', 'الجار في المبنى المقابل، الشخص P-02') }
    ],
    partyTypes: {
      person: T('Person', 'شخص'), courier: T('Courier', 'ناقل'), store: T('Evidence store', 'مخزن الأدلة'),
      lab: T('Laboratory', 'مختبر'), scene: T('Scene', 'المسرح'), source: T('Source system', 'النظام المصدر')
    },

    /* ------------------------------------------------------------ the document index. `gaps` lists what the
       procedure asks for and the document does not yet hold (an empty list means complete) */
    docs: [
      { id: 'DOC-01', by: 'I-01', date: '2026-11-14', title: T('Scene examination report', 'تقرير فحص المسرح'), gaps: [] },
      { id: 'DOC-02', by: 'I-01', date: '2026-11-14', title: T('Photo log and hash manifest, 412 images', 'سجل الصور وبيان البصمات الرقمية، 412 صورة'), gaps: [] },
      { id: 'DOC-03', by: 'I-01', date: '2026-11-14', title: T('Scene sketch and plan of Unit 3B', 'رسم المسرح ومخطط الوحدة 3B'), gaps: [] },
      { id: 'DOC-04', by: 'I-02', date: '2026-11-14', title: T('Statement of the occupant, Person P-01', 'إفادة الساكن، الشخص P-01'), gaps: [] },
      { id: 'DOC-05', by: 'I-02', date: '2026-11-14', title: T('Statement of the neighbour opposite, Person P-02', 'إفادة الجار في المبنى المقابل، الشخص P-02'), gaps: [] },
      { id: 'DOC-06', by: 'CC-1', date: '2026-11-14', title: T('Responder account, first crew', 'إفادة المستجيبين، الطاقم الأول'), gaps: [T('Not signed by the crew commander', 'غير موقّعة من قائد الطاقم')] },
      { id: 'DOC-07', by: 'I-02', date: '2026-11-14', title: T('Alarm panel export, exhibit DX-01', 'مستخرج لوحة الإنذار، الحرز DX-01'), gaps: [T('Panel clock check against a reference not recorded', 'لم يُسجَّل التحقق من ساعة اللوحة مقابل مرجع زمني')] },
      { id: 'DOC-08', by: 'I-02', date: '2026-11-14', title: T('CCTV export, building corridor, exhibit DX-02', 'مستخرج كاميرا ممر المبنى، الحرز DX-02'), gaps: [T('Viewing index not compiled', 'لم يُعدّ فهرس المشاهدة')] },
      { id: 'DOC-09', by: 'I-01', date: '2026-11-16', title: T('Laboratory request: fire debris analysis, EX-02 and EX-03', 'طلب مختبر: تحليل مخلفات الحريق، EX-02 وEX-03'), gaps: [] },
      { id: 'DOC-10', by: 'LX-4', date: '2026-11-19', title: T('Laboratory result: EX-02, no ignitable liquid residue identified', 'نتيجة المختبر: EX-02، لم تُرصد بقايا سوائل قابلة للاشتعال'), gaps: [] },
      { id: 'DOC-11', by: 'I-01', date: '2026-11-15', title: T('Arc mapping notes, living room circuits', 'ملاحظات تحليل مواقع الأقواس الكهربائية، دوائر غرفة المعيشة'), gaps: [] },
      { id: 'DOC-12', by: 'I-01', date: '2026-11-19', title: T('Hypothesis matrix, H1 to H4 against E1 to E8', 'مصفوفة الفرضيات، H1 إلى H4 مقابل E1 إلى E8'), gaps: [] },
      { id: 'DOC-13', by: 'I-01', date: '2026-11-19', title: T('Decision log with rationale', 'سجل القرارات ومبرراتها'), gaps: [] },
      { id: 'DOC-14', by: 'I-01', date: '2026-11-14', title: T('Scene release record', 'محضر تسليم المسرح'), gaps: [] },
      { id: 'DOC-15', by: 'EO-1', date: '2026-11-18', title: T('Exhibit register', 'سجل الأحراز'), gaps: [] },
      { id: 'DOC-16', by: 'EO-1', date: '2026-11-18', title: T('Chain-of-custody log', 'سجل سلسلة الحيازة'), gaps: [] }
    ],

    /* ------------------------------------------------------------ the exhibit register (evidence ids are FC-0147's) */
    exhibits: [
      { id: 'EX-01', kind: 'physical', seal: 'SB-204871', at: '2026-11-14 05:12', by: 'I-01', evidence: 'E2', name: T('Conductor section of the multi-socket extension lead, with arc site', 'جزء من موصل الوصلة متعددة المقابس، وعليه موقع القوس الكهربائي'), from: T('Living room, behind the sofa', 'غرفة المعيشة، خلف الأريكة') },
      { id: 'EX-02', kind: 'physical', seal: 'SB-204872', at: '2026-11-14 05:40', by: 'I-01', evidence: 'E4', name: T('Fire debris sample, floor by the sofa, sealed can', 'عينة مخلفات حريق من الأرضية قرب الأريكة، في علبة مختومة'), from: T('Living room', 'غرفة المعيشة') },
      { id: 'EX-03', kind: 'physical', seal: 'SB-204873', at: '2026-11-14 05:55', by: 'I-01', evidence: null, name: T('Comparison sample, carpet, sealed can', 'عينة مقارنة من السجاد، في علبة مختومة'), from: T('Bedroom 1', 'غرفة النوم 1') },
      { id: 'EX-04', kind: 'physical', seal: 'SB-204874', at: '2026-11-14 06:20', by: 'I-02', evidence: 'E5', name: T('E-scooter battery pack', 'حزمة بطارية السكوتر الكهربائي'), from: T('Entrance hall', 'المدخل') },
      { id: 'DX-01', kind: 'digital', hash: '9f2c…41ad', at: '2026-11-14 06:10', by: 'I-02', evidence: 'E1', name: T('Alarm panel event log export', 'مستخرج سجل أحداث لوحة الإنذار'), from: T('Alarm panel, residential tower', 'لوحة الإنذار، البرج السكني') },
      { id: 'DX-02', kind: 'digital', hash: 'c71e…08b3', at: '2026-11-14 10:30', by: 'I-02', evidence: 'E7', name: T('CCTV export, building corridor camera, 23:30 to 02:30', 'مستخرج كاميرا ممر المبنى، من 23:30 إلى 02:30'), from: T('Building CCTV system, Company K-2', 'نظام كاميرات المبنى، الشركة K-2') },
      { id: 'DX-03', kind: 'digital', hash: '5d0b…e917', at: '2026-11-14 06:50', by: 'I-01', evidence: null, name: T('Scene photo set, 412 images', 'مجموعة صور المسرح، 412 صورة'), from: T('Scene, Unit 3B', 'المسرح، الوحدة 3B') }
    ],
    exhibitKinds: { physical: T('Physical', 'مادي'), digital: T('Digital', 'رقمي') },

    /* ------------------------------------------------------------ the chain-of-custody log, as recorded (append-only).
       `copy` marks a working copy made from the master; each copy keeps the master's hash */
    custody: [
      { id: 'T-01', ex: 'EX-01', at: '2026-11-14 05:12', from: 'SCENE', to: 'I-01', seal: 'SB-204871', signed: true },
      { id: 'T-02', ex: 'EX-01', at: '2026-11-14 11:20', from: 'I-01', to: 'STORE', seal: 'SB-204871', signed: true },
      { id: 'T-03', ex: 'EX-01', at: '2026-11-18 09:40', from: 'STORE', to: 'EEX', seal: 'SB-204817', signed: true },
      { id: 'T-04', ex: 'EX-02', at: '2026-11-14 05:40', from: 'SCENE', to: 'I-01', seal: 'SB-204872', signed: true },
      { id: 'T-05', ex: 'EX-02', at: '2026-11-14 09:05', from: 'I-01', to: 'STORE', seal: 'SB-204872', signed: true },
      { id: 'T-06', ex: 'EX-02', at: '2026-11-16 08:30', from: 'STORE', to: 'C-2', seal: 'SB-204872', signed: true },
      { id: 'T-07', ex: 'EX-02', at: '2026-11-17 14:10', from: 'C-2', to: 'LAB', seal: 'SB-204872', signed: true },
      { id: 'T-08', ex: 'EX-03', at: '2026-11-14 05:55', from: 'SCENE', to: 'I-01', seal: 'SB-204873', signed: true },
      { id: 'T-09', ex: 'EX-03', at: '2026-11-14 09:05', from: 'I-01', to: 'STORE', seal: 'SB-204873', signed: true },
      { id: 'T-10', ex: 'EX-03', at: '2026-11-16 08:30', from: 'STORE', to: 'C-2', seal: 'SB-204873', signed: true },
      { id: 'T-11', ex: 'EX-03', at: '2026-11-16 12:05', from: 'C-2', to: 'LAB', seal: 'SB-204873', signed: true },
      { id: 'T-12', ex: 'EX-04', at: '2026-11-14 06:20', from: 'SCENE', to: 'I-02', seal: 'SB-204874', signed: true },
      { id: 'T-13', ex: 'EX-04', at: '2026-11-14 07:45', from: 'I-02', to: 'STORE', seal: 'SB-204874', signed: false },
      { id: 'T-14', ex: 'DX-01', at: '2026-11-14 06:10', from: 'PANEL', to: 'I-02', hash: '9f2c…41ad', signed: true },
      { id: 'T-15', ex: 'DX-01', at: '2026-11-14 07:45', from: 'I-02', to: 'STORE', hash: '9f2c…41ad', signed: true },
      { id: 'T-16', ex: 'DX-02', at: '2026-11-14 10:30', from: 'BMS', to: 'I-02', hash: 'c71e…08b3', signed: true },
      { id: 'T-17', ex: 'DX-02', at: '2026-11-14 12:00', from: 'I-02', to: 'STORE', hash: 'c71e…08b3', signed: true },
      { id: 'T-18', ex: 'DX-02', copy: 'WC-2', at: '2026-11-15 09:15', from: 'STORE', to: 'I-01', hash: 'c71e…08b3', signed: true },
      { id: 'T-19', ex: 'DX-02', copy: 'WC-3', at: '2026-11-15 09:20', from: 'STORE', to: 'DFL', hash: 'c71e…5a90', signed: true },
      { id: 'T-20', ex: 'DX-03', at: '2026-11-14 06:50', from: 'SCENE', to: 'I-01', hash: '5d0b…e917', signed: true },
      { id: 'T-21', ex: 'DX-03', at: '2026-11-14 07:30', from: 'I-01', to: 'STORE', hash: '5d0b…e917', signed: true }
    ],
    /* the deterministic custody checks; the evidence handling procedure (register entry KS-09,
       illustrative) sets the gap threshold at 12 h */
    custodyRules: {
      window: ['2026-11-14 04:00', '2026-11-18 12:00'], gapHours: [4, 12, 24], sopGap: 12, sop: 'KS-09',
      checks: [
        { id: 'continuity', title: T('Continuity of holder', 'استمرارية الحائز'), text: T('Each transfer starts with the holder the previous record left the exhibit with.', 'تبدأ كل عملية نقل من الحائز الذي انتهى إليه السجل السابق.') },
        { id: 'gap', title: T('Time with a person or courier', 'مدة البقاء لدى شخص أو ناقل'), text: T('An exhibit held by a person or courier longer than the threshold, with no further record.', 'حرز بقي لدى شخص أو ناقل مدة تتجاوز الحد دون أي سجل لاحق.') },
        { id: 'seal', title: T('Seal number', 'رقم الختم'), text: T('Every recorded seal number matches the seal applied at collection.', 'يطابق كل رقم ختم مسجَّل الختمَ الذي وُضع عند الجمع.') },
        { id: 'hash', title: T('Hash', 'البصمة الرقمية'), text: T('Every transfer and working copy carries the hash recorded at acquisition.', 'تحمل كل عملية نقل وكل نسخة عمل البصمة المسجَّلة عند الاستخراج.') },
        { id: 'sign', title: T('Signature', 'التوقيع'), text: T('Every transfer has a recorded signature.', 'لكل عملية نقل توقيع مسجَّل.') }
      ]
    },

    /* ------------------------------------------------------------ recorded decisions (the investigator's) */
    decisions: [
      { id: 'D-01', at: '2026-11-14 04:30', by: 'I-01', text: T('Scene of Unit 3B accepted from the incident commander', 'استلام مسرح الوحدة 3B من قائد الحادث'), why: T('Fire extinguished and the unit declared safe to enter', 'إخماد الحريق وإعلان الوحدة آمنة للدخول') },
      { id: 'D-02', at: '2026-11-14 07:20', by: 'I-01', text: T('Documentation confirmed complete before release', 'تأكيد اكتمال التوثيق قبل التسليم'), why: T('Capture gaps G1 to G3 closed, including the balcony door', 'سدّ ثغرات التوثيق من G1 إلى G3، ومنها باب الشرفة') },
      { id: 'D-03', at: '2026-11-14 08:15', by: 'I-01', text: T('Scene released to the building manager, Company K-2', 'تسليم المسرح لإدارة المبنى، الشركة K-2'), why: T('Examination complete and exhibits recovered', 'اكتمال الفحص واستخراج الأحراز') },
      { id: 'D-04', at: '2026-11-15 10:05', by: 'I-01', text: T('CCTV clock offset of 3 min 10 s accepted; original times kept', 'قبول فرق توقيت الكاميرا البالغ 3 دقائق و10 ثوانٍ مع الاحتفاظ بالأوقات الأصلية'), why: T('Occupant’s exit on CCTV matched with the unit door contact', 'مطابقة مغادرة الساكن في تسجيل الكاميرا مع حسّاس باب الوحدة') },
      { id: 'D-05', at: '2026-11-16 07:50', by: 'I-01', text: T('Fire debris analysis requested for EX-02, with comparison sample EX-03', 'طلب تحليل مخلفات الحريق للعينة EX-02 مع عينة المقارنة EX-03'), why: T('To test H3, deliberate ignition with an ignitable liquid', 'لاختبار الفرضية H3، الإشعال المتعمَّد باستخدام سائل قابل للاشتعال') },
      { id: 'D-06', at: '2026-11-19 16:30', by: 'I-01', text: T('Hypotheses H1 to H4 assessed against evidence E1 to E7', 'تقييم الفرضيات H1 إلى H4 مقابل الأدلة E1 إلى E7'), why: T('Matrix updated after the laboratory result; E8 still to assess', 'تحديث المصفوفة بعد نتيجة المختبر، وما زال E8 بحاجة إلى تقييم') }
    ],

    /* ------------------------------------------------------------ use case 01: the scripted task plan (illustrative).
       Each step names its tool, the data scopes it may use and its risk; `result` is scripted per scope */
    plan: {
      phase: T('Next phase of FC-0147: corroboration and laboratory follow-up', 'المرحلة التالية من القضية FC-0147: التعزيز ومتابعة المختبر'),
      start: '09:00:00',
      steps: [
        { id: 'P1', risk: 'low', proposed: 'b',
          title: T('Check the alarm export against the panel clock', 'التحقق من مستخرج الإنذار مقابل ساعة اللوحة'),
          why: T('The alarm export has no recorded clock check (checklist item R06).', 'لا يتضمن مستخرج الإنذار تحققاً مسجّلاً من الساعة (البند R06).'),
          tool: T('Log comparison, read-only', 'مقارنة السجلات، قراءة فقط'),
          scopes: [{ id: 'a', label: T('DX-01 only', 'DX-01 فقط') }, { id: 'b', label: T('DX-01 and the panel service record', 'DX-01 وسجل صيانة اللوحة') }],
          result: {
            a: T('Panel clock within 5 s of the reference time noted at export (06:10). No offset suggested; the panel clock stays the timeline reference.', 'ساعة اللوحة ضمن 5 ثوانٍ من المرجع الزمني المدوَّن عند الاستخراج (06:10). لا يُقترح فرق توقيت، وتبقى ساعة اللوحة مرجع الخط الزمني.'),
            b: T('Panel clock within 5 s of the reference noted at export (06:10); the service record shows a clock synchronisation on 2026-10-02. No offset suggested.', 'ساعة اللوحة ضمن 5 ثوانٍ من المرجع المدوَّن عند الاستخراج (06:10)، ويُظهر سجل الصيانة مزامنة للساعة في 2026-10-02. لا يُقترح فرق توقيت.')
          } },
        { id: 'P2', risk: 'medium', proposed: 'b',
          title: T('Compile the CCTV viewing index', 'إعداد فهرس مشاهدة تسجيلات الكاميرا'),
          why: T('The CCTV export has no viewing index (checklist item R07).', 'لا يتضمن مستخرج الكاميرا فهرساً للمشاهدة (البند R07).'),
          tool: T('Index builder, on working copy WC-2', 'أداة الفهرسة، على نسخة العمل WC-2'),
          scopes: [{ id: 'a', label: T('WC-2, 01:30 to 02:30', 'WC-2، من 01:30 إلى 02:30') }, { id: 'b', label: T('WC-2, full export 23:30 to 02:30', 'WC-2، المستخرج كاملاً من 23:30 إلى 02:30') }],
          result: {
            a: T('Index drafted: 5 segments with movement at the unit door, all after the occupant’s exit (02:10:20, CCTV clock). For the investigator to verify against the footage.', 'أُعدّت مسودة الفهرس: 5 مقاطع فيها حركة عند باب الوحدة، جميعها بعد مغادرة الساكن (02:10:20 بحسب ساعة الكاميرا). وعلى المحقق التحقق منها مقابل التسجيل.'),
            b: T('Index drafted: 9 segments with corridor movement; none at the unit door between 23:40 and the occupant’s exit (CCTV clock). For the investigator to verify against the footage.', 'أُعدّت مسودة الفهرس: 9 مقاطع فيها حركة في الممر، ولا شيء عند باب الوحدة بين 23:40 ومغادرة الساكن (بحسب ساعة الكاميرا). وعلى المحقق التحقق منها مقابل التسجيل.')
          } },
        { id: 'P3', risk: 'medium', proposed: 'b',
          title: T('Cross-check statement times against the alarm log', 'مقارنة الأوقات في الإفادات بسجل الإنذار'),
          why: T('Two statements give times before the first detector activation.', 'تذكر إفادتان أوقاتاً تسبق تفعيل أول كاشف.'),
          tool: T('Timeline comparison, read-only', 'مقارنة الخط الزمني، قراءة فقط'),
          scopes: [{ id: 'a', label: T('DOC-04, DOC-05 and DX-01', 'DOC-04 وDOC-05 وDX-01') }, { id: 'b', label: T('All statements and all logs', 'جميع الإفادات وجميع السجلات') }],
          result: {
            a: T('The occupant’s “about 01:55” is 9 min before the first activation (02:04:10); the neighbour’s glow at about 02:00 is 4 min before it. Both flagged for the investigator; the check does not choose an explanation.', 'عبارة الساكن «نحو 01:55» تسبق أول تفعيل (02:04:10) بتسع دقائق، ووهج الجار نحو 02:00 يسبقه بأربع دقائق. نُبّه المحقق إلى الأمرين، ولا يرجّح الفحص أي تفسير.'),
            b: T('As for the narrower scope, plus: the responder account times match the call at 02:06:05. Two times flagged for the investigator; the check does not choose an explanation.', 'كما في النطاق الأضيق، إضافة إلى أن أوقات إفادة المستجيبين تطابق البلاغ عند 02:06:05. نُبّه المحقق إلى وقتين، ولا يرجّح الفحص أي تفسير.')
          } },
        { id: 'P4', risk: 'high', proposed: null, contact: 'K-2', cites: 'KS-16',
          title: T('Request the building’s maintenance records', 'طلب سجلات صيانة المبنى'),
          why: T('Electrical installation and maintenance records are missing (checklist item R12); they bear on H1.', 'سجلات التمديدات الكهربائية وصيانتها غير موجودة (البند R12)، ولها صلة بالفرضية H1.'),
          tool: T('Request letter template ILL-TPL-02; sending is manual', 'قالب خطاب الطلب ILL-TPL-02، والإرسال يدوي'),
          scopes: [{ id: 'a', label: T('Unit 3B electrical records, last 24 months', 'السجلات الكهربائية للوحدة 3B، آخر 24 شهراً') }, { id: 'b', label: T('All maintenance records for the tower', 'جميع سجلات الصيانة للبرج') }],
          result: {
            a: T('Request letter RL-0147-01 to Company K-2 drafted, limited to Unit 3B electrical records for 24 months. Not sent: the investigator checks, signs and sends it.', 'أُعدّت مسودة خطاب الطلب RL-0147-01 إلى الشركة K-2، مقصورة على السجلات الكهربائية للوحدة 3B لمدة 24 شهراً. لم يُرسَل: يراجعه المحقق ويوقّعه ويرسله.'),
            b: T('Request letter RL-0147-01 drafted for all tower maintenance records, wider than the hypotheses need. Not sent: the investigator checks, signs and sends it.', 'أُعدّت مسودة خطاب الطلب RL-0147-01 لجميع سجلات صيانة البرج، وهو نطاق أوسع مما تحتاجه الفرضيات. لم يُرسَل: يراجعه المحقق ويوقّعه ويرسله.')
          } },
        { id: 'P5', risk: 'low', proposed: 'b', cites: 'KS-14',
          title: T('Prepare the laboratory submission form for EX-04', 'إعداد نموذج إرسال الحرز EX-04 إلى المختبر'),
          why: T('A battery examination would test H4 further.', 'فحص البطارية يتيح اختبار الفرضية H4 بصورة أوفى.'),
          tool: T('Form ILL-FM-01, filled from the register', 'النموذج ILL-FM-01، يُعبّأ من السجل'),
          scopes: [{ id: 'a', label: T('Register entry EX-04', 'قيد السجل EX-04') }, { id: 'b', label: T('Register entry and custody log, EX-04', 'قيد السجل وسجل الحيازة، EX-04') }],
          result: {
            a: T('Form ILL-FM-01 filled: EX-04, seal SB-204874, collected 2026-11-14 06:20 by Investigator I-02. Not submitted: the investigator signs and sends it.', 'عُبّئ النموذج ILL-FM-01: الحرز EX-04، الختم SB-204874، جُمع في 2026-11-14 الساعة 06:20 بواسطة المحقق I-02. لم يُرسَل: يوقّعه المحقق ويرسله.'),
            b: T('Form ILL-FM-01 filled: EX-04, seal SB-204874. Custody: transfer T-13 has no recorded signature; resolve it before submission. Not submitted: the investigator signs and sends it.', 'عُبّئ النموذج ILL-FM-01: الحرز EX-04، الختم SB-204874. الحيازة: عملية النقل T-13 بلا توقيع مسجَّل، ويجب معالجتها قبل الإرسال. لم يُرسَل: يوقّعه المحقق ويرسله.')
          } },
        { id: 'P6', risk: 'low', proposed: 'a', cites: 'KS-15',
          title: T('Fill the interim progress note for the supervisor', 'تعبئة مذكرة سير العمل المرحلية للمشرف'),
          why: T('The supervisor review is due on 2026-11-21.', 'موعد مراجعة المشرف في 2026-11-21.'),
          tool: T('Report template ILL-TPL-01, fixed fields', 'قالب التقرير ILL-TPL-01، حقول ثابتة'),
          scopes: [{ id: 'a', label: T('Decision log DOC-13', 'سجل القرارات DOC-13') }, { id: 'b', label: T('Decision log, matrix and laboratory result', 'سجل القرارات والمصفوفة ونتيجة المختبر') }],
          result: {
            a: T('Interim note filled from recorded decisions D-01 to D-06. No determination: none is recorded. Draft for the investigator to edit and send.', 'عُبّئت المذكرة المرحلية من القرارات المسجّلة D-01 إلى D-06. لا يوجد قرار بشأن السبب لأنه لم يُسجَّل بعد. مسودة يعدّلها المحقق ويرسلها.'),
            b: T('Interim note filled from D-01 to D-06, the matrix status (E8 not yet assessed) and the EX-02 result. No determination: none is recorded. Draft for the investigator to edit and send.', 'عُبّئت المذكرة من D-01 إلى D-06 وحالة المصفوفة (E8 لم يُقيَّم بعد) ونتيجة EX-02. لا يوجد قرار بشأن السبب لأنه لم يُسجَّل بعد. مسودة يعدّلها المحقق ويرسلها.')
          } }
      ],
      risks: { low: T('Low risk', 'مخاطر منخفضة'), medium: T('Medium risk', 'مخاطر متوسطة'), high: T('High risk', 'مخاطر عالية') }
    },

    /* ------------------------------------------------------------ use case 02: file review against the case file
       standard, register entry KS-08 (illustrative) */
    review: {
      procedure: 'KS-08',
      checklist: [
        { id: 'R01', clause: '2.1', docs: ['DOC-01'], item: T('Scene examination report', 'تقرير فحص المسرح') },
        { id: 'R02', clause: '2.2', docs: ['DOC-02'], item: T('Photo log with hash manifest', 'سجل الصور مع بيان البصمات') },
        { id: 'R03', clause: '2.3', docs: ['DOC-03'], item: T('Scene sketch and plan', 'رسم المسرح والمخطط') },
        { id: 'R04', clause: '2.4', docs: ['DOC-04', 'DOC-05'], item: T('Witness and occupant statements', 'إفادات الشهود والساكن') },
        { id: 'R05', clause: '2.5', docs: ['DOC-06'], item: T('Responder account', 'إفادة المستجيبين'), task: T('Obtain the crew commander’s signature on the responder account', 'الحصول على توقيع قائد الطاقم على إفادة المستجيبين') },
        { id: 'R06', clause: '2.6', docs: ['DOC-07'], item: T('Alarm panel export with clock check', 'مستخرج لوحة الإنذار مع التحقق من الساعة'), task: T('Record the panel clock check for the alarm export', 'تسجيل التحقق من ساعة اللوحة لمستخرج الإنذار') },
        { id: 'R07', clause: '2.7', docs: ['DOC-08'], item: T('CCTV export with viewing index', 'مستخرج الكاميرا مع فهرس المشاهدة'), task: T('Compile the CCTV viewing index', 'إعداد فهرس مشاهدة تسجيلات الكاميرا') },
        { id: 'R08', clause: '2.8', docs: ['DOC-09', 'DOC-10'], item: T('Laboratory request and result', 'طلب المختبر ونتيجته') },
        { id: 'R09', clause: '2.9', docs: ['DOC-11'], item: T('Arc mapping notes', 'ملاحظات تحليل مواقع الأقواس الكهربائية') },
        { id: 'R10', clause: '2.10', docs: ['DOC-12'], item: T('Hypothesis matrix', 'مصفوفة الفرضيات') },
        { id: 'R11', clause: '2.11', docs: ['DOC-13'], item: T('Decision log with rationale', 'سجل القرارات ومبرراتها') },
        { id: 'R12', clause: '2.12', docs: [], item: T('Building maintenance and electrical records', 'سجلات صيانة المبنى والتمديدات الكهربائية'), task: T('Request the building maintenance and electrical records', 'طلب سجلات صيانة المبنى والتمديدات الكهربائية') },
        { id: 'R13', clause: '2.13', docs: ['DOC-14'], item: T('Scene release record', 'محضر تسليم المسرح') },
        { id: 'R14', clause: '2.14', docs: ['DOC-15', 'DOC-16'], item: T('Exhibit register and custody log', 'سجل الأحراز وسجل الحيازة') }
      ],
      /* inconsistencies between documents; each compares two records and quotes both */
      flags: [
        { id: 'F1', type: 'time', docs: ['DOC-04', 'DOC-07'], statementTime: '01:55',
          title: T('Statement time 9 min before the first alarm', 'وقت في الإفادة يسبق أول إنذار بتسع دقائق'),
          text: T('Possible explanations include an estimated time, a bedroom clock that was wrong, or a different sound. The flag does not choose between them.', 'من التفسيرات المحتملة: وقت تقديري، أو ساعة غرفة نوم غير دقيقة، أو صوت آخر. ولا يرجّح التنبيه أياً منها.'),
          a: { value: '01:55', quote: T('“I woke to the alarm at about 01:55 and left straight away.”', '«استيقظت على صوت الإنذار نحو الساعة 01:55 وغادرت فوراً.»') },
          b: { value: '02:04:10', quote: T('Zone 1, D1 smoke detector, living room: ALARM', 'المنطقة 1، كاشف الدخان D1، غرفة المعيشة: إنذار') },
          task: T('Re-interview the occupant on timing', 'إعادة مقابلة الساكن بشأن التوقيت') },
        { id: 'F2', type: 'exhibit', docs: ['DOC-05', 'DOC-15'], exhibit: 'DX-05',
          title: T('Exhibit named in a statement is not in the register', 'حرز مذكور في إفادة غير مقيَّد في السجل'),
          text: T('The statement names a phone video handed to Investigator I-02. The register has no entry for it.', 'تذكر الإفادة مقطع فيديو من الهاتف سُلّم إلى المحقق I-02، ولا يتضمن السجل قيداً له.'),
          a: { value: 'DX-05', quote: T('“I gave the officer the video from my phone; he labelled it DX-05.”', '«سلّمت الضابط مقطع الفيديو من هاتفي، ووسمه بالرمز DX-05.»') },
          b: { value: '∅', quote: T('Exhibit register: 7 entries, none numbered DX-05', 'سجل الأحراز: 7 قيود، ليس بينها DX-05') },
          task: T('Locate the phone video DX-05, then register and hash it', 'تحديد مكان مقطع الفيديو DX-05، ثم قيده وبصمه رقمياً') },
        { id: 'F3', type: 'result', docs: ['DOC-09', 'DOC-10'], samples: ['EX-02', 'EX-03'], reported: ['EX-02'],
          title: T('A submitted sample has no reported result', 'عينة مُرسلة بلا نتيجة مُبلَّغ عنها'),
          text: T('The request submits a debris sample and a comparison sample; the result reports on the debris sample only.', 'يتضمن الطلب عينة مخلفات وعينة مقارنة، بينما تقتصر النتيجة على عينة المخلفات.'),
          a: { value: '2', quote: T('Submitted: EX-02 fire debris; EX-03 comparison sample', 'المُرسل: EX-02 مخلفات حريق، وEX-03 عينة مقارنة') },
          b: { value: '1', quote: T('Reported: EX-02, no ignitable liquid residue identified', 'المُبلَّغ عنه: EX-02، لم تُرصد بقايا سوائل قابلة للاشتعال') },
          task: T('Ask the laboratory for the EX-03 result', 'طلب نتيجة EX-03 من المختبر') }
      ]
    },

    /* ------------------------------------------------------------ use case 04: the knowledge source register.
       Published standards by name and title only (`ref`, data/references.js): no edition, no section
       number, the edition held is for the programme team to confirm. Internal documents are invented,
       flagged `illustrative: true`, with ILL- codes, pending validation against the service's own */
    knowledge: {
      dueDays: 60,
      sources: [
        { id: 'KS-01', ref: 'nfpa-921', review: '2027-06-30', status: 'approved', owner: T('Fire Investigation Unit library', 'مكتبة وحدة التحقيق في الحرائق') },
        { id: 'KS-02', ref: 'nfpa-1033', review: '2027-06-30', status: 'approved', owner: T('Professional standards and accreditation office', 'مكتب المعايير المهنية والاعتماد') },
        { id: 'KS-03', ref: 'iso-27037', review: '2027-03-31', status: 'approved', owner: T('Digital forensics laboratory', 'مختبر الأدلة الرقمية') },
        { id: 'KS-04', ref: 'iso-17025', review: '2027-09-30', status: 'approved', owner: T('Laboratory quality manager', 'مدير الجودة في المختبر') },
        { id: 'KS-05', ref: 'astm-e1618', review: '2027-02-28', status: 'approved', owner: T('Forensic laboratory', 'المختبر الجنائي') },
        { id: 'KS-06', illustrative: true, code: 'ILL-SOP-01', version: 'v3.2', review: '2027-04-30', status: 'approved', title: T('Scene examination', 'فحص المسرح'), owner: T('Head of Fire Investigation', 'رئيس التحقيق في الحرائق') },
        { id: 'KS-07', illustrative: true, code: 'ILL-SOP-01', version: 'v2.4', review: '2026-05-31', status: 'expired', title: T('Scene examination (superseded by v3.2)', 'فحص المسرح (حلّ محلها الإصدار v3.2)'), owner: T('Head of Fire Investigation', 'رئيس التحقيق في الحرائق') },
        { id: 'KS-08', illustrative: true, code: 'ILL-SOP-02', version: 'v2.0', review: '2027-01-15', status: 'approved', title: T('Case file standard', 'معيار ملف القضية'), owner: T('Investigation Standards Office', 'مكتب معايير التحقيق') },
        { id: 'KS-09', illustrative: true, code: 'ILL-SOP-03', version: 'v4.1', review: '2027-05-31', status: 'approved', title: T('Evidence handling and chain of custody', 'التعامل مع الأدلة وسلسلة الحيازة'), owner: T('Evidence Management Unit', 'وحدة إدارة الأدلة') },
        { id: 'KS-10', illustrative: true, code: 'ILL-SOP-04', version: 'v1.4', review: '2026-10-31', status: 'expired', title: T('Digital evidence acquisition', 'استخراج الأدلة الرقمية'), owner: T('Digital forensics laboratory', 'مختبر الأدلة الرقمية') },
        { id: 'KS-11', illustrative: true, code: 'ILL-SOP-05', version: 'v3.0', review: '2027-02-28', status: 'draft', title: T('Investigation report structure', 'هيكل تقرير التحقيق'), owner: T('Investigation Standards Office', 'مكتب معايير التحقيق') },
        { id: 'KS-12', illustrative: true, code: 'ILL-GN-01', version: 'v0.9', review: '2027-01-31', status: 'under-review', title: T('Assistive tools in investigations: guidance note', 'الأدوات المساعدة في التحقيقات: مذكرة إرشادية'), owner: T('Investigation Governance Board', 'مجلس حوكمة التحقيقات') },
        { id: 'KS-13', illustrative: true, code: 'ILL-TB-01', version: 'v1.1', review: '2027-06-30', status: 'approved', title: T('Lithium-ion battery fires: technical bulletin', 'حرائق بطاريات الليثيوم أيون: نشرة فنية'), owner: T('Fire Investigation technical cell', 'الخلية الفنية للتحقيق في الحرائق') },
        { id: 'KS-14', illustrative: true, code: 'ILL-FM-01', version: 'v5', review: '2027-03-31', status: 'approved', title: T('Laboratory submission form', 'نموذج الإرسال إلى المختبر'), owner: T('Forensic laboratory', 'المختبر الجنائي') },
        { id: 'KS-15', illustrative: true, code: 'ILL-TPL-01', version: 'v1.2', review: '2027-08-31', status: 'approved', title: T('Investigation report template', 'قالب تقرير التحقيق'), owner: T('Investigation Standards Office', 'مكتب معايير التحقيق') },
        { id: 'KS-16', illustrative: true, code: 'ILL-TPL-02', version: 'v1.0', review: '2027-08-31', status: 'approved', title: T('Request letter template', 'قالب خطاب الطلب'), owner: T('Investigation Standards Office', 'مكتب معايير التحقيق') }
      ],
      statuses: {
        approved: T('Approved', 'معتمد'), 'under-review': T('Under review', 'قيد المراجعة'), expired: T('Expired', 'منتهي الصلاحية'),
        draft: T('Draft', 'مسودة'), suspended: T('Suspended', 'معلّق')
      },
      kinds: { published: T('Published standard', 'معيار منشور'), internal: T('Internal document', 'وثيقة داخلية') }
    },

    /* ------------------------------------------------------------ use case 05: the report template, register entry
       KS-15 (illustrative). Each line is a fixed sentence with slots filled from recorded data; `src` lists the
       records it rests on */
    report: {
      template: 'KS-15',
      sections: [
        { id: 'summary', title: T('Summary', 'الملخص'), lines: [
          { src: ['DOC-07', 'DX-01'], vals: { date: '2026-11-14', time: '02:04:10' }, tpl: T('On {date}, the alarm panel recorded the first smoke detector activation in Unit 3B at {time}.', 'في {date} سجّلت لوحة الإنذار أول تفعيل لكاشف دخان في الوحدة 3B عند {time}.') },
          { src: ['DOC-04', 'D-04'], vals: { exit: '02:07:10' }, tpl: T('The occupant, Person P-01, left the unit unhurt at {exit}; the fire was confined to the unit.', 'غادر الساكن، الشخص P-01، الوحدة دون إصابة عند {exit}، وبقي الحريق داخل الوحدة.') },
          { src: ['D-01', 'D-03'], vals: { acc: '04:30', rel: '08:15' }, tpl: T('The investigator accepted the scene at {acc} and released it at {rel}.', 'استلم المحقق المسرح عند {acc} وسلّمه عند {rel}.') }
        ] },
        { id: 'scene', title: T('Scene examination', 'فحص المسرح'), lines: [
          { src: ['DOC-01', 'DOC-02', 'KS-06'], vals: { sop: 'ILL-SOP-01 v3.2', n: '412' }, tpl: T('The scene was examined under {sop} and documented in {n} images with a hash manifest.', 'فُحص المسرح وفق {sop} ووُثّق في {n} صورة مع بيان للبصمات الرقمية.') },
          { src: ['D-02'], vals: { gaps: 'G1, G2, G3' }, tpl: T('Documentation was confirmed complete before release, after capture gaps {gaps} were closed.', 'أُكّد اكتمال التوثيق قبل التسليم بعد سدّ ثغرات التوثيق {gaps}.') },
          { src: ['DOC-01', 'DOC-06'], vals: { room: T('living room', 'غرفة المعيشة') }, tpl: T('The heaviest damage was in the {room}; the balcony door was found open.', 'كان أشد الضرر في {room}، ووُجد باب الشرفة مفتوحاً.') }
        ] },
        { id: 'evidence', title: T('Evidence', 'الأدلة'), lines: [
          { src: ['DOC-15'], vals: { p: '4', d: '3' }, tpl: T('{p} physical and {d} digital exhibits are registered, each with a seal number or a hash.', 'قُيّد {p} أحراز مادية و{d} أحراز رقمية، لكل منها رقم ختم أو بصمة رقمية.') },
          { src: ['EX-01', 'DOC-11'], vals: { ex: 'EX-01' }, tpl: T('Exhibit {ex}, the extension lead conductor, shows an arc site; the circuit was energised.', 'يُظهر الحرز {ex}، موصل الوصلة الكهربائية، موقع قوس كهربائي، وكانت الدائرة موصولة بالتيار.') },
          { src: ['DOC-10', 'EX-02', 'KS-05'], vals: { ex: 'EX-02', std: 'ASTM E1618' }, tpl: T('Fire debris sample {ex}: no ignitable liquid residue identified ({std}).', 'عينة مخلفات الحريق {ex}: لم تُرصد بقايا سوائل قابلة للاشتعال ({std}).') },
          { src: ['EX-04', 'DOC-01'], vals: { ex: 'EX-04' }, tpl: T('The e-scooter battery pack {ex} is intact, with smoke damage only.', 'حزمة بطارية السكوتر {ex} سليمة، وأضرارها من الدخان فقط.') }
        ] },
        { id: 'timeline', title: T('Timeline', 'الخط الزمني'), lines: [
          { src: ['DX-01', 'DOC-07'], vals: { d: 'D1', t1: '02:04:10', t2: '02:07:15' }, tpl: T('First activation {d} at {t1}; the last bedroom detector activated at {t2}.', 'أول تفعيل للكاشف {d} عند {t1}، وفُعّل آخر كاشف في غرف النوم عند {t2}.') },
          { src: ['DOC-06'], vals: { call: '02:06:05', crew: '02:13:00' }, tpl: T('Emergency call at {call}; the first crew arrived at {crew}.', 'ورد بلاغ الطوارئ عند {call}، ووصل الطاقم الأول عند {crew}.') },
          { src: ['D-04', 'DX-02'], vals: { off: T('3 min 10 s', '3 دقائق و10 ثوانٍ') }, tpl: T('CCTV times are shown with the accepted offset of {off}; the original times are kept.', 'تُعرض أوقات الكاميرا بعد تطبيق فرق التوقيت المقبول البالغ {off}، مع الاحتفاظ بالأوقات الأصلية.') }
        ] },
        { id: 'hypotheses', title: T('Hypotheses', 'الفرضيات'), lines: [
          { src: ['DOC-12'], vals: { list: 'H1, H2, H3, H4' }, tpl: T('Four hypotheses were developed: {list}.', 'وُضعت أربع فرضيات: {list}.') },
          { src: ['D-06', 'DOC-12'], vals: { ev: T('E1 to E7', 'E1 إلى E7'), open: 'E8' }, tpl: T('Each was assessed against evidence {ev}; {open} remains to be assessed.', 'قُيّمت كل منها مقابل الأدلة {ev}، وما زال {open} بحاجة إلى تقييم.') },
          { src: ['D-05', 'DOC-09'], vals: { h: 'H3' }, tpl: T('Fire debris analysis was requested to test {h}.', 'طُلب تحليل مخلفات الحريق لاختبار الفرضية {h}.') }
        ] },
        { id: 'determination', title: T('Determination', 'القرار بشأن السبب'), fromDecision: true, lines: [] },
        { id: 'limitations', title: T('Limitations', 'القيود'), lines: [
          { src: ['D-04'], vals: { n: '1' }, tpl: T('The CCTV clock offset rests on {n} matched event.', 'يستند فرق توقيت الكاميرا إلى {n} حدث متطابق فقط.') },
          { src: ['DOC-09', 'DOC-10'], vals: { ex: 'EX-03' }, tpl: T('The result for comparison sample {ex} has not been reported.', 'لم تُبلَّغ بعد نتيجة عينة المقارنة {ex}.') },
          { src: ['DOC-16', 'KS-09'], vals: { sop: 'ILL-SOP-03 v4.1' }, tpl: T('Custody limitations recorded under {sop} are listed for disclosure.', 'القيود المتعلقة بالحيازة المسجّلة وفق {sop} مدرجة للإفصاح.') }
        ] }
      ],
      /* the options for the investigator's determination: FC-0147's hypotheses, or undetermined */
      hypotheses: [
        { id: 'H1', cls: 'accidental', text: T('Electrical failure of the multi-socket extension lead behind the sofa', 'عطل كهربائي في الوصلة متعددة المقابس خلف الأريكة') },
        { id: 'H2', cls: 'accidental', text: T('Discarded smoking materials on the sofa', 'مخلفات تدخين على الأريكة') },
        { id: 'H3', cls: 'incendiary', text: T('Deliberate ignition with an ignitable liquid', 'إشعال متعمَّد باستخدام سائل قابل للاشتعال') },
        { id: 'H4', cls: 'accidental', text: T('Lithium-ion battery failure, e-scooter charging in the entrance hall', 'عطل في بطارية ليثيوم أيون لسكوتر كهربائي قيد الشحن في المدخل') }
      ],
      classes: {
        accidental: T('Accidental', 'عرضي'), natural: T('Natural', 'طبيعي'),
        incendiary: T('Incendiary', 'متعمَّد'), undetermined: T('Undetermined', 'غير محدد')
      }
    },

    /* ------------------------------------------------------------ use case 06: the occupant's interview behind DOC-04
       (same interviewer, date and words as the statement) and a scripted summary draft of it. No text is
       generated: the draft is written for this showcase. Each sentence cites the lines it rests on (`cites`).
       `support` is what the scripted support check indicates, for the investigator to verify:
         supported    `keys` are details of the sentence found in its cited lines
         overstated   as supported, but `hedge` words of the cited lines are missing from the sentence
         unsupported  `claim` words appear in no line of the transcript, cited or not
       `alt` is the scripted wording used when the investigator chooses to edit. The Arabic side of each
       sentence (text.ar, alt.ar) is also the simulated machine translation draft for the bilingual file;
       `translation` holds its status and what a qualified translator checks before it is used. */
    interview: {
      doc: 'DOC-04', person: 'P-01', interviewer: 'I-02', reviewer: 'I-02', date: '2026-11-14', start: '03:20', end: '03:41',
      place: T('Residential tower, Unit 3B', 'البرج السكني، الوحدة 3B'),
      lines: [
        { n: 1, by: 'I-02', text: T('Investigator I-02 interviewing Person P-01, the occupant of Unit 3B, at the residential tower on 14 November 2026. The interview starts at 03:20.', 'المحقق I-02 يجري مقابلة مع الشخص P-01، ساكن الوحدة 3B، في البرج السكني بتاريخ 14 نوفمبر 2026. تبدأ المقابلة عند الساعة 03:20.') },
        { n: 2, by: 'I-02', text: T('Please tell me in your own words what happened tonight.', 'من فضلك، صِف لي بكلماتك ما حدث الليلة.') },
        { n: 3, by: 'P-01', text: T('I was asleep in my bedroom. I woke to the alarm at about 01:55 and left straight away.', 'كنت نائماً في غرفتي. استيقظت على صوت الإنذار نحو الساعة 01:55 وغادرت فوراً.') },
        { n: 4, by: 'I-02', text: T('How do you know it was 01:55?', 'كيف عرفت أن الساعة كانت 01:55؟') },
        { n: 5, by: 'P-01', text: T('I think I looked at my phone. I am not completely sure; I was half asleep.', 'أظن أنني نظرت إلى هاتفي، لكنني لست متأكداً تماماً، فقد كنت بين النوم واليقظة.') },
        { n: 6, by: 'I-02', text: T('Was your bedroom door open or closed?', 'هل كان باب غرفتك مفتوحاً أم مغلقاً؟') },
        { n: 7, by: 'P-01', text: T('Open. I always sleep with it open.', 'مفتوحاً. أنام دائماً والباب مفتوح.') },
        { n: 8, by: 'I-02', text: T('What did you see when you left the bedroom?', 'ماذا رأيت عندما خرجت من الغرفة؟') },
        { n: 9, by: 'P-01', text: T('Smoke in the corridor, and an orange light from the living room, near the sofa. I did not go in there.', 'دخاناً في الممر، وضوءاً برتقالياً قادماً من غرفة المعيشة قرب الأريكة. ولم أدخلها.') },
        { n: 10, by: 'I-02', text: T('How did you get out?', 'كيف خرجت؟') },
        { n: 11, by: 'P-01', text: T('Along the corridor, through the entrance hall and out of the front door.', 'عبر الممر، ثم المدخل، وخرجت من الباب الرئيسي.') },
        { n: 12, by: 'I-02', text: T('Did you notice anything in the entrance hall?', 'هل لاحظت شيئاً في المدخل؟') },
        { n: 13, by: 'P-01', text: T('The scooter was on charge by the door, as it is every night. I saw no smoke there and nothing wrong with it.', 'كان السكوتر موصولاً بالشاحن قرب الباب كعادته كل ليلة. لم أرَ دخاناً هناك، ولم ألاحظ فيه أي خلل.') },
        { n: 14, by: 'I-02', text: T('What was plugged in behind the sofa?', 'ما الذي كان موصولاً بالكهرباء خلف الأريكة؟') },
        { n: 15, by: 'P-01', text: T('The extension lead. The television and a lamp run from it.', 'الوصلة الكهربائية، ويعمل منها التلفاز ومصباح.') },
        { n: 16, by: 'I-02', text: T('Does anyone in the household smoke?', 'هل يدخّن أحد من أهل البيت؟') },
        { n: 17, by: 'P-01', text: T('No. Nobody smokes.', 'لا، لا أحد يدخّن.') },
        { n: 18, by: 'I-02', text: T('Was the balcony door open when you went to bed?', 'هل كان باب الشرفة مفتوحاً عندما ذهبت إلى النوم؟') },
        { n: 19, by: 'P-01', text: T('I don’t remember. Sometimes I leave it open for air.', 'لا أتذكر. أحياناً أتركه مفتوحاً للتهوية.') },
        { n: 20, by: 'I-02', text: T('Thank you. The interview ends at 03:41.', 'شكراً لك. تنتهي المقابلة عند الساعة 03:41.') }
      ],
      summary: [
        { id: 'S1', cites: [1, 20], support: 'supported',
          keys: { en: ['I-02', 'P-01', 'Unit 3B', '14 November 2026', '03:20', '03:41'], ar: ['I-02', 'P-01', '3B', '14 نوفمبر 2026', '03:20', '03:41'] },
          text: T('Investigator I-02 interviewed Person P-01, the occupant of Unit 3B, on 14 November 2026, from 03:20 to 03:41.', 'أجرى المحقق I-02 مقابلة مع الشخص P-01، ساكن الوحدة 3B، في 14 نوفمبر 2026، من الساعة 03:20 إلى 03:41.'),
          alt: T('Interview of Person P-01, the occupant of Unit 3B, by Investigator I-02 at the residential tower on 14 November 2026, 03:20 to 03:41.', 'مقابلة الشخص P-01، ساكن الوحدة 3B، أجراها المحقق I-02 في البرج السكني بتاريخ 14 نوفمبر 2026، من 03:20 إلى 03:41.') },
        { id: 'S2', cites: [3, 7], support: 'supported',
          keys: { en: ['asleep', 'bedroom', 'open'], ar: ['نائماً', 'غرفت', 'مفتوح'] },
          text: T('The occupant, Person P-01, was asleep in the bedroom, with the bedroom door open.', 'كان الساكن، الشخص P-01، نائماً في غرفته وبابها مفتوح.'),
          alt: T('In the occupant’s account, Person P-01 was asleep in the bedroom, and its door was open, as it always is at night.', 'بحسب إفادة الساكن، كان الشخص P-01 نائماً في غرفته، وبابها مفتوح كعادته كل ليلة.') },
        { id: 'S3', cites: [3, 5], support: 'overstated',
          keys: { en: ['alarm', '01:55', 'left'], ar: ['الإنذار', '01:55', 'غادر'] },
          hedge: { en: ['about', 'not completely sure'], ar: ['نحو', 'متأكد'] },
          text: T('The occupant was woken by the alarm at 01:55 and left the unit immediately.', 'استيقظ الساكن على صوت الإنذار عند الساعة 01:55 وغادر الوحدة على الفور.'),
          alt: T('The occupant put the time of waking to the alarm at about 01:55, while not completely sure of it, and left straight away.', 'قدّر الساكن وقت استيقاظه على صوت الإنذار بنحو الساعة 01:55 دون أن يكون متأكداً منه تماماً، وذكر أنه غادر فوراً.'),
          flag: T('Line 03 gives the time as about 01:55, and in line 05 the occupant is not completely sure of it. The draft states the time as exact. For context, the alarm panel logged the first activation at 02:04:10.', 'يذكر السطر 03 الوقت تقريبياً «نحو الساعة 01:55»، ويقول الساكن في السطر 05 إنه ليس متأكداً منه تماماً، بينما تورده المسودة وقتاً دقيقاً. وللاطلاع، سجّلت لوحة الإنذار أول تفعيل عند 02:04:10.') },
        { id: 'S4', cites: [9], support: 'supported',
          keys: { en: ['smoke', 'corridor', 'orange light', 'living room', 'sofa'], ar: ['دخان', 'الممر', 'برتقالي', 'غرفة المعيشة', 'الأريكة'] },
          text: T('On leaving the bedroom, the occupant saw smoke in the corridor and an orange light from the living room, near the sofa, and did not go into the living room.', 'عند خروجه من الغرفة رأى الساكن دخاناً في الممر وضوءاً برتقالياً من غرفة المعيشة قرب الأريكة، ولم يدخلها.'),
          alt: T('The occupant described smoke in the corridor and an orange light from the living room, near the sofa, and did not go in there.', 'وصف الساكن دخاناً في الممر وضوءاً برتقالياً قادماً من غرفة المعيشة قرب الأريكة، وذكر أنه لم يدخلها.') },
        { id: 'S5', cites: [11], support: 'supported',
          keys: { en: ['corridor', 'entrance hall', 'front door'], ar: ['الممر', 'المدخل', 'الباب الرئيسي'] },
          text: T('The occupant left along the corridor, through the entrance hall and out of the front door.', 'غادر الساكن عبر الممر ثم المدخل، وخرج من الباب الرئيسي.'),
          alt: T('In the occupant’s account, the way out was along the corridor, through the entrance hall and out of the front door.', 'بحسب إفادة الساكن، خرج عبر الممر ثم المدخل، ومنه إلى الباب الرئيسي.') },
        { id: 'S6', cites: [13], support: 'supported',
          keys: { en: ['scooter', 'on charge', 'smoke', 'nothing wrong'], ar: ['السكوتر', 'بالشاحن', 'دخان', 'خلل'] },
          text: T('The e-scooter was on charge by the door, as it is every night, and the occupant saw no smoke there and nothing wrong with it.', 'كان السكوتر موصولاً بالشاحن قرب الباب كل ليلة، ولم يرَ الساكن هناك دخاناً ولا أي خلل فيه.'),
          alt: T('The occupant said: “The scooter was on charge by the door, as it is every night. I saw no smoke there and nothing wrong with it.”', 'قال الساكن: «كان السكوتر موصولاً بالشاحن قرب الباب كعادته كل ليلة. لم أرَ دخاناً هناك، ولم ألاحظ فيه أي خلل.»') },
        { id: 'S7', cites: [14, 15], support: 'unsupported',
          keys: { en: ['extension lead', 'behind the sofa', 'television', 'lamp'], ar: ['الوصلة الكهربائية', 'خلف الأريكة', 'التلفاز', 'مصباح'] },
          claim: { en: ['sparking', 'days before'], ar: ['شرر', 'الأيام'] },
          text: T('The extension lead behind the sofa, which supplied the television and a lamp, had been sparking in the days before the fire.', 'كانت الوصلة الكهربائية خلف الأريكة، التي يعمل منها التلفاز ومصباح، تُصدر شرراً في الأيام التي سبقت الحريق.'),
          alt: T('An extension lead behind the sofa supplied the television and a lamp.', 'كان التلفاز ومصباح يعملان من الوصلة الكهربائية خلف الأريكة.'),
          flag: T('Line 15 names the extension lead and what runs from it, but no line in the transcript mentions sparking or the days before the fire. The detail would bear on hypothesis H1, yet the interview gives no source for it.', 'يذكر السطر 15 الوصلة الكهربائية وما يعمل منها، لكن لا يرد في أي سطر من المحضر ذكرٌ لشرر أو للأيام التي سبقت الحريق. ولهذا التفصيل صلة بالفرضية H1، ومع ذلك لا تقدّم المقابلة أي مصدر له.') },
        { id: 'S8', cites: [16, 17], support: 'supported',
          keys: { en: ['household', 'smoke'], ar: ['أهل البيت', 'يدخّن'] },
          text: T('Nobody in the household smokes.', 'لا أحد من أهل البيت يدخّن.'),
          alt: T('Asked whether anyone in the household smokes, the occupant answered: “No. Nobody smokes.”', 'عند سؤاله عمّا إذا كان أحد من أهل البيت يدخّن، أجاب الساكن: «لا، لا أحد يدخّن.»') },
        { id: 'S9', cites: [18, 19], support: 'supported',
          keys: { en: ['balcony door', 'remember', 'open for air'], ar: ['باب الشرفة', 'تذكر', 'للتهوية'] },
          text: T('The occupant does not remember whether the balcony door was open at bedtime, and sometimes leaves it open for air.', 'لا يتذكر الساكن إن كان باب الشرفة مفتوحاً عند ذهابه إلى النوم، وأحياناً يتركه مفتوحاً للتهوية.'),
          alt: T('The occupant could not say whether the balcony door was open at bedtime; it is sometimes left open for air.', 'لم يستطع الساكن الجزم بما إذا كان باب الشرفة مفتوحاً عند ذهابه إلى النوم، إذ يتركه مفتوحاً للتهوية أحياناً.') }
      ],
      /* the simulated Arabic translation draft (text.ar and alt.ar of the sentences kept): a draft until a
         qualified translator has reviewed it; the investigator's signature covers the summary of record */
      translation: {
        from: 'en', to: 'ar', status: 'draft',
        checks: [
          T('Times, codes and names exactly as in the English', 'الأوقات والرموز والأسماء كما وردت في النص الإنجليزي تماماً'),
          T('Hedges and attributions kept, such as “about”, “not completely sure” and “the occupant said”', 'الإبقاء على عبارات التحفّظ والإسناد، مثل «نحو» و«ليس متأكداً تماماً» و«ذكر الساكن»'),
          T('Terms consistent with the rest of the file, such as extension lead and e-scooter', 'توحيد المصطلحات مع بقية الملف، مثل الوصلة الكهربائية والسكوتر الكهربائي')
        ]
      }
    }
  };
});
