'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SYNTHETIC CASE RP-2027, RISK-BASED INSPECTION PROGRAMME 2027
   Used by domain 06, Fire Prevention & Risk Assessment (content/prevention-risk.js and
   demos/prevention-risk.js). The premises are in the shared synthetic district
   (cases/district.js), each inside its sector's zone.

   Entirely synthetic: no real premises, owner, address or record. Building ids are invented
   ("B-114": sector B, number 114). Records are dated as at 1 December 2026; the first
   programme week runs from 11 January 2027.

   What the file holds:
     model        the illustrative risk model: bands, risk factors (`drivers` in the code) and the
                  points table. A score is the district baseline plus one contribution per risk
                  factor, so every score is
                  explained exactly by its parts. Calibration from a back-test is included.
     buildings    44 premises in the 2027 programme pool, with their attributes, protection
                  systems, last inspection, open defects, incidents, complaints, the date of
                  every record, and (computed below from the points table) the score, risk factor
                  contributions, data confidence and statutory due date
     profiles     four buildings with inspection history and flagged records to check
     inspections  the programme week, capacity options, the ordering rule and reasons
     history      three years of incidents (December 2023 to November 2026) by month, cause,
                  sector, setting and time of day, generated from fixed parameters with a seeded
                  generator so every load gives the same records, with the patterns flagged
                  and the campaign themes a planner can choose from

   The derived values are computed here, once, from the data above them: the demonstrations
   only read them.
   ===================================================================== */
