'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SYNTHETIC CASE SR-0310, SERIES OF SMALL DELIBERATE FIRES
   Used by domain 03, Arson & Criminal Intelligence (content/arson-intelligence.js and
   demos/arson-intelligence.js). Twelve small fires over ten weeks in Sector D (old town) and
   Sector C (mixed use) of the synthetic district (cases/district.js).

   Entirely synthetic: no real place, person, vehicle, phone, address or record. People and
   things are pseudonymous (Person P-01, Vehicle V-3, Phone T-11, Address AD-1). Times are
   local, 24-hour. Coordinates are in the district box (1000 x 620, 1 unit = 12 m).

   What lives here: the incidents and their recorded features, the linkage rules, the
   relationship network with the provenance of every link, the candidate focus areas and time
   windows, and the intelligence reports with their suggested matches. Some incidents belong
   together and some do not (decoys), so the analyst's judgement matters. Nothing here is a
   decision: the analyst and the investigator decide in the demonstrations.
   ===================================================================== */
(function (root, factory) {
  const K = factory();
  if (typeof module === 'object' && module.exports) module.exports = K;
  else { root.FAIN_CASES = root.FAIN_CASES || {}; root.FAIN_CASES[K.id] = K; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = (en, ar) => ({ en, ar });
  /* one incident: id, date, time, weekday (0 = Monday), week of the series, sector, x, y, then
     premises, first material ignited, ignition method and access as recorded by the investigator,
     accelerant indication (laboratory), status and notes */
  const I = (id, date, time, day, week, sector, x, y, premises, material, method, access, accelerant, status, notes) =>
    ({ id, date, time, day, week, sector, x, y, premises, material, method, access, accelerant, status, notes });

  return {
    schema: 'fain.case/1', id: 'sr-0310', ref: 'SR-0310', synthetic: true, domains: ['arson-intelligence'],
    title: T('Series of small deliberate fires, Sectors C and D', 'سلسلة حرائق صغيرة متعمَّدة، القطاعان C وD'),
    summary: T('Twelve small fires over ten weeks in the old town (Sector D) and the mixed-use area (Sector C) of the synthetic district: refuse bins, an abandoned vehicle, a derelict building, a construction site hoarding and a market stall. Eight classified incendiary by the investigators, the rest undetermined or under investigation. No injuries. All details are invented for illustration.',
      'اثنا عشر حريقاً صغيراً خلال عشرة أسابيع في المنطقة القديمة (القطاع D) والمنطقة متعددة الاستخدامات (القطاع C) من المنطقة الافتراضية: حاويات نفايات، ومركبة مهجورة، ومبنى مهجور، وسياج موقع إنشاء، وبسطة في السوق. صنّف المحققون ثمانية منها حرائق متعمَّدة، والبقية غير محددة السبب أو قيد التحقيق. لا إصابات. جميع التفاصيل مُعدّة لأغراض التوضيح.'),
    period: { from: '2026-09-07', to: '2026-11-15', weeks: 10 },
    weekdays: [T('Mon', 'الإثنين'), T('Tue', 'الثلاثاء'), T('Wed', 'الأربعاء'), T('Thu', 'الخميس'), T('Fri', 'الجمعة'), T('Sat', 'السبت'), T('Sun', 'الأحد')],

    /* ------------------------------------------------------------ recorded categories */
    premises: {
      bins: T('Commercial refuse bins', 'حاويات نفايات تجارية'),
      vehicle: T('Abandoned vehicle', 'مركبة مهجورة'),
      binstore: T('Residential bin store', 'غرفة نفايات سكنية'),
      litter: T('Street litter bin', 'سلة مهملات في الشارع'),
      doorway: T('Empty shop doorway', 'مدخل محل خالٍ'),
      derelict: T('Derelict building', 'مبنى مهجور'),
      recycling: T('Paper recycling bank', 'حاوية لإعادة تدوير الورق'),
      hoarding: T('Construction site hoarding', 'سياج موقع إنشاء'),
      stall: T('Market stall', 'بسطة في السوق')
    },
    materials: {
      refuse: T('Refuse sacks and cardboard', 'أكياس نفايات وكرتون'),
      paper: T('Waste paper', 'ورق مستعمل'),
      vehicle: T('Vehicle seats and interior', 'مقاعد المركبة ومقصورتها'),
      plastic: T('Litter bin contents', 'محتويات سلة المهملات'),
      furniture: T('Discarded furniture and timber', 'أثاث وأخشاب مهملة'),
      timber: T('Timber hoarding and offcuts', 'ألواح السياج وبقايا الخشب'),
      textile: T('Awning and textile stock', 'مظلة وبضائع قماشية')
    },
    methods: {
      newspaper: T('Newspaper under the fuel, naked flame', 'ورق صحف تحت المواد، ولهب مكشوف'),
      poured: T('Liquid poured and ignited', 'سائل مسكوب ثم أُشعل'),
      unknown: T('Not established', 'لم تُحدَّد')
    },
    access: {
      open: T('Open street or lane', 'شارع أو ممر مفتوح'),
      unsecured: T('Unlocked bin store', 'غرفة نفايات غير مقفلة'),
      forced: T('Forced entry', 'دخول بالكسر'),
      gap: T('Gap in the hoarding', 'فتحة في السياج')
    },
    accelerant: {
      none: T('None detected (laboratory)', 'لم يُكشف عن مادة (المختبر)'),
      petrol: T('Petrol detected (laboratory)', 'كُشف عن بنزين (المختبر)'),
      pending: T('Sample at the laboratory', 'العينة لدى المختبر'),
      notsampled: T('Not sampled', 'لم تؤخذ عينة')
    },
    statuses: {
      incendiary: T('Incendiary, classified by the investigator', 'متعمَّد، بتصنيف المحقق'),
      undetermined: T('Undetermined', 'غير محدد السبب'),
      open: T('Under investigation', 'قيد التحقيق')
    },
    bands: { night: T('Night', 'ليلاً'), day: T('Daytime', 'نهاراً'), evening: T('Evening', 'مساءً') },

    /* ------------------------------------------------------------ the incidents */
    incidents: [
      I('FI-1902', '2026-09-10', '21:40', 3, 1, 'D', 152, 276, 'bins', 'refuse', 'newspaper', 'open', 'none', 'incendiary',
        T('Three commercial bins behind shops on Market Street. Crumpled newspaper found beneath the remains. Called in by a passer-by.', 'ثلاث حاويات تجارية خلف محلات شارع السوق. عُثر على ورق صحف مجعّد تحت البقايا. أبلغ عنه أحد المارة.')),
      I('FI-1905', '2026-09-15', '02:40', 1, 2, 'C', 540, 372, 'vehicle', 'vehicle', 'poured', 'forced', 'petrol', 'incendiary',
        T('Abandoned saloon on waste ground off Central Avenue. Driver’s window broken; the crew reported a strong smell of fuel.', 'سيارة مهجورة في أرض فضاء قرب الشارع المركزي. نافذة السائق مكسورة، وأفاد الطاقم بوجود رائحة وقود قوية.')),
      I('FI-1907', '2026-09-25', '22:15', 4, 3, 'D', 196, 300, 'bins', 'refuse', 'newspaper', 'open', 'none', 'incendiary',
        T('Bins at the rear of a café. Newspaper under refuse sacks. Out on arrival of the first appliance.', 'حاويات خلف مقهى. ورق صحف تحت أكياس النفايات. كان الحريق قد خمد عند وصول أول آلية.')),
      I('FI-1911', '2026-10-03', '20:50', 5, 4, 'D', 110, 250, 'binstore', 'refuse', 'newspaper', 'unsecured', 'none', 'incendiary',
        T('Bin store of a residential block, door unlocked. Newspaper beneath cardboard. Smoke reached the stairwell.', 'غرفة نفايات في مبنى سكني، بابها غير مقفل. ورق صحف تحت الكرتون. وصل الدخان إلى بيت الدرج.')),
      I('FI-1913', '2026-10-04', '14:10', 6, 4, 'C', 342, 318, 'litter', 'plastic', 'unknown', 'open', 'notsampled', 'undetermined',
        T('Litter bin at a bus stop on West Road. Discarded smoking materials possible. No sample taken.', 'سلة مهملات عند موقف حافلات على الطريق الغربي. يحتمل أن تكون مخلفات تدخين. لم تؤخذ عينة.')),
      I('FI-1915', '2026-10-08', '23:05', 3, 5, 'D', 238, 262, 'doorway', 'refuse', 'newspaper', 'open', 'notsampled', 'incendiary',
        T('Refuse piled in the doorway of an empty shop, newspaper beneath. Small fire; no sample taken.', 'نفايات مكدّسة في مدخل محل خالٍ وتحتها ورق صحف. حريق صغير، ولم تؤخذ عينة.')),
      I('FI-1916', '2026-10-14', '23:30', 2, 6, 'D', 70, 330, 'derelict', 'furniture', 'poured', 'forced', 'petrol', 'incendiary',
        T('Derelict two-storey building. Rear boarding forced; two separate seats of fire on the ground floor.', 'مبنى مهجور من طابقين. خُلعت الألواح الخلفية، ووُجدت بؤرتا حريق منفصلتان في الطابق الأرضي.')),
      I('FI-1919', '2026-10-16', '21:30', 4, 6, 'D', 176, 318, 'recycling', 'paper', 'newspaper', 'open', 'none', 'incendiary',
        T('Paper recycling bank by the Market Street car park. Newspaper pushed into the aperture and lit.', 'حاوية لإعادة تدوير الورق قرب موقف سيارات شارع السوق. دُسّ ورق صحف في فتحتها ثم أُشعل.')),
      I('FI-1924', '2026-10-24', '22:40', 5, 7, 'D', 214, 284, 'bins', 'refuse', 'newspaper', 'open', 'none', 'incendiary',
        T('Bins behind a restaurant, newspaper beneath the sacks. A witness saw a moped leave the lane.', 'حاويات خلف مطعم وتحت الأكياس ورق صحف. رأى شاهد دراجة نارية صغيرة تغادر الممر.')),
      I('FI-1928', '2026-10-30', '21:55', 4, 8, 'C', 360, 286, 'hoarding', 'timber', 'newspaper', 'gap', 'none', 'open',
        T('Timber hoarding of a construction site. Offcuts and newspaper piled against it through a gap; 6 m of hoarding damaged.', 'سياج خشبي لموقع إنشاء. كُدّست بقايا خشب وورق صحف عليه عبر فتحة، وتضرر 6 م من السياج.')),
      I('FI-1931', '2026-11-05', '22:20', 3, 9, 'D', 130, 296, 'bins', 'refuse', 'newspaper', 'open', 'pending', 'open',
        T('Bins in an alley off Market Street, newspaper beneath the sacks. Debris sample at the laboratory.', 'حاويات في زقاق متفرع من شارع السوق وتحت الأكياس ورق صحف. عينة المخلفات لدى المختبر.')),
      I('FI-1934', '2026-11-13', '21:15', 4, 10, 'D', 262, 294, 'stall', 'textile', 'unknown', 'open', 'pending', 'open',
        T('Market stall awning and stock destroyed. Heavy damage limits the origin and cause work. Debris sample at the laboratory.', 'احترقت مظلة البسطة وبضائعها. يحدّ الضرر الكبير من العمل على تحديد المنشأ والسبب. عينة المخلفات لدى المختبر.'))
    ],

    /* ------------------------------------------------------------ use case 01: cross-case linkage
       Each pair of incidents is compared feature by feature: agree, differ, or unknown when either
       record is missing the value. Similarity = agreeing / known features. Each incident is compared
       with every earlier incident; the most recent one at or above `suggestAt` is suggested for the
       analyst's review. Pairs with `lowKnown` known features or fewer carry a comparability warning. */
    linkage: {
      nearKm: 1.5, suggestAt: 55, lowKnown: 5,
      features: [
        { id: 'tod', name: T('Time of day', 'وقت اليوم') },
        { id: 'day', name: T('Day of the week (within one day)', 'يوم الأسبوع (بفارق يوم واحد)') },
        { id: 'method', name: T('Ignition method', 'طريقة الإشعال') },
        { id: 'material', name: T('First material ignited', 'أول مادة اشتعلت') },
        { id: 'access', name: T('Point of access', 'طريقة الوصول') },
        { id: 'accelerant', name: T('Accelerant', 'المادة المسرِّعة') },
        { id: 'distance', name: T('Distance between sites (up to 1.5 km)', 'المسافة بين الموقعين (حتى 1.5 كم)') }
      ],
      decisions: [
        { id: 'linked', name: T('Linked: lead for investigation', 'مرتبطتان: خيط للتحقيق') },
        { id: 'not', name: T('Not linked', 'غير مرتبطتين') },
        { id: 'info', name: T('Needs more information', 'تحتاج إلى معلومات إضافية') }
      ]
    },

    /* ------------------------------------------------------------ use case 02: relationship network
       Pseudonymous entities and incident nodes in a 720 x 440 chart. Every link has a provenance
       type, a source record, a strength (0 to 1) and a status: `proposed` links wait for the analyst;
       `context` links are recorded facts (a subscriber check, a registered address, a caller) that are
       not associations to assess. A witness is never a subject (`subject: false`). */
    network: {
      w: 720, h: 440,
      nodes: [
        { id: 'FI-1919', type: 'incident', x: 110, y: 60 },
        { id: 'FI-1924', type: 'incident', x: 300, y: 60 },
        { id: 'FI-1931', type: 'incident', x: 470, y: 60 },
        { id: 'FI-1928', type: 'incident', x: 640, y: 60 },
        { id: 'P-01', type: 'person', x: 110, y: 190, label: T('Person P-01', 'الشخص P-01'),
          note: T('Named by a patrol officer as resembling a witness description from FI-1919.', 'ذكره أحد أفراد الدورية بوصفه مشابهاً لوصف أدلى به شاهد في الحادث FI-1919.') },
        { id: 'P-04', type: 'person', x: 225, y: 168, subject: false, label: T('Person P-04', 'الشخص P-04'),
          note: T('Made the emergency call for FI-1924 and gave a witness statement.', 'أجرى بلاغ الطوارئ عن الحادث FI-1924 وأدلى بإفادة شاهد.') },
        { id: 'V-3', type: 'vehicle', x: 385, y: 182, label: T('Vehicle V-3', 'المركبة V-3'),
          note: T('Moped returned by a registration check on a partial plate given by a witness at FI-1924.', 'دراجة نارية صغيرة أظهرها فحص التسجيل لرقم جزئي ذكره شاهد في الحادث FI-1924.') },
        { id: 'P-03', type: 'person', x: 640, y: 190, label: T('Person P-03', 'الشخص P-03'),
          note: T('Spoken to by a patrol near the West Road construction site; no further action at the time.', 'تحدثت إليه دورية قرب موقع الإنشاء على الطريق الغربي، دون أي إجراء آخر حينها.') },
        { id: 'AD-1', type: 'address', x: 250, y: 280, label: T('Address AD-1', 'العنوان AD-1'),
          note: T('Residential address in Sector D.', 'عنوان سكني في القطاع D.') },
        { id: 'P-02', type: 'person', x: 430, y: 292, label: T('Person P-02', 'الشخص P-02'),
          note: T('Registered keeper of V-3. Being the keeper does not show who was riding.', 'المالك المسجَّل للمركبة V-3. وكونه المالك لا يبيّن من كان يقودها.') },
        { id: 'P-05', type: 'person', x: 330, y: 345, label: T('Person P-05', 'الشخص P-05'),
          note: T('Second registered occupant of AD-1. No other record.', 'الساكن المسجَّل الثاني في العنوان AD-1. لا سجل آخر.') },
        { id: 'T-11', type: 'phone', x: 160, y: 385, label: T('Phone T-11', 'الهاتف T-11'),
          note: T('Phone registered to P-01, from a subscriber check obtained under legal authority.', 'هاتف مسجَّل باسم P-01، وفق فحص للمشترك جرى بسند قانوني.') },
        { id: 'T-14', type: 'phone', x: 590, y: 385, label: T('Phone T-14', 'الهاتف T-14'),
          note: T('Phone registered to P-03, from a subscriber check obtained under legal authority.', 'هاتف مسجَّل باسم P-03، وفق فحص للمشترك جرى بسند قانوني.') }
      ],
      links: [
        { id: 'L1', a: 'FI-1919', b: 'P-01', type: 'witness', status: 'proposed', strength: 0.3, record: 'ST-W07',
          text: T('Witness W-07 describes a person in a dark hooded top leaving the rear lane at about 21:35. A patrol officer later named P-01 as resembling the description.', 'يصف الشاهد W-07 شخصاً يرتدي قميصاً داكناً بقلنسوة يغادر الممر الخلفي نحو 21:35. وذكر أحد أفراد الدورية لاحقاً أن P-01 يشبه هذا الوصف.') },
        { id: 'L2', a: 'FI-1924', b: 'V-3', type: 'witness', status: 'proposed', strength: 0.6, record: 'ST-W11',
          text: T('Witness W-11 saw a moped leave the lane at about 22:44 and noted part of its registration.', 'رأى الشاهد W-11 دراجة نارية صغيرة تغادر الممر نحو 22:44، ودوّن جزءاً من رقم تسجيلها.') },
        { id: 'L3', a: 'FI-1931', b: 'V-3', type: 'patrol', status: 'proposed', strength: 0.25, record: 'PL-1105',
          text: T('Patrol log: a moped of similar colour parked in Market Street 30 minutes before the fire. Registration not recorded.', 'سجل الدورية: دراجة نارية صغيرة بلون مشابه متوقفة في شارع السوق قبل الحريق بثلاثين دقيقة. لم يُسجَّل رقمها.') },
        { id: 'L4', a: 'V-3', b: 'P-02', type: 'registry', status: 'proposed', strength: 0.7, record: 'RC-0388',
          text: T('Registration check on the partial plate: three possible matches, of which V-3 is the only moped registered in the district. Registered keeper P-02.', 'فحص التسجيل للرقم الجزئي: ثلاث نتائج محتملة، والمركبة V-3 هي الدراجة النارية الصغيرة الوحيدة المسجَّلة في المنطقة. المالك المسجَّل P-02.') },
        { id: 'L5', a: 'P-02', b: 'AD-1', type: 'registry', status: 'context', strength: 0.9, record: 'RC-0388',
          text: T('Keeper’s registered address.', 'العنوان المسجَّل للمالك.') },
        { id: 'L6', a: 'P-01', b: 'AD-1', type: 'patrol', status: 'proposed', strength: 0.5, record: 'PL-1021',
          text: T('Patrol log: P-01 seen entering AD-1 on two evenings in October.', 'سجل الدورية: شوهد P-01 يدخل العنوان AD-1 في أمسيتين خلال أكتوبر.') },
        { id: 'L7', a: 'AD-1', b: 'P-05', type: 'registry', status: 'context', strength: 0.9, record: 'RC-0391',
          text: T('Second registered occupant of the address.', 'الساكن المسجَّل الثاني في العنوان.') },
        { id: 'L8', a: 'P-01', b: 'T-11', type: 'calls', status: 'context', strength: 0.9, record: 'LA-0022',
          text: T('Subscriber check obtained under legal authority LA-0022.', 'فحص للمشترك جرى بموجب السند القانوني LA-0022.') },
        { id: 'L9', a: 'T-11', b: 'T-14', type: 'calls', status: 'proposed', strength: 0.55, record: 'LA-0022',
          text: T('Call records under legal authority LA-0022: nine calls in the series period, one at 22:51 on 24 October, eleven minutes after FI-1924 was reported.', 'سجلات الاتصالات بموجب السند القانوني LA-0022: تسعة اتصالات خلال فترة السلسلة، أحدها عند 22:51 في 24 أكتوبر، بعد إحدى عشرة دقيقة من الإبلاغ عن الحادث FI-1924.') },
        { id: 'L10', a: 'T-14', b: 'P-03', type: 'calls', status: 'context', strength: 0.9, record: 'LA-0022',
          text: T('Subscriber check obtained under legal authority LA-0022.', 'فحص للمشترك جرى بموجب السند القانوني LA-0022.') },
        { id: 'L11', a: 'FI-1928', b: 'P-03', type: 'patrol', status: 'proposed', strength: 0.4, record: 'PL-1030',
          text: T('Patrol log: P-03 spoken to 300 m from the site at 21:15, forty minutes before the fire.', 'سجل الدورية: تحدثت دورية إلى P-03 على بعد 300 م من الموقع عند 21:15، قبل الحريق بأربعين دقيقة.') },
        { id: 'L12', a: 'FI-1924', b: 'P-04', type: 'witness', status: 'context', strength: 0.9, record: 'ST-W10',
          text: T('P-04 made the emergency call and gave a statement as a witness.', 'أجرى P-04 بلاغ الطوارئ وأدلى بإفادته بصفته شاهداً.') }
      ],
      types: {
        witness: T('Witness statement', 'إفادة شاهد'),
        registry: T('Registration check', 'فحص التسجيل'),
        calls: T('Call records (legal authority)', 'سجلات الاتصالات (بسند قانوني)'),
        patrol: T('Patrol log', 'سجل الدورية')
      },
      nodeTypes: { incident: T('Incident', 'حادث'), person: T('Person', 'شخص'), vehicle: T('Vehicle', 'مركبة'), phone: T('Phone', 'هاتف'), address: T('Address', 'عنوان') }
    },

    /* ------------------------------------------------------------ use case 03: geographic and temporal patterns
       Time bands for the heat table; candidate focus areas (circles in district units) derived from
       the clusters; time windows and measures the analyst can choose from. */
    patterns: {
      view: { x: 6, y: 200, w: 606, h: 214 },
      bands: [
        { id: 'b0', from: 0, to: 6, label: T('00 to 06', 'من 00 إلى 06') },
        { id: 'b6', from: 6, to: 12, label: T('06 to 12', 'من 06 إلى 12') },
        { id: 'b12', from: 12, to: 18, label: T('12 to 18', 'من 12 إلى 18') },
        { id: 'b18', from: 18, to: 21, label: T('18 to 21', 'من 18 إلى 21') },
        { id: 'b21', from: 21, to: 24, label: T('21 to 24', 'من 21 إلى 24') }
      ],
      peak: { days: [3, 4, 5], from: 20, to: 24 },
      areas: [
        { id: 'market-west', x: 150, y: 285, r: 56, name: T('Market Street west', 'غرب شارع السوق') },
        { id: 'market-east', x: 240, y: 280, r: 36, name: T('Market Street east', 'شرق شارع السوق') },
        { id: 'west-road', x: 360, y: 286, r: 30, name: T('West Road construction site', 'موقع الإنشاء على الطريق الغربي') }
      ],
      windows: [
        { id: 'thu-sat', name: T('Thursday to Saturday, 20:00 to 24:00', 'من الخميس إلى السبت، من 20:00 إلى 24:00') },
        { id: 'sun-wed', name: T('Sunday to Wednesday, 20:00 to 24:00', 'من الأحد إلى الأربعاء، من 20:00 إلى 24:00') },
        { id: 'late', name: T('Every night, 00:00 to 03:00', 'كل ليلة، من 00:00 إلى 03:00') }
      ],
      measures: [
        { id: 'patrol', name: T('Visible prevention patrols', 'دوريات وقائية ظاهرة') },
        { id: 'cctv', name: T('CCTV review of past evenings', 'مراجعة تسجيلات الكاميرات للأمسيات السابقة') },
        { id: 'design', name: T('Bin stores secured with the municipality', 'تأمين غرف النفايات بالتنسيق مع البلدية') }
      ]
    },

    /* ------------------------------------------------------------ use case 04: criminal intelligence integration
       Grading and handling codes are illustrative only: each service applies its own scheme. Every
       report carries its handling code, who can authorise a change to it (`authority`: the
       originator, or the source handler for a human source) and, where its code permits one, the
       sanitised summary that may go further than the full report (no person, account or address in it). */
    intel: {
      types: {
        community: { icon: 'users', name: T('Community report', 'بلاغ مجتمعي') },
        partner: { icon: 'building', name: T('Partner agency', 'جهة شريكة') },
        patrol: { icon: 'siren', name: T('Patrol log', 'سجل الدورية') },
        open: { icon: 'search', name: T('Open source', 'مصدر مفتوح') },
        insurer: { icon: 'doc', name: T('Insurer referral', 'إحالة من شركة تأمين') }
      },
      reports: [
        { id: 'IR-01', type: 'community', received: '2026-10-28', handling: 'H1', authority: 'handler',
          from: T('Community officer, Sector D', 'ضابط الشرطة المجتمعية، القطاع D'),
          text: T('Residents of the rear lanes off Market Street report a young person on a dark moped riding the lanes late on Thursday and Friday evenings since September. No registration given.', 'يفيد سكان الممرات الخلفية لشارع السوق بأن شاباً على دراجة نارية صغيرة داكنة يجوب الممرات في ساعات متأخرة من مساء الخميس والجمعة منذ سبتمبر. لم يُذكر رقم التسجيل.'),
          sanitised: T('A moped has been reported in the rear lanes off Market Street late on Thursday and Friday evenings since September. Source details withheld.', 'وردت بلاغات عن دراجة نارية صغيرة في الممرات الخلفية لشارع السوق في ساعات متأخرة من مساء الخميس والجمعة منذ سبتمبر. حُجبت تفاصيل المصدر.') },
        { id: 'IR-02', type: 'partner', received: '2026-10-12', handling: 'H2', authority: 'originator',
          from: T('Municipal waste services', 'خدمات النفايات في البلدية'),
          text: T('The lock on the bin store of Block 7 has been broken since early September; a repair is booked. Refuse collection in the old town moved from Thursday to Saturday mornings in August.', 'قفل غرفة النفايات في المبنى 7 معطّل منذ أوائل سبتمبر، وقد حُدد موعد لإصلاحه. ونُقل جمع النفايات في المنطقة القديمة من صباح الخميس إلى صباح السبت في أغسطس.'),
          sanitised: T('Some residential bin stores in the old town are unsecured, and refuse collection there moved to Saturday mornings in August. Locations withheld.', 'بعض غرف النفايات السكنية في المنطقة القديمة غير مؤمَّنة، ونُقل جمع النفايات فيها إلى صباح السبت في أغسطس. حُجبت المواقع.') },
        { id: 'IR-03', type: 'patrol', received: '2026-10-31', handling: 'H1', authority: 'originator',
          from: T('Patrol team, Station 2 area', 'فريق الدورية، نطاق المحطة 2'),
          text: T('30 October, 21:15: P-03 spoken to near the West Road construction site; said they were waiting for a friend. No further action.', '30 أكتوبر، 21:15: تحدثت الدورية إلى P-03 قرب موقع الإنشاء على الطريق الغربي، وقال إنه ينتظر صديقاً. دون أي إجراء آخر.'),
          sanitised: T('A patrol spoke to a person near the West Road construction site forty minutes before the fire of 30 October. No further action. Identity withheld.', 'تحدثت دورية إلى شخص قرب موقع الإنشاء على الطريق الغربي قبل حريق 30 أكتوبر بأربعين دقيقة، دون أي إجراء آخر. حُجبت الهوية.') },
        { id: 'IR-04', type: 'open', received: '2026-10-09', handling: 'H1', authority: 'originator',
          from: T('Open source monitoring', 'رصد المصادر المفتوحة'),
          text: T('A public post shows a burning refuse pile in a shop doorway, geotagged near Market Street, posted at 23:20 on 8 October by an account with no other history.', 'منشور علني يُظهر كومة نفايات مشتعلة في مدخل محل، بموقع جغرافي قرب شارع السوق، نُشر عند 23:20 في 8 أكتوبر من حساب لا سجل له.'),
          sanitised: T('A public post showed a shop doorway fire near Market Street shortly after it was reported on 8 October. Account details withheld.', 'أظهر منشور علني حريقاً في مدخل محل قرب شارع السوق بعد وقت قصير من الإبلاغ عنه في 8 أكتوبر. حُجبت تفاصيل الحساب.') },
        { id: 'IR-05', type: 'insurer', received: '2026-11-20', handling: 'H3', authority: 'originator',
          from: T('Insurer counter-fraud unit', 'وحدة مكافحة الاحتيال لدى شركة تأمين'),
          text: T('A claim for stock lost in the market stall fire (FI-1934). The policy was taken out three weeks before the fire and the claim is above the declared stock value.', 'مطالبة عن بضائع فُقدت في حريق البسطة (FI-1934). أُبرمت الوثيقة قبل الحريق بثلاثة أسابيع، وتتجاوز المطالبة قيمة البضائع المصرّح بها.') }
      ],
      /* suggested matches between a report and an incident or entity (indications) */
      targets: ['FI-1911', 'FI-1915', 'FI-1928', 'FI-1934', 'V-3', 'P-01', 'P-03'],
      matches: [
        { id: 'M1', report: 'IR-01', target: 'V-3', strength: 0.5,
          reason: T('A moped in the same lanes and evening window as FI-1924, where a witness saw a moped leave.', 'دراجة نارية صغيرة في الممرات نفسها وفي الفترة المسائية نفسها للحادث FI-1924، حيث رأى شاهد دراجة تغادر.') },
        { id: 'M2', report: 'IR-01', target: 'P-01', strength: 0.2,
          reason: T('The age band and area resemble the description linked to P-01.', 'الفئة العمرية والمنطقة تشبهان الوصف المرتبط بالشخص P-01.') },
        { id: 'M3', report: 'IR-02', target: 'FI-1911', strength: 0.8,
          reason: T('Same block; the broken lock matches the recorded access, an unlocked bin store.', 'المبنى نفسه، والقفل المعطّل يتوافق مع طريقة الوصول المسجّلة: غرفة نفايات غير مقفلة.') },
        { id: 'M4', report: 'IR-03', target: 'FI-1928', strength: 0.55,
          reason: T('300 m from the site and forty minutes before the fire.', 'على بعد 300 م من الموقع وقبل الحريق بأربعين دقيقة.') },
        { id: 'M5', report: 'IR-03', target: 'P-03', strength: 0.9,
          reason: T('The patrol log names P-03.', 'يذكر سجل الدورية الشخص P-03.') },
        { id: 'M6', report: 'IR-04', target: 'FI-1915', strength: 0.6,
          reason: T('Geotag within 100 m, posted fifteen minutes after the emergency call.', 'الموقع الجغرافي على بعد أقل من 100 م، ونُشر بعد بلاغ الطوارئ بخمس عشرة دقيقة.') },
        { id: 'M7', report: 'IR-05', target: 'FI-1934', strength: 0.9,
          reason: T('The claim names the incident reference.', 'تذكر المطالبة رقم الحادث.') }
      ],
      sourceGrades: [
        { id: 'A', name: T('Reliable', 'موثوق') },
        { id: 'B', name: T('Mostly reliable', 'موثوق غالباً') },
        { id: 'C', name: T('Sometimes reliable', 'موثوق أحياناً') },
        { id: 'D', name: T('Unreliable', 'غير موثوق') },
        { id: 'E', name: T('Untested source', 'مصدر لم يُختبر') }
      ],
      infoGrades: [
        { id: '1', name: T('Known to be true', 'معلومة ثابتة الصحة') },
        { id: '2', name: T('Known to the source, not to the officer', 'يعرفها المصدر مباشرة، ولا يعرفها الضابط') },
        { id: '3', name: T('Not known to the source, corroborated', 'لا يعرفها المصدر مباشرة، لكنها مؤيَّدة') },
        { id: '4', name: T('Cannot be judged', 'لا يمكن الحكم عليها') },
        { id: '5', name: T('Suspected to be false', 'يُشتبه في عدم صحتها') }
      ],
      /* the rules table the demonstration enforces (illustrative). Per handling code: `share` gives, for
         each recipient, the most that may go to it (`full` report or `sanitised` summary; a recipient
         not listed may receive nothing); `uses` lists the uses permitted. Anything else is refused
         unless the authority for the report agrees, which only the visitor can simulate. */
      handling: {
        H1: { name: T('Share within the service', 'تُشارَك داخل الجهة'),
          rule: T('Full report to the investigation team and prevention patrols. Partner agencies receive a sanitised summary only. No wider circulation and no use in an evidential product.', 'التقرير كاملاً لفريق التحقيق والدوريات الوقائية، وملخص منقّح فقط للجهات الشريكة. ولا تعميم أوسع، ولا استخدام دليلاً في الإجراءات القضائية.'),
          share: { team: 'full', patrol: 'full', partners: 'sanitised' }, uses: [] },
        H2: { name: T('Share with named partner agencies, with conditions', 'تُشارَك مع جهات شريكة محددة، بشروط'),
          rule: T('Full report to the investigation team, prevention patrols and the partner agencies named in the sharing agreement. A sanitised summary may circulate more widely. May be used in an evidential product, with the originator named.', 'التقرير كاملاً لفريق التحقيق والدوريات الوقائية والجهات الشريكة المحددة في اتفاقية المشاركة، ويجوز تعميم ملخص منقّح على نطاق أوسع. ويجوز استخدامه دليلاً في الإجراءات القضائية مع ذكر مصدره.'),
          share: { team: 'full', patrol: 'full', partners: 'full', wider: 'sanitised' }, uses: ['evidential'] },
        H3: { name: T('Investigation team only, unless the originator consents', 'لفريق التحقيق فقط، ما لم يوافق مصدرها'),
          rule: T('Investigation team only. Nothing goes further, in full or as a summary, and no use in an evidential product, unless the originator agrees.', 'لفريق التحقيق فقط. ولا يُرسل إلى أي جهة أخرى، كاملاً أو ملخصاً، ولا يُستخدم دليلاً في الإجراءات القضائية، ما لم يوافق مصدره.'),
          share: { team: 'full' }, uses: [] }
      },
      recipients: [
        { id: 'team', name: T('Investigation team', 'فريق التحقيق'), short: T('Team', 'الفريق') },
        { id: 'patrol', name: T('Prevention patrols', 'الدوريات الوقائية'), short: T('Patrols', 'الدوريات') },
        { id: 'partners', name: T('Partner agencies', 'الجهات الشريكة'), short: T('Partners', 'الشركاء') },
        { id: 'wider', name: T('Wider circulation: other services and public appeals', 'تعميم أوسع: جهات أخرى ونداءات للجمهور'), short: T('Wider', 'أوسع') }
      ],
      uses: [
        { id: 'evidential', name: T('Use in an evidential product', 'الاستخدام دليلاً في الإجراءات القضائية'), short: T('Evidence', 'دليل') }
      ],
      levels: { full: T('Full report', 'التقرير كاملاً'), sanitised: T('Sanitised summary', 'ملخص منقّح') },
      /* who can authorise a change to a report's handling */
      authorities: {
        originator: { name: T('the originator', 'مصدر التقرير'), role: T('originator', 'مصدر التقرير') },
        handler: { name: T('the source handler', 'المسؤول عن المصدر'), role: T('source handler', 'المسؤول عن المصدر') }
      },
      /* the session clock of the dissemination audit starts here */
      session: '09:00:00'
    }
  };
});
