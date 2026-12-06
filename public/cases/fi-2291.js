'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SYNTHETIC CASE FI-2291, WAREHOUSE FIRE, INDUSTRIAL ROAD
   Used by domain 01, Firefighting & Emergency Response (content/emergency-response.js and
   demos/emergency-response.js). The incident is in Sector F of the synthetic district
   (cases/district.js).

   Entirely synthetic: no real premises, person, record or service. Times are minutes after
   the first appliance arrived (23:49), unless stated. The site plan is a 600 × 380 box at
   1 unit = 1 m and is not mirrored in Arabic. `lot` is the fenced yard around the buildings.
   ===================================================================== */
(function (root, factory) {
  const K = factory();
  if (typeof module === 'object' && module.exports) module.exports = K;
  else { root.FAIN_CASES = root.FAIN_CASES || {}; root.FAIN_CASES[K.id] = K; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = (en, ar) => ({ en, ar });
  return {
    schema: 'fain.case/1', id: 'fi-2291', ref: 'FI-2291', synthetic: true, domains: ['emergency-response'],
    title: T('Warehouse fire, Industrial Road', 'حريق مستودع، الطريق الصناعي'),
    summary: T('Night-time fire in a single-storey warehouse storing furniture and packaging, in Sector F of the synthetic district. Call at 23:42, first appliance in attendance at 23:49, two night-shift workers accounted for. All details are invented for illustration.',
      'حريق ليلي في مستودع من طابق واحد لتخزين الأثاث ومواد التغليف، في القطاع F من المنطقة الافتراضية. ورد البلاغ عند 23:42، ووصلت أول آلية عند 23:49، وتأكدت سلامة عاملَي الوردية الليلية. جميع التفاصيل مُعدّة لأغراض التوضيح.'),
    location: { x: 884, y: 552, sector: 'F' },
    clock: { call: '23:42', arrival: '23:49' },

    /* ------------------------------------------------------------ the site plan */
    site: {
      box: { w: 600, h: 380 }, metresPerUnit: 1,
      buildings: [
        { id: 'w14', role: 'fire', x: 220, y: 120, w: 150, h: 95, name: T('Warehouse 14', 'المستودع 14'), use: T('Furniture and packaging', 'أثاث ومواد تغليف') },
        { id: 'w15', role: 'exposure', x: 376, y: 120, w: 86, h: 95, name: T('Warehouse 15', 'المستودع 15'), use: T('Electrical goods, forklift charging', 'أجهزة كهربائية وشحن الرافعات') },
        { id: 'office', role: 'other', x: 112, y: 120, w: 76, h: 48, name: T('Office block', 'مبنى المكاتب'), use: T('Offices, unoccupied at night', 'مكاتب، غير مشغولة ليلاً') },
        { id: 'pallets', role: 'exposure', label: 'above', x: 486, y: 236, w: 92, h: 66, name: T('Pallet yard', 'ساحة المنصّات الخشبية'), use: T('Timber pallets stacked in the open', 'منصّات خشبية مكدّسة في العراء') }
      ],
      lot: { x: 84, y: 64, w: 506, h: 276 },
      road: { y: 356, name: T('Industrial Road', 'الطريق الصناعي') },
      gate: { x: 300, y: 336 },
      hydrants: [{ id: 'H1', x: 150, y: 348 }, { id: 'H2', x: 292, y: 348 }, { id: 'H3', x: 432, y: 348 }, { id: 'H4', x: 526, y: 150 }, { id: 'H5', x: 96, y: 86 }],
      hazards: [
        { id: 'lpg', x: 205, y: 229, short: T('LPG', 'غاز'), name: T('LPG cylinder store', 'مخزن أسطوانات الغاز المسال'), detail: T('About 40 cylinders in a caged store, from inspection record IR-5512 (14 months old)', 'نحو 40 أسطوانة في مخزن مسيّج، وفق سجل التفتيش IR-5512 (قبل 14 شهراً)') },
        { id: 'pv', x: 248, y: 196, short: T('PV', 'شمسي'), name: T('Roof solar array', 'منظومة الطاقة الشمسية على السطح'), detail: T('Panels stay energised in daylight and under strong light; isolator in the switch room', 'تبقى الألواح مكهربة في ضوء النهار وتحت الإضاءة القوية؛ مفتاح العزل في غرفة المفاتيح') },
        { id: 'battery', x: 444, y: 200, short: T('Li-ion', 'ليثيوم'), name: T('Forklift battery charging', 'منطقة شحن بطاريات الرافعات'), detail: T('Lithium-ion batteries on charge in Warehouse 15', 'بطاريات ليثيوم أيون قيد الشحن في المستودع 15') }
      ],
      sides: [
        { id: 'A', x: 296, y: 232, name: T('Side A, Industrial Road', 'الجانب A، الطريق الصناعي') },
        { id: 'B', x: 206, y: 168, name: T('Side B, west', 'الجانب B، الغرب') },
        { id: 'C', x: 296, y: 108, name: T('Side C, north', 'الجانب C، الشمال') },
        { id: 'D', x: 368, y: 168, name: T('Side D, Warehouse 15', 'الجانب D، المستودع 15') }
      ],
      wind: { from: T('north-west', 'الشمال الغربي'), kmh: 18, to: 135 }
    },

    /* fire extent in Warehouse 14 by minute (interpolated) */
    fire: [
      { t: 0, x: 318, y: 124, w: 48, h: 36 },
      { t: 8, x: 272, y: 122, w: 96, h: 70 },
      { t: 16, x: 230, y: 122, w: 138, h: 90 },
      { t: 24, x: 222, y: 121, w: 147, h: 93 },
      { t: 40, x: 222, y: 121, w: 147, h: 93 }
    ],
    units: [
      { id: 'E41', type: 'engine', station: 'S4', at: 0, x: 296, y: 300 },
      { id: 'E42', type: 'engine', station: 'S4', at: 2, x: 410, y: 300 },
      { id: 'E31', type: 'engine', station: 'S3', at: 7, x: 520, y: 196 },
      { id: 'L21', type: 'aerial', station: 'S2', at: 9, x: 344, y: 262 },
      { id: 'E22', type: 'engine', station: 'S2', at: 12, x: 150, y: 262 },
      { id: 'C1', type: 'command', station: 'S2', at: 14, x: 240, y: 336 }
    ],
    unitTypes: { engine: T('Engine', 'آلية إطفاء'), aerial: T('Aerial ladder', 'سلّم هوائي'), command: T('Command unit', 'وحدة القيادة') },

    /* indications for the incident commander, in order of appearance */
    indications: [
      { id: 'hazards', at: 0, basis: T('Inspection and building records', 'سجلات التفتيش والمباني'),
        title: T('Pre-incident hazards on site', 'مخاطر مسجّلة مسبقاً في الموقع'),
        text: T('LPG cylinder store by Side B, roof solar array, lithium-ion charging in Warehouse 15. The cylinder count is 14 months old.', 'مخزن أسطوانات غاز مسال قرب الجانب B، ومنظومة طاقة شمسية على السطح، وشحن بطاريات ليثيوم أيون في المستودع 15. عدد الأسطوانات مسجّل قبل 14 شهراً.'),
        options: [{ id: 'brief', text: T('Brief crews', 'إحاطة الطواقم') }, { id: 'verify', text: T('Verify on site first', 'التحقق ميدانياً أولاً') }] },
      { id: 'cylinders', at: 12, basis: T('Fire extent and site plan', 'امتداد الحريق ومخطط الموقع'), zone: 200,
        title: T('Fire spreading towards the cylinder store', 'الحريق يمتد نحو مخزن الأسطوانات'),
        text: T('The fire front is moving west, about 50 m from the LPG store. A 200 m exclusion zone around the store is suggested, from the service’s guidance for cylinders exposed to fire. The zone is for the incident commander to set.', 'تتقدم جبهة الحريق غرباً، وتبعد نحو 50 م عن مخزن الغاز المسال. ويُقترح نطاق إخلاء بنصف قطر 200 م حول المخزن، استناداً إلى إرشادات الجهة بشأن الأسطوانات المعرّضة للحريق. وتحديد النطاق من صلاحية قائد الحادث.') },
      { id: 'plume', at: 18, basis: T('Weather feed and plume model', 'بيانات الطقس ونموذج انتشار الدخان'),
        title: T('Smoke likely to reach Harbour Road within 15 minutes', 'يُرجَّح وصول الدخان إلى طريق الميناء خلال 15 دقيقة'),
        text: T('With wind from the north-west at 18 km/h, the plume model places smoke over Harbour Road and the pallet yard. A road closure and a public warning would need to be requested.', 'مع رياح شمالية غربية بسرعة 18 كم/س، يضع نموذج الانتشار الدخان فوق طريق الميناء وساحة المنصّات. ويتطلب ذلك طلب إغلاق الطريق وإصدار تحذير للجمهور.'),
        options: [{ id: 'request', text: T('Request closure and warning', 'طلب الإغلاق والتحذير') }, { id: 'monitor', text: T('Monitor for now', 'المتابعة حالياً') }] },
      { id: 'roof', at: 22, basis: T('Thermal imaging from the aerial', 'التصوير الحراري من السلّم الهوائي'),
        title: T('Roof fully involved; solar array cannot be isolated at panel level', 'السطح مشتعل بالكامل؛ ولا يمكن عزل الألواح الشمسية على مستوى اللوح'),
        text: T('Conditions for the interior crews are changing. The choice of tactical mode stays with the incident commander.', 'الظروف المحيطة بالطواقم الداخلية تتغير. واختيار نمط العمليات يبقى لقائد الحادث.') }
    ],
    zones: [0, 100, 200, 300],
    modes: [{ id: 'offensive', name: T('Offensive, interior attack', 'هجومي، مكافحة من الداخل') }, { id: 'defensive', name: T('Defensive, from outside', 'دفاعي، من الخارج') }],

    /* ------------------------------------------------------------ resource coverage (district) */
    coverage: {
      targetMin: 7, basis: T('From dispatch to arrival: turnout and travel', 'من الإرسال إلى الوصول: الخروج والتحرك'),
      committed: { S2: 2, S3: 1, S4: 2 },
      offline: { S1: 1 },
      offlineWhy: T('One Station 1 appliance off the run for maintenance', 'آلية من المحطة 1 خارج الخدمة للصيانة'),
      weights: { towers: 3, oldtown: 3, mixed: 2, residential: 2, commercial: 2, industrial: 1, logistics: 1, none: 0.5 },
      standby: [{ id: 'P1', x: 610, y: 410, name: T('East Road junction', 'تقاطع الطريق الشرقي') }],
      moves: [
        { id: 'none', change: {}, delay: 0, name: T('No move-up', 'دون نقل'), text: T('Keep the remaining appliances where they are.', 'إبقاء الآليات المتبقية في مواقعها.') },
        { id: 'm1', change: { S2: -1, P1: 1 }, delay: 4, name: T('Station 2 to East Road junction', 'من المحطة 2 إلى تقاطع الطريق الشرقي'), text: T('Move the last appliance at Station 2 to stand by at the junction of East Road and Central Avenue.', 'نقل آخر آلية في المحطة 2 للتمركز عند تقاطع الطريق الشرقي مع الشارع المركزي.') },
        { id: 'm2', change: { S3: -1, S4: 1 }, delay: 6, name: T('Station 3 to Station 4', 'من المحطة 3 إلى المحطة 4'), text: T('Move the last appliance at Station 3 to Station 4.', 'نقل آخر آلية في المحطة 3 إلى المحطة 4.') },
        { id: 'm3', change: { S4: 1 }, delay: 20, name: T('Mutual aid to Station 4', 'دعم من جهة مجاورة إلى المحطة 4'), text: T('Request an appliance from a neighbouring service to stand by at Station 4.', 'طلب آلية من جهة مجاورة للتمركز في المحطة 4.') }
      ]
    },

    /* ------------------------------------------------------------ response time analytics (12 months, medians in minutes) */
    performance: {
      months: [T('Jan', 'يناير'), T('Feb', 'فبراير'), T('Mar', 'مارس'), T('Apr', 'أبريل'), T('May', 'مايو'), T('Jun', 'يونيو'), T('Jul', 'يوليو'), T('Aug', 'أغسطس'), T('Sep', 'سبتمبر'), T('Oct', 'أكتوبر'), T('Nov', 'نوفمبر'), T('Dec', 'ديسمبر')],
      targetMin: 8, excludedPct: 3.1,
      stations: {
        S1: { calls: [62, 58, 64, 61, 66, 70, 74, 72, 65, 63, 60, 64], handling: [1.1, 1.1, 1.0, 1.1, 1.1, 1.2, 1.2, 1.1, 1.1, 1.0, 1.1, 1.1], turnout: [1.2, 1.2, 1.1, 1.2, 1.2, 1.3, 1.2, 1.2, 1.2, 1.1, 1.2, 1.2], travel: [4.6, 4.5, 4.7, 4.6, 4.8, 4.9, 5.0, 4.9, 4.7, 4.6, 4.6, 4.7] },
        S2: { calls: [118, 109, 121, 116, 124, 131, 138, 135, 122, 120, 117, 123], handling: [1.1, 1.0, 1.1, 1.1, 1.1, 1.2, 1.2, 1.2, 1.1, 1.1, 1.1, 1.1], turnout: [1.3, 1.3, 1.4, 1.3, 1.4, 1.4, 1.4, 1.5, 1.4, 1.7, 1.9, 2.1], travel: [4.0, 3.9, 4.0, 4.1, 4.1, 4.2, 4.3, 4.3, 4.1, 4.0, 4.0, 4.1] },
        S3: { calls: [71, 66, 73, 70, 75, 79, 83, 81, 74, 72, 69, 73], handling: [1.1, 1.1, 1.1, 1.2, 1.1, 1.2, 1.2, 1.2, 1.1, 1.1, 1.1, 1.1], turnout: [1.2, 1.2, 1.3, 1.2, 1.2, 1.3, 1.3, 1.3, 1.2, 1.2, 1.3, 1.2], travel: [4.9, 4.8, 5.0, 5.0, 5.1, 5.2, 5.3, 5.2, 5.0, 4.9, 4.9, 5.0] },
        S4: { calls: [38, 35, 40, 39, 42, 45, 47, 46, 41, 40, 38, 41], handling: [1.2, 1.2, 1.2, 1.3, 1.2, 1.3, 1.3, 1.3, 1.2, 1.2, 1.2, 1.2], turnout: [1.2, 1.2, 1.2, 1.3, 1.2, 1.3, 1.3, 1.2, 1.2, 1.2, 1.2, 1.2], travel: [6.0, 6.1, 6.2, 6.1, 6.3, 6.4, 6.6, 6.5, 6.2, 6.1, 6.0, 6.2] }
      },
      flags: [
        { id: 'turnout', station: 'S2', title: T('Station 2 turnout rising for three months', 'ارتفاع زمن الخروج في المحطة 2 لثلاثة أشهر'),
          text: T('Median turnout went from 1.4 to 2.1 minutes between September and December, mostly on night shifts. Possible causes include crewing, the station layout or how the time is recorded.', 'ارتفع الوسيط من 1.4 إلى 2.1 دقيقة بين سبتمبر وديسمبر، وغالباً في الورديات الليلية. ومن الأسباب المحتملة توزيع الطواقم أو تصميم المحطة أو طريقة تسجيل الوقت.') },
        { id: 'travel', station: 'S4', title: T('Station 4 above the target all year', 'المحطة 4 فوق المستهدف طوال العام'),
          text: T('Totals of 8.4 to 9.2 minutes, driven by travel to the eastern edge of Sector F. The pattern matches the coverage gap in the resource model.', 'إجمالي يتراوح بين 8.4 و9.2 دقيقة، بسبب زمن الوصول إلى الطرف الشرقي من القطاع F. ويتوافق النمط مع فجوة التغطية في نموذج الموارد.') },
        { id: 'summer', station: 'all', title: T('Summer peak in demand and travel time', 'ذروة صيفية في الطلب وزمن الوصول'),
          text: T('June to August show more calls and longer travel at every station. Traffic and heat-related incidents are possible explanations to test.', 'تُظهر الأشهر من يونيو إلى أغسطس بلاغات أكثر وزمن وصول أطول في جميع المحطات. والازدحام والحوادث المرتبطة بالحرارة تفسيرات محتملة تستحق الاختبار.') }
      ],
      outliers: [
        { id: 'R-0412', station: 'S2', month: 10, total: 14.2, reason: T('Address not found at first; caller gave a building name', 'تعذّر تحديد العنوان أولاً؛ ذكر المتصل اسم المبنى') },
        { id: 'R-0518', station: 'S4', month: 6, total: 15.6, reason: T('Nearest appliance committed; attended from Station 3', 'الآلية الأقرب مشغولة؛ فاستجابت المحطة 3') },
        { id: 'R-0533', station: 'S3', month: 7, total: 12.8, reason: T('Road works on East Road', 'أعمال طرق في الطريق الشرقي') },
        { id: 'R-0601', station: 'S2', month: 11, total: 13.1, reason: T('Turnout recorded late; possible data entry issue', 'تسجيل متأخر لوقت الخروج؛ قد يكون خطأ في الإدخال') },
        { id: 'R-0644', station: 'S1', month: 8, total: 12.4, reason: T('Gated community; access code not on record', 'مجمّع مسوّر؛ رمز الدخول غير مسجّل') }
      ]
    },

    /* ------------------------------------------------------------ incident monitoring (minutes after arrival) */
    telemetry: {
      until: 40,
      series: {
        roof: { unit: '°C', max: 600, threshold: 300, points: [[0, 60], [6, 90], [12, 160], [16, 230], [19, 320], [22, 410], [26, 480], [32, 520], [40, 450]] },
        radiant: { unit: 'kW/m²', max: 20, threshold: 12.5, points: [[0, 0.5], [10, 3], [16, 7], [20, 11], [22, 13.6], [26, 15.4], [30, 14.8], [34, 10], [40, 7]] },
        co: { unit: 'ppm', max: 400, threshold: 200, gap: [26, 29], points: [[0, 12], [8, 40], [14, 95], [20, 160], [24, 230], [26, 240], [29, 250], [34, 210], [40, 150]] }
      },
      crews: [
        { id: 'A', name: T('Crew A, E41', 'الطاقم A، E41'), entry: 4, air: 30 },
        { id: 'B', name: T('Crew B, E42', 'الطاقم B، E42'), entry: 9, air: 30 },
        { id: 'C', name: T('Crew C, E31', 'الطاقم C، E31'), entry: 15, air: 30 }
      ],
      returnAt: 10,
      alerts: [
        { id: 'roof', at: 19, series: 'roof', role: 'ic', tone: 'stop',
          title: T('Roof temperature above 300 °C and rising fast', 'حرارة السطح فوق 300 °م وترتفع بسرعة'),
          text: T('A rise of about 30 °C a minute over the last three minutes. Conditions of this kind are associated with a higher risk of roof failure.', 'ارتفاع بنحو 30 °م في الدقيقة خلال الدقائق الثلاث الأخيرة. وترتبط ظروف كهذه بارتفاع خطر انهيار السطح.'),
          options: [{ id: 'withdraw', text: T('Withdraw interior crews', 'سحب الطواقم الداخلية') }, { id: 'continue', text: T('Continue with close monitoring', 'الاستمرار مع مراقبة دقيقة') }] },
        { id: 'radiant', at: 22, series: 'radiant', role: 'ic', tone: 'warn',
          title: T('Radiant heat on Warehouse 15 above 12.5 kW/m²', 'الحرارة الإشعاعية على المستودع 15 فوق 12.5 كيلوواط/م²'),
          text: T('The level often cited for piloted ignition of timber. Warehouse 15 holds lithium-ion batteries on charge.', 'وهو المستوى الذي يُستشهد به عادةً لاشتعال الخشب بوجود مصدر لهب. ويحتوي المستودع 15 على بطاريات ليثيوم أيون قيد الشحن.'),
          options: [{ id: 'cool', text: T('Assign a cooling jet to Side D', 'تخصيص خط تبريد للجانب D') }, { id: 'later', text: T('Reassess in 5 minutes', 'إعادة التقييم بعد 5 دقائق') }] },
        { id: 'sensor', at: 26, series: 'co', role: 'ic', tone: 'warn',
          title: T('Gas monitor at Side C offline', 'جهاز رصد الغاز عند الجانب C متوقف'),
          text: T('No readings for the last minutes. The absence of an alarm does not mean the readings are safe.', 'لا قراءات خلال الدقائق الأخيرة. وغياب الإنذار لا يعني أن القراءات آمنة.'),
          options: [{ id: 'replace', text: T('Send a replacement monitor', 'إرسال جهاز بديل') }, { id: 'manual', text: T('Take manual readings', 'أخذ قراءات يدوية') }] }
      ]
    },

    /* ------------------------------------------------------------ drone and robotic reconnaissance (minutes after arrival)
       The drone and robot team travels with the command unit (`team`, in attendance at +14).
       `window` is the stretch of the incident the showcase covers. The flight track is
       [t, x, y, altitude in m] on the site plan; the sectors partition the lot, and the roof of
       Warehouse 14 is a sector of its own where no crews are committed. Readings are apparent
       surface temperatures from the thermal camera, in °C. Each hotspot lies in its sector and in
       view of the drone (within `camRange` m) at the time it is indicated. Flight log times are on
       the incident clock and agree with `t`. The robot's speed is in metres per minute. */
    recon: {
      team: 'C1', window: [14, 34],
      flight: { id: 'FL-2291-01', start: 16, end: 28.5, camRange: 95, battery: [98, 41], files: 48 },
      track: [[16, 270, 322, 0], [16.8, 290, 280, 40], [17.6, 330, 262, 50], [18.6, 410, 222, 50], [19.2, 520, 272, 50], [19.7, 510, 112, 50], [20.2, 360, 92, 50],
        [21, 330, 92, 55], [21.8, 336, 100, 60], [22.3, 250, 120, 60], [22.8, 160, 104, 55], [23.6, 150, 214, 50], [24.6, 140, 300, 50], [25.6, 230, 296, 50],
        [26.6, 300, 268, 50], [27.6, 284, 300, 30], [28.5, 270, 322, 0]],
      sectors: [
        { id: 'A', x: 220, y: 215, w: 150, h: 125, name: T('Sector A, front yard on Industrial Road', 'القطاع A، الساحة الأمامية على الطريق الصناعي') },
        { id: 'B', x: 84, y: 64, w: 136, h: 276, name: T('Sector B, west: office block and cylinder store', 'القطاع B، الجهة الغربية: مبنى المكاتب ومخزن الأسطوانات') },
        { id: 'C', x: 220, y: 64, w: 370, h: 56, name: T('Sector C, rear yard to the north', 'القطاع C، الساحة الخلفية شمالاً') },
        { id: 'D', x: 370, y: 120, w: 220, h: 220, name: T('Sector D, east: Warehouse 15 and the pallet yard', 'القطاع D، الجهة الشرقية: المستودع 15 وساحة المنصّات') },
        { id: 'R', x: 220, y: 120, w: 150, h: 95, crews: false, name: T('Roof of Warehouse 14', 'سطح المستودع 14') }
      ],
      /* indications from the imagery, in order of appearance; `conf` is the confidence wording shown with each */
      hotspots: [
        { id: 'door', at: 17.6, x: 332, y: 217, sector: 'A', kind: 'fire', reading: 280, conf: 'high',
          title: T('Fire venting at the Side A loading door', 'لهب يخرج من باب الشحن في الجانب A'),
          text: T('Heat and flame at the main loading door, consistent with the fire having reached the front of the building.', 'حرارة ولهب عند باب الشحن الرئيسي، بما يتسق مع وصول الحريق إلى واجهة المبنى.'),
          basis: T('Thermal and visible imagery agree', 'الصور الحرارية والمرئية متوافقة'),
          verify: T('the crew at the front of the building', 'الطاقم الموجود عند واجهة المبنى') },
        { id: 'w15wall', at: 18.6, x: 380, y: 168, sector: 'D', kind: 'exposure', reading: 95, conf: 'moderate',
          title: T('Warehouse 15 west wall warming', 'ارتفاع حرارة الجدار الغربي للمستودع 15'),
          text: T('The wall facing the fire across the 6 m gap reads warmer than the rest of Warehouse 15, where lithium-ion batteries are on charge.', 'يظهر الجدار المقابل للحريق، عبر فاصل عرضه 6 م، أدفأ من بقية المستودع 15، حيث تُشحن بطاريات ليثيوم أيون.'),
          basis: T('Thermal imagery of the wall surface, not of the inside', 'صور حرارية لسطح الجدار لا لداخل المبنى'),
          verify: T('a radiant heat reading on Side D', 'قياس الحرارة الإشعاعية عند الجانب D') },
        { id: 'roof', at: 20.2, x: 334, y: 150, sector: 'R', kind: 'fire', reading: 360, conf: 'moderate', compare: 'roof',
          title: T('Hottest area of the roof, over the east bay', 'أشد مناطق السطح حرارة، فوق الجناح الشرقي'),
          text: T('The hottest part of the roof imaged so far, close to the roof sensor at the same moment. Smoke can lower the apparent figure.', 'أعلى حرارة صُوّرت على السطح حتى الآن، وهي قريبة من قراءة حساس السطح في اللحظة نفسها. وقد يخفّض الدخان القيمة الظاهرة.'),
          basis: T('Thermal imagery, compared with the roof temperature sensor', 'الصور الحرارية مقارنةً بحساس حرارة السطح'),
          verify: T('the aerial ladder crew’s view of the roof', 'ما يراه طاقم السلّم الهوائي من السطح') },
        { id: 'office', at: 22.8, x: 150, y: 142, sector: 'B', kind: 'uncertain', reading: 70, conf: 'low',
          title: T('Possible hotspot on the office block roof', 'بقعة حرارية محتملة على سطح مبنى المكاتب'),
          text: T('A warm patch away from the fire. It may be heat reflected from glazing rather than fire spread.', 'بقعة دافئة بعيدة عن الحريق، وقد تكون حرارة منعكسة عن الزجاج لا امتداداً للحريق.'),
          basis: T('Thermal imagery at a low angle', 'صور حرارية بزاوية منخفضة'),
          verify: T('a thermal camera check inside the office block', 'فحص بالكاميرا الحرارية داخل مبنى المكاتب') },
        { id: 'cage', at: 23.6, x: 205, y: 229, sector: 'B', kind: 'hazard', hazard: 'lpg', reading: 48, conf: 'moderate',
          title: T('Cylinder store warming', 'ارتفاع حرارة مخزن الأسطوانات'),
          text: T('The cage surface is warming as the fire front nears. From above, the cage roof hides the cylinders themselves.', 'يزداد سطح القفص دفئاً مع اقتراب جبهة الحريق، بينما يحجب سقف القفص الأسطوانات نفسها عن الرؤية من الأعلى.'),
          basis: T('Thermal imagery of the cage surface only', 'صور حرارية لسطح القفص فقط'),
          verify: T('a close look at the cylinders, by the ground robot or a protected crew', 'معاينة الأسطوانات عن قرب، بالروبوت الأرضي أو بطاقم محمي') }
      ],
      /* a possible structural concern from comparing the roof between two passes (`passes` are track times) */
      concern: { id: 'roofline', at: 21.8, passes: [20.2, 21.8], sector: 'R', affects: 'D', conf: 'moderate', area: { x: 318, y: 124, w: 50, h: 88 },
        title: T('Possible structural concern over the east bay roof', 'احتمال خلل إنشائي في سطح الجناح الشرقي'),
        text: T('On the second pass the roof line over the east bay appears lower, with heat concentrated along the steel beams. The roof may be deflecting. Crews on Side D would be within reach if the roof or the wall failed.', 'في المرور الثاني يبدو خط السطح فوق الجناح الشرقي أكثر انخفاضاً، مع تركّز الحرارة على امتداد العوارض الفولاذية، ما قد يعني أن السطح بدأ ينحني. وستكون الطواقم عند الجانب D في نطاق الخطر إذا انهار السطح أو الجدار.'),
        basis: T('Roof profile compared between two passes, with the thermal pattern', 'مقارنة خط السطح بين مرورين، مع النمط الحراري'),
        verify: T('a ground observer watching the roof line from Side A, outside the collapse zone', 'مراقب أرضي يتابع خط السطح من الجانب A، خارج نطاق الانهيار') },
      /* the ground robot: a route from the command unit to a stand-off point by the cylinder store, and what it reads there */
      robot: { id: 'GR-1', target: 'lpg', speed: 40, route: [[210, 332], [196, 316], [172, 290], [170, 258], [194, 238]],
        readings: { count: 38, recorded: 40, lel: 0, front: 41, rear: 64 },
        indication: { conf: 'moderate',
          title: T('Rear row of cylinders warmer than the front', 'الصف الخلفي من الأسطوانات أدفأ من الأمامي'),
          text: T('The rear row, nearest the fire, reads warmer. Cooling the rear of the cage is an option for the commander to weigh.', 'يظهر الصف الخلفي، الأقرب إلى الحريق، أكثر دفئاً. وتبريد الجهة الخلفية من القفص خيار متروك لتقدير القائد.'),
          basis: T('The robot’s thermal camera at close range', 'الكاميرا الحرارية للروبوت من مسافة قريبة') } },
      /* the flight log, on the incident clock; kept with the imagery as its provenance */
      log: [
        { t: 14.5, at: '00:03:30', kind: 'checks', text: T('Pre-flight checks at the command unit. Wind 18 km/h from the north-west, within flight limits', 'فحوص ما قبل الطيران عند وحدة القيادة. الرياح شمالية غربية بسرعة 18 كم/س، ضمن حدود الطيران') },
        { t: 15.5, at: '00:04:30', kind: 'notice', text: T('Flight logged with the incident commander; airspace notice sent under the service’s standing permission', 'تسجيل الرحلة لدى قائد الحادث، وإرسال إشعار المجال الجوي بموجب التصريح الدائم للجهة') },
        { t: 16, at: '00:05:00', kind: 'takeoff', text: T('Take-off beside the command unit; thermal and visible recording started', 'الإقلاع بجوار وحدة القيادة وبدء التسجيل الحراري والمرئي') },
        { t: 17.6, at: '00:06:36', alt: 50, text: T('Sector A imaged at 50 m', 'تصوير القطاع A من ارتفاع 50 م') },
        { t: 19.2, at: '00:08:12', text: T('Sector D imaged: Warehouse 15 and the pallet yard', 'تصوير القطاع D: المستودع 15 وساحة المنصّات') },
        { t: 20.2, at: '00:09:12', text: T('Sector C and the roof imaged from the north', 'تصوير القطاع C والسطح من جهة الشمال') },
        { t: 21.8, at: '00:10:48', alt: 60, text: T('Second pass over the east bay roof at 60 m', 'مرور ثانٍ فوق سطح الجناح الشرقي على ارتفاع 60 م') },
        { t: 23.6, at: '00:12:36', text: T('Sector B imaged: office block and cylinder store', 'تصوير القطاع B: مبنى المكاتب ومخزن الأسطوانات') },
        { t: 26.6, at: '00:15:36', text: T('Second pass over Sector A', 'مرور ثانٍ فوق القطاع A') },
        { t: 28.5, at: '00:17:30', kind: 'landing', battery: 41, text: T('Landed beside the command unit; recording stopped, battery at 41%', 'الهبوط بجوار وحدة القيادة وإيقاف التسجيل، والبطارية عند 41%') },
        { t: 29, at: '00:18:00', kind: 'seal', text: T('Original files and flight log sealed together; hash values recorded, no file edited', 'ختم الملفات الأصلية مع سجل الطيران معاً، وتسجيل البصمات الرقمية دون تعديل أي ملف') }
      ]
    }
  };
});