(function (root, factory) {
  const K = factory();
  if (typeof module === 'object' && module.exports) module.exports = K;
  else { root.FAIN_CASES = root.FAIN_CASES || {}; root.FAIN_CASES[K.id] = K; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = (en, ar) => ({ en, ar });
  const AS_AT = '2026-12-01', WEEK = '2027-01-11';

  /* ------------------------------------------------------------ date helpers (UTC, whole days and months) */
  const parts = s => s.split('-').map(Number);
  const dayNo = s => { const [y, m, d] = parts(s); return Date.UTC(y, m - 1, d || 1) / 86400000; };
  const monthNo = s => { const [y, m] = parts(s); return y * 12 + m - 1; };
  const addMonths = (s, n) => { const [y, m, d] = parts(s), t = y * 12 + m - 1 + n; return `${Math.floor(t / 12)}-${String(t % 12 + 1).padStart(2, '0')}-${String(d || 1).padStart(2, '0')}`; };

  /* ------------------------------------------------------------ occupancy types and their statutory interval (months) */
  const OCCUPANCIES = [
    { id: 'tower', interval: 12, name: T('Residential tower', 'برج سكني') },
    { id: 'villa', interval: 36, name: T('Villa compound', 'مجمّع فلل') },
    { id: 'oldtown', interval: 24, name: T('Old town mixed use', 'مبنى مختلط في المنطقة القديمة') },
    { id: 'mall', interval: 12, name: T('Shopping centre', 'مركز تسوق') },
    { id: 'warehouse', interval: 24, name: T('Warehouse', 'مستودع') },
    { id: 'workshop', interval: 24, name: T('Workshop', 'ورشة') },
    { id: 'labour', interval: 12, name: T('Labour accommodation', 'سكن عمال') },
    { id: 'school', interval: 12, name: T('School', 'مدرسة') },
    { id: 'hotel', interval: 12, name: T('Hotel', 'فندق') }
  ];
  const INTERVAL = Object.fromEntries(OCCUPANCIES.map(o => [o.id, o.interval]));

  /* ------------------------------------------------------------ the illustrative risk model */
  const MODEL = {
    id: 'RM-2027.1', base: 4, asAt: AS_AT,
    name: T('Illustrative risk model RM-2027.1', 'نموذج المخاطر التوضيحي RM-2027.1'),
    card: T('Trained on 2020 to 2025 incident and inspection records. Recalibrated September 2026; next review March 2027.',
      'دُرّب على سجلات الحوادث والتفتيش من 2020 إلى 2025. أُعيدت معايرته في سبتمبر 2026، والمراجعة التالية في مارس 2027.'),
    bands: [
      { id: 'low', min: 0, name: T('Low', 'منخفضة') },
      { id: 'medium', min: 30, name: T('Medium', 'متوسطة') },
      { id: 'high', min: 50, name: T('High', 'مرتفعة') },
      { id: 'vhigh', min: 70, name: T('Very high', 'مرتفعة جداً') }
    ],
    drivers: [
      { id: 'use', name: T('Occupancy and sleeping risk', 'نوع الإشغال والمبيت ليلاً') },
      { id: 'height', name: T('Height', 'الارتفاع') },
      { id: 'age', name: T('Building age', 'عمر المبنى') },
      { id: 'protection', name: T('Fire protection systems', 'أنظمة الحماية من الحريق') },
      { id: 'inspection', name: T('Inspection history and defects', 'سجل التفتيش والمخالفات') },
      { id: 'incidents', name: T('Incidents, last 5 years', 'الحوادث خلال آخر 5 سنوات') },
      { id: 'complaints', name: T('Complaints', 'الشكاوى') },
      { id: 'hazmat', name: T('Hazardous materials', 'المواد الخطرة') }
    ],
    baseName: T('District baseline', 'خط الأساس للمنطقة'),
    /* points per attribute value; a driver's contribution is the sum of its points */
    points: {
      use: { tower: 8, villa: 3, oldtown: 10, mall: 7, warehouse: 5, workshop: 7, labour: 12, school: 6, hotel: 9 },
      night: { high: 4, some: 2, none: 0 },
      height: { high: 6, mid: 3 },                        // 18 storeys or more; 8 to 17
      age: { pre1990: 8, from1990: 5, from2005: 2 },      // built before 1990; 1990 to 2004; 2005 to 2014
      sprinklers: { full: 0, partial: 4, none: 7 },
      detection: { addressable: 0, conventional: 2, none: 6 },
      status: { ok: 0, impaired: 6, unknown: 3 },
      overdue: 6, outcome: { pass: 0, minor: 2, major: 6 }, defect: 2, defectsMax: 8,
      incident: 4, incidentsMax: 16, complaint: 3, complaintsMax: 9, hazmat: 8
    },
    /* back-test: scores from records as at 31 December 2024, against fires in 2025, all premises on the register */
    calibration: {
      note: T('Back-test on the 2025 incident year, all 1,180 premises on the district register. Share of premises with at least one fire in the year.',
        'اختبار رجعي على حوادث عام 2025 لجميع المنشآت المسجّلة في المنطقة وعددها 1,180 منشأة: نسبة المنشآت التي شهدت حريقاً واحداً على الأقل خلال العام.'),
      rows: [
        { band: 'vhigh', predicted: 24, observed: 21, n: 38 },
        { band: 'high', predicted: 11, observed: 12, n: 142 },
        { band: 'medium', predicted: 5, observed: 7, n: 396 },
        { band: 'low', predicted: 2, observed: 4, n: 604 }
      ],
      flag: T('Observed rates are above predicted in the medium and low bands. Premises with sparse records may be under-rated; to be reviewed at the March 2027 recalibration.',
        'المعدلات المرصودة أعلى من المتوقعة في الفئتين المتوسطة والمنخفضة، وقد تكون المنشآت ذات السجلات الشحيحة مقدَّرة بأقل من حقيقتها. وتُراجع هذه المسألة في معايرة مارس 2027.')
    }
  };

  /* the records behind each building, and how long each stays current (months) */
  const RECORDS = [
    { id: 'register', maxMonths: 36, name: T('Building register entry', 'قيد سجل المباني') },
    { id: 'inspection', maxMonths: null, name: T('Last inspection', 'آخر تفتيش') },          // current until the statutory due date
    { id: 'systems', maxMonths: 12, name: T('System maintenance certificate', 'شهادة صيانة الأنظمة') },
    { id: 'licence', maxMonths: 24, name: T('Occupancy and trade licence', 'رخصة الإشغال والرخصة التجارية') },
    { id: 'incidents', maxMonths: 3, name: T('Incident records', 'سجلات الحوادث') }
  ];

  /* ------------------------------------------------------------ the 2027 programme pool
     [id, sector, x, y, occupancy, storeys, built, sprinklers, detection, system status at last inspection,
      last inspection, outcome, open defects, incidents in 5 years, complaints, hazardous materials,
      occupancy at night, register dated, systems certificate dated, licence dated] */
  const ROWS = [
    ['A-101', 'A', 112, 82, 'villa', 2, 1998, 'none', 'conventional', 'ok', '2024-02-12', 'pass', 0, 1, 0, false, 'some', '2024-03', '2026-01', '2025-02'],
    ['A-103', 'A', 248, 104, 'school', 2, 1994, 'partial', 'conventional', 'ok', '2026-02-03', 'minor', 1, 1, 1, false, 'none', '2024-09', '2026-01', '2025-09'],
    ['A-105', 'A', 182, 64, 'villa', 2, 2016, 'none', 'addressable', 'ok', '2025-05-20', 'pass', 0, 0, 0, false, 'some', '2024-11', '2026-04', '2025-02'],
    ['A-107', 'A', 86, 156, 'villa', 2, 1986, 'none', 'none', 'unknown', '2021-11-03', 'minor', 1, 2, 1, false, 'some', '2018-04', '2020-11', '2021-10'],
    ['A-109', 'A', 204, 164, 'villa', 3, 2003, 'none', 'conventional', 'ok', '2024-09-15', 'pass', 0, 1, 0, false, 'some', '2024-05', '2025-12', '2025-03'],

    ['B-110', 'B', 382, 84, 'tower', 22, 2006, 'full', 'addressable', 'ok', '2026-03-02', 'minor', 1, 2, 0, false, 'high', '2024-02', '2026-02', '2025-11'],
    ['B-112', 'B', 456, 62, 'tower', 34, 2011, 'full', 'addressable', 'ok', '2026-05-19', 'pass', 0, 1, 0, false, 'high', '2025-01', '2026-05', '2026-01'],
    ['B-114', 'B', 528, 96, 'tower', 28, 2008, 'full', 'addressable', 'impaired', '2025-06-18', 'major', 2, 3, 1, false, 'high', '2023-02', '2025-04', '2025-10'],
    ['B-116', 'B', 400, 156, 'tower', 16, 1997, 'partial', 'conventional', 'ok', '2026-01-19', 'minor', 2, 2, 1, false, 'high', '2024-02', '2025-08', '2024-12'],
    ['B-118', 'B', 478, 166, 'hotel', 12, 2001, 'full', 'addressable', 'ok', '2026-01-21', 'pass', 0, 1, 0, false, 'high', '2024-06', '2026-01', '2025-12'],
    ['B-119', 'B', 560, 160, 'tower', 40, 2019, 'full', 'addressable', 'ok', '2026-07-07', 'pass', 0, 0, 0, false, 'high', '2025-05', '2026-06', '2026-03'],

    ['H-020', 'H', 702, 86, 'villa', 2, 2010, 'none', 'conventional', 'ok', '2024-04-10', 'pass', 0, 0, 0, false, 'some', '2024-02', '2026-01', '2025-01'],
    ['H-022', 'H', 792, 62, 'school', 3, 1999, 'partial', 'conventional', 'impaired', '2025-01-14', 'minor', 2, 1, 1, false, 'none', '2022-08', '2024-10', '2024-09'],
    ['H-024', 'H', 872, 96, 'villa', 2, 2014, 'none', 'conventional', 'ok', '2024-03-05', 'pass', 0, 1, 0, false, 'some', '2024-06', '2026-02', '2025-04'],
    ['H-026', 'H', 934, 58, 'tower', 18, 2009, 'full', 'addressable', 'ok', '2025-12-16', 'pass', 0, 1, 0, false, 'high', '2024-04', '2025-11', '2025-06'],
    ['H-028', 'H', 744, 160, 'villa', 2, 1992, 'none', 'none', 'unknown', '2022-09-26', 'minor', 1, 1, 1, false, 'some', '2019-05', '2021-06', '2022-03'],
    ['H-030', 'H', 900, 162, 'tower', 12, 2015, 'full', 'addressable', 'ok', '2026-08-11', 'pass', 0, 0, 0, false, 'high', '2025-03', '2026-07', '2026-02'],

    ['D-201', 'D', 140, 270, 'oldtown', 3, 1972, 'none', 'conventional', 'unknown', '2024-12-11', 'major', 2, 2, 1, false, 'some', '2017-10', '2022-03', '2023-08'],
    ['D-203', 'D', 196, 250, 'oldtown', 2, 1965, 'none', 'none', 'unknown', '2023-11-28', 'minor', 1, 3, 2, false, 'high', '2016-02', '2020-01', '2022-11'],
    ['D-205', 'D', 246, 272, 'hotel', 4, 1988, 'partial', 'conventional', 'impaired', '2025-08-04', 'major', 4, 2, 2, false, 'high', '2021-03', '2025-02', '2025-06'],
    ['D-207', 'D', 82, 326, 'oldtown', 3, 1978, 'none', 'conventional', 'unknown', '2023-03-15', 'major', 3, 2, 2, true, 'some', '2017-05', '2021-04', '2022-01'],
    ['D-209', 'D', 162, 332, 'workshop', 1, 1984, 'none', 'none', 'unknown', '2025-02-02', 'minor', 2, 1, 1, true, 'none', '2019-08', '2022-05', '2024-04'],
    ['D-211', 'D', 242, 328, 'oldtown', 2, 1981, 'none', 'conventional', 'ok', '2025-04-22', 'pass', 1, 1, 0, false, 'some', '2020-11', '2025-03', '2024-10'],

    ['C-301', 'C', 404, 272, 'mall', 4, 2005, 'full', 'addressable', 'ok', '2026-02-24', 'minor', 1, 2, 1, false, 'none', '2024-09', '2026-02', '2025-10'],
    ['C-303', 'C', 548, 254, 'tower', 20, 2004, 'full', 'addressable', 'impaired', '2025-11-12', 'major', 3, 3, 3, false, 'high', '2024-05', '2026-01', '2025-09'],
    ['C-305', 'C', 382, 350, 'hotel', 8, 1996, 'full', 'conventional', 'ok', '2026-01-25', 'pass', 0, 1, 0, false, 'high', '2022-12', '2025-12', '2025-04'],
    ['C-307', 'C', 548, 350, 'school', 2, 2013, 'full', 'addressable', 'ok', '2026-09-14', 'pass', 0, 0, 0, false, 'none', '2025-08', '2026-08', '2026-06'],
    ['C-309', 'C', 464, 372, 'oldtown', 5, 1991, 'none', 'conventional', 'ok', '2024-07-30', 'minor', 1, 2, 1, false, 'high', '2021-02', '2024-11', '2023-12'],

    ['E-401', 'E', 704, 270, 'mall', 3, 2012, 'full', 'addressable', 'ok', '2026-04-15', 'pass', 0, 1, 0, false, 'none', '2024-10', '2026-03', '2024-08'],
    ['E-403', 'E', 904, 262, 'hotel', 15, 2007, 'full', 'addressable', 'ok', '2026-01-28', 'minor', 1, 1, 0, false, 'high', '2024-05', '2026-01', '2025-08'],
    ['E-405', 'E', 682, 352, 'tower', 14, 2002, 'partial', 'conventional', 'ok', '2025-12-01', 'minor', 1, 2, 1, false, 'high', '2024-08', '2025-06', '2025-01'],
    ['E-407', 'E', 784, 366, 'warehouse', 1, 1999, 'none', 'conventional', 'ok', '2025-03-20', 'pass', 1, 1, 0, true, 'none', '2024-03', '2025-10', '2025-06'],
    ['E-409', 'E', 922, 352, 'mall', 2, 1995, 'partial', 'conventional', 'impaired', '2025-02-17', 'major', 2, 1, 2, false, 'none', '2020-06', '2024-12', '2024-02'],

    ['G-501', 'G', 502, 462, 'warehouse', 1, 2008, 'full', 'addressable', 'ok', '2025-06-09', 'pass', 0, 1, 0, true, 'none', '2023-04', '2026-05', '2025-03'],
    ['G-503', 'G', 600, 456, 'warehouse', 1, 1996, 'none', 'conventional', 'ok', '2025-01-19', 'minor', 2, 2, 0, true, 'none', '2021-05', '2024-09', '2023-07'],
    ['G-505', 'G', 668, 474, 'labour', 4, 2006, 'none', 'conventional', 'unknown', '2022-05-24', 'minor', 1, 0, 0, false, 'high', '2019-03', '2021-02', '2022-04'],
    ['G-507', 'G', 482, 552, 'warehouse', 1, 2015, 'full', 'addressable', 'ok', '2025-12-08', 'pass', 0, 0, 0, false, 'none', '2024-12', '2026-06', '2025-11'],
    ['G-509', 'G', 582, 560, 'labour', 3, 2001, 'none', 'none', 'unknown', '2021-09-13', 'minor', 2, 0, 0, false, 'high', '2018-11', '2020-09', '2021-08'],
    ['G-511', 'G', 662, 550, 'workshop', 1, 1993, 'none', 'none', 'ok', '2025-01-16', 'minor', 1, 1, 0, true, 'none', '2024-04', '2025-04', '2025-02'],

    ['F-601', 'F', 792, 470, 'workshop', 1, 1989, 'none', 'conventional', 'ok', '2024-12-03', 'major', 3, 2, 1, true, 'none', '2019-10', '2024-11', '2024-06'],
    ['F-603', 'F', 900, 458, 'warehouse', 2, 2004, 'partial', 'conventional', 'impaired', '2025-04-09', 'minor', 2, 1, 0, true, 'none', '2020-03', '2023-05', '2023-04'],
    ['F-605', 'F', 944, 548, 'labour', 5, 2012, 'partial', 'conventional', 'unknown', '2022-11-07', 'pass', 0, 1, 0, false, 'high', '2020-08', '2022-06', '2022-10'],
    ['F-607', 'F', 764, 556, 'workshop', 1, 2000, 'none', 'none', 'ok', '2025-03-25', 'minor', 1, 1, 1, true, 'none', '2024-01', '2026-02', '2025-05'],
    ['F-609', 'F', 862, 562, 'warehouse', 1, 2017, 'full', 'addressable', 'ok', '2026-06-30', 'pass', 0, 0, 0, false, 'none', '2025-04', '2026-06', '2026-04']
  ];
  const KEYS = ['id', 'sector', 'x', 'y', 'occ', 'storeys', 'built', 'spr', 'det', 'sys', 'lastInsp', 'outcome', 'defects', 'inc5', 'complaints', 'hazmat', 'night', 'register', 'systems', 'licence'];

  /* ------------------------------------------------------------ derived values: due dates, records, score */
  const P = MODEL.points;
  const overdueAt = (b, at) => dayNo(addMonths(b.lastInsp, INTERVAL[b.occ])) < dayNo(at);
  function contributions(b) {
    return {
      use: P.use[b.occ] + P.night[b.night],
      height: b.storeys >= 18 ? P.height.high : b.storeys >= 8 ? P.height.mid : 0,
      age: b.built < 1990 ? P.age.pre1990 : b.built < 2005 ? P.age.from1990 : b.built < 2015 ? P.age.from2005 : 0,
      protection: P.sprinklers[b.spr] + P.detection[b.det] + P.status[b.sys],
      inspection: (overdueAt(b, AS_AT) ? P.overdue : 0) + P.outcome[b.outcome] + Math.min(P.defectsMax, b.defects * P.defect),
      incidents: Math.min(P.incidentsMax, b.inc5 * P.incident),
      complaints: Math.min(P.complaintsMax, b.complaints * P.complaint),
      hazmat: b.hazmat ? P.hazmat : 0
    };
  }
  const total = d => MODEL.base + Object.values(d).reduce((a, v) => a + v, 0);
  function records(b) {
    const out = [
      { id: 'register', date: b.register }, { id: 'inspection', date: b.lastInsp.slice(0, 7) },
      { id: 'systems', date: b.systems }, { id: 'licence', date: b.licence }, { id: 'incidents', date: '2026-11' }
    ];
    return out.map(r => {
      const def = RECORDS.find(x => x.id === r.id), months = monthNo(AS_AT) - monthNo(r.date);
      return { ...r, months, stale: r.id === 'inspection' ? overdueAt(b, AS_AT) : months > def.maxMonths };
    });
  }
  const CONFIDENCE = { low: 2, medium: 1 };                 // out-of-date records for low and medium data confidence
  const confidenceOf = n => (n >= CONFIDENCE.low ? 'low' : n >= CONFIDENCE.medium ? 'medium' : 'high');
  const PRIORITY = { overdue: 15, soon: 8, soonDays: 31 };
  const BUILDINGS = ROWS.map(r => {
    const b = Object.fromEntries(KEYS.map((k, i) => [k, r[i]]));
    b.drivers = contributions(b); b.score = total(b.drivers);
    b.records = records(b); b.stale = b.records.filter(x => x.stale).length; b.confidence = confidenceOf(b.stale);
    b.due = addMonths(b.lastInsp, INTERVAL[b.occ]);
    b.dueDays = dayNo(b.due) - dayNo(WEEK);
    b.dueStatus = b.dueDays < 0 ? 'overdue' : b.dueDays <= PRIORITY.soonDays ? 'soon' : 'later';
    b.priority = b.score + (b.dueStatus === 'overdue' ? PRIORITY.overdue : b.dueStatus === 'soon' ? PRIORITY.soon : 0);
    return b;
  });

  /* ------------------------------------------------------------ four building profiles: inspection history and flagged records */
  const insp = (date, type, outcome, note) => ({ date, type, outcome, note });
  const PROFILES = {
    'B-114': {
      history: [
        insp('2023-05-10', 'routine', 'pass', T('No defects recorded.', 'لم تُسجَّل مخالفات.')),
        insp('2024-06-03', 'routine', 'minor', T('Stair door wedged open on level 14.', 'باب الدرج مثبَّت مفتوحاً في الطابق 14.')),
        insp('2025-06-18', 'routine', 'major', T('Fire pump fault; sprinkler system impaired. Notice issued.', 'عطل في مضخة الحريق، ونظام المرشات معطّل جزئياً. صدر إنذار.'))
      ],
      checks: [
        { id: 'q1', record: 'systems', field: T('Fire protection status', 'حالة أنظمة الحماية'),
          recorded: T('Impaired: fire pump fault found in June 2025', 'معطّل جزئياً: عطل في مضخة الحريق رُصد في يونيو 2025'),
          why: T('The maintenance certificate is 20 months old and the notice has no recorded close-out.', 'عمر شهادة الصيانة 20 شهراً، ولا يوجد ما يثبت إغلاق الإنذار.'),
          corrected: T('Restored: pump repair certificate dated September 2026 provided by the owner', 'أُعيد تشغيله: قدّم المالك شهادة إصلاح المضخة بتاريخ سبتمبر 2026'),
          change: { sys: 'ok' }, dated: '2026-09' },
        { id: 'q2', record: 'register', field: T('Use of floors 1 to 3', 'استخدام الطوابق من 1 إلى 3'),
          recorded: T('Residential, per the 2023 register entry', 'سكني، وفق قيد السجل لعام 2023'),
          why: T('A licence issued in October 2025 lists a nursery on floor 1, which the register does not show.', 'تشير رخصة صادرة في أكتوبر 2025 إلى حضانة أطفال في الطابق الأول، ولا يظهر ذلك في السجل.'),
          corrected: T('Residential with a nursery on floor 1 (licence October 2025); one new defect on the nursery exit', 'سكني مع حضانة في الطابق الأول (رخصة أكتوبر 2025)، ومخالفة جديدة في مخرج الحضانة'),
          change: { defects: 3 }, dated: '2026-12' }
      ]
    },
    'D-207': {
      history: [
        insp('2019-02-21', 'routine', 'minor', T('Extension leads in the rear store.', 'وصلات كهربائية ممتدة في المخزن الخلفي.')),
        insp('2021-03-09', 'complaint', 'major', T('Stock blocking the rear exit. Notice issued.', 'بضائع تسد المخرج الخلفي. صدر إنذار.')),
        insp('2023-03-15', 'routine', 'major', T('No detection maintenance record; overloaded sockets. Notice issued.', 'لا يوجد سجل لصيانة الكواشف، ومقابس محمّلة فوق طاقتها. صدر إنذار.'))
      ],
      checks: [
        { id: 'q1', record: 'licence', field: T('Occupancy at night', 'الإشغال ليلاً'),
          recorded: T('Shops with stockrooms above; some people on site at night', 'محلات مع مخازن في الأعلى، وعدد محدود من الأشخاص ليلاً'),
          why: T('The 2022 licence is out of date, and a complaint in 2026 mentions rooms let above the shops.', 'رخصة 2022 منتهية الحداثة، وتشير شكوى في 2026 إلى غرف مؤجرة فوق المحلات.'),
          corrected: T('Rooms let as sleeping accommodation above the shops (licence renewed November 2026)', 'غرف مؤجرة للسكن فوق المحلات (رخصة مجددة في نوفمبر 2026)'),
          change: { night: 'high' }, dated: '2026-11' },
        { id: 'q2', record: 'systems', field: T('Detection system', 'نظام الكشف عن الحريق'),
          recorded: T('Conventional detection, last certificate April 2021', 'نظام كشف تقليدي، وآخر شهادة في أبريل 2021'),
          why: T('No certificate for more than five years; the 2023 inspection found no maintenance record.', 'لا توجد شهادة منذ أكثر من خمس سنوات، ولم يجد تفتيش 2023 أي سجل صيانة.'),
          corrected: T('No working detection: panel disconnected (owner statement, November 2026)', 'لا يوجد نظام كشف عامل: اللوحة مفصولة (إفادة المالك، نوفمبر 2026)'),
          change: { det: 'none' }, dated: '2026-11' }
      ]
    },
    'G-505': {
      history: [
        insp('2018-04-11', 'licensing', 'pass', T('Licensed for 180 residents.', 'مرخّص لـ 180 ساكناً.')),
        insp('2020-05-19', 'routine', 'minor', T('Cooking in bedrooms; extinguishers out of date.', 'طهي داخل غرف النوم، وطفايات منتهية الصلاحية.')),
        insp('2022-05-24', 'routine', 'minor', T('Overcrowded rooms reported; extension leads in corridors.', 'الإبلاغ عن غرف مكتظة، ووصلات كهربائية في الممرات.'))
      ],
      checks: [
        { id: 'q1', record: 'incidents', field: T('Incidents in the last 5 years', 'الحوادث خلال آخر 5 سنوات'),
          recorded: T('None in the service’s incident records', 'لا شيء في سجلات حوادث الجهة'),
          why: T('The site operator reports two small fires handled on site and notified to the free zone authority, not to the service.', 'يفيد مشغّل الموقع بوقوع حريقين صغيرين عولجا في الموقع وأُبلغت بهما سلطة المنطقة الحرة لا الجهة.'),
          corrected: T('Two kitchen fires in 2024 and 2025, notified to the free zone authority', 'حريقا مطبخ في 2024 و2025، أُبلغت بهما سلطة المنطقة الحرة'),
          change: { inc5: 2 }, dated: '2026-12' },
        { id: 'q2', record: 'systems', field: T('Fire protection status', 'حالة أنظمة الحماية'),
          recorded: T('Unknown: no maintenance certificate since February 2021', 'غير معروفة: لا توجد شهادة صيانة منذ فبراير 2021'),
          why: T('The certificate is almost six years old.', 'عمر الشهادة يقارب ست سنوات.'),
          corrected: T('Detection maintained: certificate dated July 2026 provided by the operator', 'نظام الكشف تمت صيانته: قدّم المشغّل شهادة بتاريخ يوليو 2026'),
          change: { sys: 'ok' }, dated: '2026-07' }
      ]
    },
    'E-401': {
      history: [
        insp('2022-04-06', 'routine', 'pass', T('No defects recorded.', 'لم تُسجَّل مخالفات.')),
        insp('2024-04-22', 'routine', 'minor', T('Fire door closer missing at the service yard.', 'غياب ذراع الإغلاق الذاتي لباب الحريق في ساحة الخدمة.')),
        insp('2026-04-15', 'routine', 'pass', T('No defects recorded.', 'لم تُسجَّل مخالفات.'))
      ],
      checks: [
        { id: 'q1', record: 'licence', field: T('Food court', 'منطقة المطاعم'),
          recorded: T('Retail only, per the August 2024 licence', 'تجزئة فقط، وفق رخصة أغسطس 2024'),
          why: T('A complaint in October 2026 reports sprinkler heads boxed in by new shopfitting in a food court not on the licence.', 'تشير شكوى في أكتوبر 2026 إلى مرشات مغطاة بأعمال تجهيز جديدة في منطقة مطاعم غير واردة في الرخصة.'),
          corrected: T('Food court with 14 kitchens added in 2026; complaint upheld', 'أُضيفت منطقة مطاعم تضم 14 مطبخاً في 2026، والشكوى في محلها'),
          change: { complaints: 1 }, dated: '2026-10' },
        { id: 'q2', record: 'register', field: T('Storeys and floor area', 'عدد الطوابق والمساحة'),
          recorded: T('3 storeys, per the October 2024 register entry', '3 طوابق، وفق قيد السجل في أكتوبر 2024'),
          why: T('Planning data shows a mezzanine approved in 2025.', 'تُظهر بيانات التخطيط طابقاً متوسطاً (ميزانين) معتمداً في 2025.'),
          corrected: T('3 storeys plus a mezzanine (approved 2025)', '3 طوابق مع طابق متوسط (معتمد في 2025)'),
          change: {}, dated: '2026-12' }
      ]
    }
  };
  /* the effect of each correction on the score: the driver it changes and by how much */
  for (const [id, p] of Object.entries(PROFILES)) {
    const b = BUILDINGS.find(x => x.id === id);
    for (const q of p.checks) {
      const after = contributions({ ...b, ...q.change });
      const changed = Object.keys(after).filter(k => after[k] !== b.drivers[k]);
      q.effect = changed.length ? { driver: changed[0], delta: after[changed[0]] - b.drivers[changed[0]] } : null;
    }
  }

  /* ------------------------------------------------------------ incident history: December 2023 to November 2026 */
  const CAUSES = [
    { id: 'cooking', name: T('Cooking', 'الطهي'), base: 9, season: [1.05, 1, 1, 1.1, 1, 0.95, 0.9, 0.9, 0.95, 1, 1.05, 1.1], trend: [1, 1.03, 1.06],
      sectors: { A: 12, B: 30, C: 14, D: 10, E: 6, F: 4, G: 6, H: 18 }, hours: [8, 18, 30, 44] },
    { id: 'electrical', name: T('Electrical', 'الكهرباء'), base: 6, season: [0.7, 0.7, 0.8, 1, 1.3, 1.7, 2, 2, 1.6, 1.1, 0.8, 0.7], trend: [1, 1.08, 1.18],
      sectors: { A: 12, B: 22, C: 13, D: 12, E: 12, F: 9, G: 7, H: 13 }, hours: [18, 16, 34, 32] },
    { id: 'smoking', name: T('Smoking materials', 'مخلفات التدخين'), base: 3.5, season: [1.1, 1.1, 1, 1, 0.9, 0.9, 0.9, 0.9, 1, 1, 1.1, 1.1], trend: [1, 1, 0.97],
      sectors: { A: 6, B: 10, C: 10, D: 14, E: 8, F: 20, G: 24, H: 8 }, hours: [38, 12, 14, 36] },
    { id: 'deliberate', name: T('Deliberate', 'الإشعال المتعمَّد'), base: 2.5, season: [1, 1, 1, 1, 1, 0.9, 0.9, 0.9, 1, 1.1, 1.2, 1.2], trend: [1, 1.3, 1.65],
      sectors: { A: 4, B: 4, C: 12, D: 52, E: 6, F: 7, G: 11, H: 4 }, hours: [56, 6, 10, 28] },
    { id: 'hotworks', name: T('Hot works', 'الأعمال الساخنة'), base: 2, season: [1, 1, 1.1, 1.1, 1, 0.9, 0.8, 0.8, 1, 1.1, 1.1, 1], trend: [1, 0.92, 0.85],
      sectors: { A: 2, B: 10, C: 10, D: 4, E: 10, F: 40, G: 22, H: 2 }, hours: [2, 48, 46, 4] },
    { id: 'vehicle', name: T('Vehicle', 'المركبات'), base: 4, season: [0.9, 0.9, 1, 1, 1.1, 1.2, 1.3, 1.3, 1.1, 1, 0.9, 0.9], trend: [1, 1, 1],
      sectors: { A: 8, B: 8, C: 14, D: 8, E: 17, F: 20, G: 19, H: 6 }, hours: [22, 24, 28, 26] },
    { id: 'other', name: T('Other or unknown', 'أسباب أخرى أو غير معروفة'), base: 3, season: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], trend: [1, 1, 1],
      sectors: { A: 12, B: 14, C: 14, D: 12, E: 12, F: 12, G: 12, H: 12 }, hours: [20, 25, 30, 25] }
  ];
  const SETTINGS = [...OCCUPANCIES.map(o => ({ id: o.id, name: o.name })), { id: 'outdoor', name: T('Outdoor, vehicles and waste', 'أماكن مكشوفة ومركبات ونفايات') }];
  /* where fires occur within each sector, and how each cause tilts that mix */
  const SECTOR_MIX = {
    A: { villa: 70, school: 8, outdoor: 22 }, B: { tower: 78, hotel: 10, outdoor: 12 },
    C: { mall: 20, tower: 25, hotel: 10, school: 5, oldtown: 20, outdoor: 20 }, D: { oldtown: 65, hotel: 5, workshop: 10, outdoor: 20 },
    E: { mall: 30, hotel: 15, tower: 20, warehouse: 10, outdoor: 25 }, F: { workshop: 35, warehouse: 25, labour: 15, outdoor: 25 },
    G: { warehouse: 35, labour: 25, workshop: 10, outdoor: 30 }, H: { villa: 55, tower: 20, school: 5, outdoor: 20 }
  };
  const TILT = {
    cooking: { outdoor: 0, warehouse: 0.1, workshop: 0.3, school: 0.3, hotel: 0.8, tower: 1.3, labour: 1.5 },
    electrical: { outdoor: 0.1 },
    smoking: { labour: 3, outdoor: 1.5 },
    deliberate: { outdoor: 2.5, oldtown: 1.5, tower: 0.4, villa: 0.4, mall: 0.4, hotel: 0.4, school: 0.4, warehouse: 0.4, workshop: 0.4, labour: 0.4 },
    hotworks: { workshop: 3, warehouse: 2, tower: 0.5, mall: 0.5, outdoor: 0.3, villa: 0.2, school: 0.2, hotel: 0.2, oldtown: 0.2, labour: 0.2 },
    vehicle: { outdoor: 100, tower: 0, villa: 0, oldtown: 0, mall: 0, warehouse: 0, workshop: 0, labour: 0, school: 0, hotel: 0 },
    other: {}
  };
  /* cooking in residential towers and labour accommodation is concentrated in the evening */
  const HOURS_OVERRIDE = { 'cooking|tower': [4, 10, 18, 68], 'cooking|labour': [6, 12, 20, 62] };
  const HOURS = [
    { id: 'night', name: T('00:00 to 06:00', 'من 00:00 إلى 06:00') }, { id: 'morning', name: T('06:00 to 12:00', 'من 06:00 إلى 12:00') },
    { id: 'afternoon', name: T('12:00 to 18:00', 'من 12:00 إلى 18:00') }, { id: 'evening', name: T('18:00 to 24:00', 'من 18:00 إلى 24:00') }
  ];
  const MONTH_NAMES = [T('Jan', 'يناير'), T('Feb', 'فبراير'), T('Mar', 'مارس'), T('Apr', 'أبريل'), T('May', 'مايو'), T('Jun', 'يونيو'),
    T('Jul', 'يوليو'), T('Aug', 'أغسطس'), T('Sep', 'سبتمبر'), T('Oct', 'أكتوبر'), T('Nov', 'نوفمبر'), T('Dec', 'ديسمبر')];
  const PERIODS = [
    { id: 'p1', short: '2023/24', name: T('December 2023 to November 2024', 'ديسمبر 2023 إلى نوفمبر 2024') },
    { id: 'p2', short: '2024/25', name: T('December 2024 to November 2025', 'ديسمبر 2024 إلى نوفمبر 2025') },
    { id: 'p3', short: '2025/26', name: T('December 2025 to November 2026', 'ديسمبر 2025 إلى نوفمبر 2026') }
  ];
  const MONTHS = Array.from({ length: 36 }, (_, i) => { const t = 2023 * 12 + 11 + i; return { y: Math.floor(t / 12), mo: t % 12, p: PERIODS[Math.floor(i / 12)].id }; });

  /* a seeded generator (mulberry32), so the synthetic records are the same on every load */
  function generator(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const R = generator(2027);
  const pick = w => { const e = Object.entries(w).filter(([, v]) => v > 0), s = e.reduce((a, [, v]) => a + v, 0); let x = R() * s; for (const [k, v] of e) { x -= v; if (x < 0) return k; } return e[e.length - 1][0]; };
  const INCIDENTS = [];
  MONTHS.forEach((mm, m) => {
    for (const c of CAUSES) {
      const n = Math.round(c.base * c.season[mm.mo] * c.trend[Math.floor(m / 12)] * (0.8 + 0.4 * R()));
      for (let i = 0; i < n; i++) {
        const s = pick(c.sectors), mix = SECTOR_MIX[s], tilt = TILT[c.id];
        let o = pick(Object.fromEntries(Object.entries(mix).map(([k, v]) => [k, v * (tilt[k] == null ? 1 : tilt[k])])));
        if (!o) o = 'outdoor';
        const hw = HOURS_OVERRIDE[`${c.id}|${o}`] || c.hours;
        const h = HOURS[+pick({ 0: hw[0], 1: hw[1], 2: hw[2], 3: hw[3] })].id;
        INCIDENTS.push({ m, c: c.id, s, o, h });
      }
    }
  });

  /* the patterns flagged for the planner, with the figures computed from the records above */
  const count = f => INCIDENTS.filter(f).length;
  const one = v => (Math.round(v * 10) / 10).toFixed(1);
  const SUMMER = [5, 6, 7];
  const elecSummer = count(r => r.c === 'electrical' && SUMMER.includes(MONTHS[r.m].mo)) / 9;
  const elecOther = count(r => r.c === 'electrical' && !SUMMER.includes(MONTHS[r.m].mo)) / 27;
  const ckTower = count(r => r.c === 'cooking' && r.o === 'tower'), ckTowerEve = count(r => r.c === 'cooking' && r.o === 'tower' && r.h === 'evening');
  const ckOther = count(r => r.c === 'cooking' && r.o !== 'tower'), ckOtherEve = count(r => r.c === 'cooking' && r.o !== 'tower' && r.h === 'evening');
  const dl = count(r => r.c === 'deliberate'), dlD = count(r => r.c === 'deliberate' && r.s === 'D');
  const dlByP = PERIODS.map(p => count(r => r.c === 'deliberate' && r.s === 'D' && MONTHS[r.m].p === p.id));
  const pc = (a, b) => Math.round(a / b * 100);
  const PATTERNS = [
    { id: 'summer', focus: { mode: 'month', row: 'electrical', cols: ['5', '6', '7'] },
      title: T('Summer peak in electrical fires', 'ذروة صيفية في الحرائق الكهربائية'),
      text: T(`Electrical fires average ${one(elecSummer)} a month in June to August, against ${one(elecOther)} in the other months, in each of the three years.`,
        `بلغ متوسط الحرائق الكهربائية ${one(elecSummer)} حريق شهرياً من يونيو إلى أغسطس، مقابل ${one(elecOther)} في بقية الأشهر، وتكرر ذلك في السنوات الثلاث.`),
      values: { summer: +one(elecSummer), other: +one(elecOther) } },
    { id: 'kitchens', focus: { mode: 'sector', row: 'cooking', cols: ['B'] },
      title: T('Cooking fires in residential towers in the evening', 'حرائق الطهي في الأبراج السكنية مساءً'),
      text: T(`${pc(ckTowerEve, ckTower)}% of cooking fires in residential towers (${ckTowerEve} of ${ckTower}) started between 18:00 and 24:00, against ${pc(ckOtherEve, ckOther)}% in other settings. Most towers are in Sector B.`,
        `بدأ ${pc(ckTowerEve, ckTower)}% من حرائق الطهي في الأبراج السكنية (${ckTowerEve} من ${ckTower}) بين 18:00 و24:00، مقابل ${pc(ckOtherEve, ckOther)}% في الأماكن الأخرى. وتقع معظم الأبراج في القطاع B.`),
      values: { tower: pc(ckTowerEve, ckTower), other: pc(ckOtherEve, ckOther) } },
    { id: 'cluster', focus: { mode: 'sector', row: 'deliberate', cols: ['D'] },
      title: T('Deliberate fires clustered in Sector D', 'تركّز الحرائق المتعمَّدة في القطاع D'),
      text: T(`${dlD} of ${dl} deliberate fires (${pc(dlD, dl)}%) were in Sector D, the old town, rising from ${dlByP[0]} in 2023/24 to ${dlByP[2]} in 2025/26. Most involved waste, vehicles or vacant premises at night.`,
        `وقع ${dlD} من أصل ${dl} حريقاً متعمَّداً (${pc(dlD, dl)}%) في القطاع D، أي المنطقة القديمة، وارتفع عددها من ${dlByP[0]} في 2023/24 إلى ${dlByP[2]} في 2025/26. وكان معظمها ليلاً في النفايات أو المركبات أو المباني الشاغرة.`),
      values: { share: pc(dlD, dl), first: dlByP[0], last: dlByP[2] } }
  ];

  return {
    schema: 'fain.case/1', id: 'rp-2027', ref: 'RP-2027', synthetic: true, domains: ['prevention-risk'],
    title: T('Risk-based inspection programme 2027', 'برنامج التفتيش القائم على المخاطر لعام 2027'),
    summary: T('The 2027 fire safety inspection programme for 44 premises in the synthetic district: residential towers, villa compounds, old town buildings, shopping centres, warehouses, workshops, labour accommodation, schools and hotels, with three years of incident records. Records are dated as at 1 December 2026. All details are invented for illustration.',
      'برنامج التفتيش على السلامة من الحريق لعام 2027 لـ 44 منشأة في المنطقة الافتراضية: أبراج سكنية ومجمّعات فلل ومبانٍ في المنطقة القديمة ومراكز تسوق ومستودعات وورش ومساكن عمال ومدارس وفنادق، مع سجلات الحوادث لثلاث سنوات. والسجلات محدّثة حتى 1 ديسمبر 2026. جميع التفاصيل مُعدّة لأغراض التوضيح.'),
    asAt: AS_AT,

    occupancies: OCCUPANCIES,
    values: {
      spr: { full: T('Full coverage', 'تغطية كاملة'), partial: T('Partial', 'تغطية جزئية'), none: T('None', 'لا يوجد') },
      det: { addressable: T('Addressable', 'نظام معنون'), conventional: T('Conventional', 'نظام تقليدي'), none: T('None', 'لا يوجد') },
      sys: { ok: T('Working', 'يعمل'), impaired: T('Impaired', 'معطّل جزئياً'), unknown: T('Unknown', 'غير معروفة') },
      outcome: { pass: T('Compliant', 'مطابق'), minor: T('Minor defects', 'مخالفات بسيطة'), major: T('Major defects', 'مخالفات جسيمة') },
      night: { high: T('Many people asleep', 'عدد كبير من النائمين'), some: T('Some people asleep', 'عدد محدود من النائمين'), none: T('Unoccupied at night', 'غير مشغول ليلاً') },
      inspType: { routine: T('Routine', 'دوري'), followup: T('Follow-up', 'متابعة'), complaint: T('Complaint', 'بناءً على شكوى'), licensing: T('Licensing', 'ترخيص') },
      confidence: { high: T('High', 'عالية'), medium: T('Medium', 'متوسطة'), low: T('Low', 'منخفضة') },
      dueStatus: { overdue: T('Overdue', 'متأخر عن موعده'), soon: T('Due within 31 days', 'مستحق خلال 31 يوماً'), later: T('Not yet due', 'غير مستحق بعد') }
    },
    model: MODEL,
    recordTypes: RECORDS, confidenceRule: CONFIDENCE,
    buildings: BUILDINGS,
    profileIds: ['B-114', 'D-207', 'G-505', 'E-401'],
    profiles: PROFILES,

    inspections: {
      week: { id: 'W02', start: WEEK, name: T('Week 2, 11 to 15 January 2027', 'الأسبوع 2، من 11 إلى 15 يناير 2027') },
      capacities: [6, 8, 10, 12], capacity: 8, priority: PRIORITY,
      rule: T('Ordered by score, plus 15 points if the statutory inspection is overdue at the start of the week and 8 if it falls due within 31 days; ties by due date.',
        'الترتيب بحسب الدرجة، مع إضافة 15 نقطة إذا كان التفتيش الإلزامي متأخراً عن موعده في بداية الأسبوع و8 نقاط إذا كان مستحقاً خلال 31 يوماً، وعند التساوي بحسب تاريخ الاستحقاق.'),
      addReasons: [
        { id: 'complaint', name: T('New complaint received', 'ورود شكوى جديدة') },
        { id: 'change', name: T('Change of use reported', 'الإبلاغ عن تغيير في الاستخدام') },
        { id: 'equity', name: T('Sector not visited recently; records likely incomplete', 'قطاع لم يُزر مؤخراً، وسجلاته غير مكتملة على الأرجح') },
        { id: 'notice', name: T('Follow-up of an enforcement notice', 'متابعة إنذار سابق') }
      ],
      removeReasons: [
        { id: 'partner', name: T('Inspected recently by a partner authority', 'فتّشته جهة شريكة مؤخراً') },
        { id: 'closed', name: T('Premises closed or under refurbishment', 'المنشأة مغلقة أو قيد التجديد') },
        { id: 'later', name: T('Access agreed for a later week', 'جرى الاتفاق على الدخول في أسبوع لاحق') },
        { id: 'corrected', name: T('Score driven by a record now corrected', 'الدرجة ناتجة عن سجل جرى تصحيحه') }
      ]
    },

    history: {
      months: MONTHS, monthNames: MONTH_NAMES, periods: PERIODS,
      causes: CAUSES.map(c => ({ id: c.id, name: c.name })), settings: SETTINGS, hours: HOURS,
      incidents: INCIDENTS, patterns: PATTERNS,
      themes: [
        { id: 'electrical', cause: 'electrical', name: T('Summer electrical safety: air conditioning, extension leads and chargers', 'السلامة الكهربائية صيفاً: أجهزة التكييف والوصلات الكهربائية والشواحن') },
        { id: 'kitchen', cause: 'cooking', name: T('Kitchen fire safety in residential towers', 'السلامة من حرائق المطابخ في الأبراج السكنية') },
        { id: 'deliberate', cause: 'deliberate', name: T('Deliberate fire reduction with the police: waste, vacant premises and lighting', 'الحد من الحرائق المتعمَّدة بالتعاون مع الشرطة: النفايات والمباني الشاغرة والإنارة') },
        { id: 'smoking', cause: 'smoking', name: T('Smoking materials in labour accommodation', 'مخلفات التدخين في مساكن العمال') },
        { id: 'hotworks', cause: 'hotworks', name: T('Hot works permits in workshops and warehouses', 'تصاريح الأعمال الساخنة في الورش والمستودعات') }
      ],
      maxThemes: 3
    }
  };
});
