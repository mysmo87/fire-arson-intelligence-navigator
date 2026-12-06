'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN 01, FIREFIGHTING & EMERGENCY RESPONSE
   Phase 2 content. Status: DRAFT FOR REVIEW.

   Contents (the six sections of every domain page):
     challenges   four operational challenges
     evidence     the data sources, how each is handled, and which use cases use it
     useCases     one use case per focus area, in the five-part structure, each with a live
                  demonstration (demos/emergency-response.js) on the training case
     scenario     the decision-support scenario, a workflow for the shared engine (flow.js)
     outcomes     shifts in practice and the measures a service can track (no promised figures)
     oversight    domain-specific risks and safeguards, on top of the six principles

   The training case is entirely synthetic: a night-time warehouse fire on Industrial Road in
   Sector F of the training district (cases/fi-2291.js, cases/district.js). The four
   demonstrations follow the same incident: the commander's picture, the district's cover while
   appliances are committed, the response times behind it, and live conditions on the fireground.

   Data model (fain.domain/1): ids are unique within the domain; the context layer (context.js)
   composes them into global ids such as fain:domain/emergency-response/use-case/command.
   Evidence rows name their source type in data/sources.js; `uses` lists use case ids.

   Method reference: NFPA 1710 (organisation and deployment of career fire departments) for the
   response time components. Targets in the demonstrations are illustrative, not a standard.
   ===================================================================== */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  else { root.FAIN_DOMAIN_CONTENT = root.FAIN_DOMAIN_CONTENT || {}; root.FAIN_DOMAIN_CONTENT[C.id] = C; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================================================================ 1. OPERATIONAL CHALLENGES */
  const CHALLENGES = {
    lead: { en: 'Emergency response is decided in minutes, on partial information, with lives and the evidence at stake.', ar: 'تُتخذ قرارات الاستجابة للطوارئ في دقائق، وبمعلومات منقوصة، والأرواح والأدلة على المحك.' },
    items: [
      { id: 'picture', icon: 'map',
        title: { en: 'The picture is incomplete when it matters most', ar: 'الصورة ناقصة في أشد اللحظات حاجةً إليها' },
        text: { en: 'The first commander arrives with a call summary and what can be seen from the road. Hazards on record, the building layout and the weather sit in separate systems.', ar: 'يصل أول قائد ومعه ملخص البلاغ وما يُرى من الطريق، بينما تبقى المخاطر المسجلة ومخطط المبنى وبيانات الطقس في أنظمة منفصلة.' },
        stake: { en: 'A hazard not known in time can cost lives.', ar: 'خطر لا يُعرف في وقته قد يكلّف أرواحاً.' } },
      { id: 'resources', icon: 'route',
        title: { en: 'Committing resources opens gaps elsewhere', ar: 'تخصيص الموارد يفتح ثغرات في مواقع أخرى' },
        text: { en: 'A large incident draws appliances from several stations. The cover left for the next call is rarely visible to the people deciding.', ar: 'يستقطب الحادث الكبير آليات من عدة محطات، ونادراً ما تكون التغطية المتبقية للبلاغ التالي واضحة لمتخذي القرار.' },
        stake: { en: 'The next emergency waits longer.', ar: 'الطارئ التالي ينتظر وقتاً أطول.' } },
      { id: 'time', icon: 'clock',
        title: { en: 'Response times hide their causes', ar: 'أزمنة الاستجابة تُخفي أسبابها' },
        text: { en: 'A single total time mixes call handling, turnout and travel. Without the components, a change cannot be traced to crewing, roads or recording.', ar: 'يمزج الزمن الإجمالي الواحد بين معالجة البلاغ وزمن الخروج وزمن الوصول، ودون فصل المكونات لا يمكن ردّ أي تغيّر إلى توزيع الطواقم أو الطرق أو طريقة التسجيل.' },
        stake: { en: 'Improvement effort goes to the wrong place.', ar: 'جهود التحسين تذهب إلى المكان الخطأ.' } },
      { id: 'conditions', icon: 'thermal',
        title: { en: 'Conditions change faster than reports', ar: 'الظروف تتغير أسرع من التقارير' },
        text: { en: 'Heat, smoke, structural condition and crew air supply change minute by minute. Radio reports lag behind, and a missing reading can look like a safe one.', ar: 'الحرارة والدخان والحالة الإنشائية ومخزون هواء الطواقم تتغير دقيقةً بدقيقة، وتتأخر البلاغات اللاسلكية عنها، وقد تبدو القراءة المفقودة كأنها قراءة آمنة.' },
        stake: { en: 'Crews remain inside as conditions deteriorate.', ar: 'بقاء الطواقم في الداخل مع تدهور الظروف.' } }
    ]
  };

  /* ================================================================ 2. DATA SOURCES */
  const EVIDENCE = {
    lead: { en: 'What decision support draws on during a response, how each source is handled, and which use cases use it. In the demonstrations every source is synthetic.', ar: 'ما يعتمد عليه دعم القرار أثناء الاستجابة، وكيفية التعامل مع كل مصدر، وحالات الاستخدام التي تستفيد منه. وجميع المصادر في العروض التوضيحية افتراضية.' },
    rows: [
      { id: 'cad', source: 'dispatch', icon: 'siren', uses: ['command', 'resources', 'response'],
        name: { en: 'Call handling and dispatch records', ar: 'سجلات تلقي البلاغات والإرسال' },
        gives: { en: 'Call time, location, incident type, units assigned, status changes', ar: 'وقت البلاغ والموقع ونوع الحادث والوحدات المكلفة وتغيّر حالاتها' },
        handling: { en: 'Time-stamped at source; the record of what was known and when', ar: 'مؤرَّخة بالوقت عند المصدر، وهي سجل ما كان معلوماً ومتى' } },
      { id: 'avl', source: 'vehicle-location', icon: 'route', uses: ['resources', 'response'],
        name: { en: 'Appliance location and status', ar: 'مواقع الآليات وحالتها' },
        gives: { en: 'Where each appliance is, whether it is available, travel routes', ar: 'موقع كل آلية وجاهزيتها ومسارات تحركها' },
        handling: { en: 'Operational data; kept for performance review under the service’s retention rules', ar: 'بيانات تشغيلية، تُحفظ لمراجعة الأداء وفق قواعد الاحتفاظ لدى الجهة' } },
      { id: 'inspection', source: 'inspection-records', icon: 'doc', uses: ['command'],
        name: { en: 'Inspection records and pre-incident plans', ar: 'سجلات التفتيش وخطط ما قبل الحوادث' },
        gives: { en: 'Recorded hazards, stored materials, fire protection systems, access', ar: 'المخاطر المسجلة والمواد المخزنة وأنظمة الحماية من الحريق ومداخل الوصول' },
        handling: { en: 'Shown with their date; older records flagged for verification on site', ar: 'تُعرض مع تاريخها، ويُنبَّه إلى السجلات القديمة للتحقق منها ميدانياً' } },
      { id: 'building', source: 'building-records', icon: 'building', uses: ['command', 'monitoring'],
        name: { en: 'Building information', ar: 'معلومات المبنى' },
        gives: { en: 'Layout, construction, roof type, solar installations, hydrants', ar: 'المخطط ونوع الإنشاء ونوع السقف ومنظومات الطاقة الشمسية ومواقع الحنفيات' },
        handling: { en: 'Shared with Fire Prevention & Risk Assessment', ar: 'مشتركة مع مجال الوقاية من الحرائق وتقييم المخاطر' } },
      { id: 'sensors', source: 'incident-sensors', icon: 'pulse', uses: ['monitoring'],
        name: { en: 'Fireground sensors and crew telemetry', ar: 'حساسات موقع الحريق وبيانات الطواقم' },
        gives: { en: 'Thermal imaging, gas readings, radiant heat, breathing apparatus air and entry times', ar: 'التصوير الحراري وقراءات الغاز والحرارة الإشعاعية وهواء أجهزة التنفس وأوقات الدخول' },
        handling: { en: 'Crew data used for safety during the incident; access limited afterwards', ar: 'تُستخدم بيانات الطواقم للسلامة أثناء الحادث، ويُقيَّد الوصول إليها بعده' } },
      { id: 'weather', source: 'weather', icon: 'horizon', uses: ['command', 'monitoring'],
        name: { en: 'Weather and plume information', ar: 'بيانات الطقس وانتشار الدخان' },
        gives: { en: 'Wind direction and speed, temperature, likely smoke spread', ar: 'اتجاه الرياح وسرعتها ودرجة الحرارة والانتشار المرجح للدخان' },
        handling: { en: 'External feed; the time of each reading is shown', ar: 'مصدر خارجي، ويُعرض وقت كل قراءة' } },
      { id: 'history', source: 'incident-records', icon: 'list', uses: ['resources', 'response'],
        name: { en: 'Historical incident records', ar: 'سجلات الحوادث السابقة' },
        gives: { en: 'Demand by area and time, response time components, outcomes', ar: 'الطلب حسب المنطقة والوقت، ومكونات زمن الاستجابة، والنتائج' },
        handling: { en: 'Incomplete records reported, not silently dropped', ar: 'يُفصح عن السجلات غير المكتملة ولا تُستبعد دون إشارة' } },
      { id: 'landuse', source: 'land-use', icon: 'grid', uses: ['resources'],
        name: { en: 'Land use and population', ar: 'استخدامات الأراضي والسكان' },
        gives: { en: 'Where people live and work, by day and night', ar: 'أماكن سكن الناس وعملهم ليلاً ونهاراً' },
        handling: { en: 'Aggregated by area; no personal data', ar: 'مجمّعة حسب المنطقة، دون بيانات شخصية' } }
    ]
  };

  /* ================================================================ 3. USE CASES (one per focus area) */
  const USE_CASES = [
    { id: 'command', demo: 'command', icon: 'map',
      summary: { en: 'One live picture of the incident, the hazards on record and the conditions, with the commander’s decisions logged as they are made.', ar: 'صورة حية موحّدة للحادث والمخاطر المسجلة والظروف، مع تسجيل قرارات القائد لحظة اتخاذها.' },
      parts: {
        challenge: { en: 'Hazards, layout and weather sit in separate systems while the fire develops.', ar: 'المخاطر والمخطط والطقس موزعة على أنظمة منفصلة بينما يتطور الحريق.' },
        data: { en: 'Dispatch records, inspection records, building information, appliance positions and the weather feed.', ar: 'سجلات الإرسال وسجلات التفتيش ومعلومات المبنى ومواقع الآليات وبيانات الطقس.' },
        capability: { en: 'Brings the sources onto one site plan, follows the fire’s spread and flags hazards as the fire approaches them.', ar: 'يجمع المصادر على مخطط موقع واحد، ويتابع انتشار الحريق، وينبّه إلى المخاطر كلما اقترب الحريق منها.' },
        decision: { en: 'The incident commander sets the exclusion zone, the tactical mode and any public warning.', ar: 'يحدد قائد الحادث نطاق الإخلاء ونمط العمليات وأي تحذير للجمهور.' },
        outcome: { en: 'Earlier awareness of hazards, and a timed record of each command decision.', ar: 'إدراك أبكر للمخاطر، وسجل زمني لكل قرار قيادي.' }
      },
      limits: { en: 'The picture is only as current as its sources. Inspection records can be out of date, and a hazard not on record will not be flagged.', ar: 'لا تتجاوز حداثة الصورة حداثة مصادرها. فقد تكون سجلات التفتيش قديمة، ولن يُنبَّه إلى خطر غير مسجل.' } },
    { id: 'resources', demo: 'coverage', icon: 'route',
      summary: { en: 'The district’s cover while appliances are committed, and what each move-up option would restore.', ar: 'التغطية في المنطقة أثناء انشغال الآليات، وما يعيده كل خيار لإعادة التمركز.' },
      parts: {
        challenge: { en: 'Committing appliances to one incident leaves parts of the district beyond the target time.', ar: 'تخصيص الآليات لحادث واحد يترك أجزاء من المنطقة خارج الزمن المستهدف.' },
        data: { en: 'Appliance location and status, station positions, the road network, land use and historical demand.', ar: 'مواقع الآليات وحالتها، ومواقع المحطات، وشبكة الطرق، واستخدامات الأراضي، والطلب التاريخي.' },
        capability: { en: 'Estimates travel times across the district, shows the cover left, and compares move-up options.', ar: 'يقدّر أزمنة الوصول في أنحاء المنطقة، ويبيّن التغطية المتبقية، ويقارن خيارات إعادة التمركز.' },
        decision: { en: 'The duty officer chooses whether and how to move appliances, or to request mutual aid.', ar: 'يقرر الضابط المناوب ما إذا كان سينقل آليات وكيف، أو يطلب دعماً من جهة مجاورة.' },
        outcome: { en: 'Cover kept visible and managed during large incidents.', ar: 'تغطية واضحة ومُدارة أثناء الحوادث الكبيرة.' }
      },
      limits: { en: 'Travel times come from a simplified model of the roads and average speeds. Traffic, road works and crew availability can differ on the night.', ar: 'تأتي أزمنة الوصول من نموذج مبسّط للطرق ومتوسط السرعات، وقد تختلف حركة المرور وأعمال الطرق وجاهزية الطواقم في الواقع.' } },
    { id: 'response', demo: 'performance', icon: 'clock',
      summary: { en: 'Response times broken into their parts, by station and month, with patterns flagged for review.', ar: 'أزمنة الاستجابة مقسّمة إلى مكوناتها حسب المحطة والشهر، مع التنبيه إلى الأنماط للمراجعة.' },
      parts: {
        challenge: { en: 'A single total time cannot show whether a change comes from call handling, turnout or travel.', ar: 'لا يبيّن الزمن الإجمالي الواحد ما إذا كان التغيّر ناتجاً عن معالجة البلاغ أو زمن الخروج أو زمن الوصول.' },
        data: { en: 'Dispatch and appliance status records for twelve months, by station.', ar: 'سجلات الإرسال وحالة الآليات لاثني عشر شهراً، حسب المحطة.' },
        capability: { en: 'Separates the components, compares them with the target, and flags trends and outlying incidents.', ar: 'يفصل المكونات، ويقارنها بالمستهدف، وينبّه إلى الاتجاهات والحوادث الشاذة.' },
        decision: { en: 'The station manager decides which patterns to review and what the explanation is.', ar: 'يقرر مدير المحطة الأنماط التي تستحق المراجعة وما تفسيرها.' },
        outcome: { en: 'Improvement directed at the component that changed.', ar: 'توجيه التحسين نحو المكوّن الذي تغيّر.' }
      },
      limits: { en: 'Medians hide individual incidents, and recording practice affects every component. A flag is a question for the station, not a judgement on its crews.', ar: 'يُخفي الوسيط الحوادث الفردية، وتؤثر طريقة التسجيل في كل المكونات. والتنبيه سؤال للمحطة وليس حكماً على طواقمها.' } },
    { id: 'monitoring', demo: 'telemetry', icon: 'pulse',
      summary: { en: 'Fireground readings and crew air in one view, with alerts the commander answers.', ar: 'قراءات موقع الحريق وهواء الطواقم في عرض واحد، مع تنبيهات يرد عليها القائد.' },
      parts: {
        challenge: { en: 'Conditions inside change faster than radio reports can follow.', ar: 'تتغير الظروف في الداخل أسرع مما تستطيع البلاغات اللاسلكية متابعته.' },
        data: { en: 'Thermal imaging, gas monitors, radiant heat readings and breathing apparatus telemetry.', ar: 'التصوير الحراري وأجهزة رصد الغاز وقراءات الحرارة الإشعاعية وبيانات أجهزة التنفس.' },
        capability: { en: 'Tracks the readings over time and flags thresholds, rates of change, low air and missing data.', ar: 'يتابع القراءات عبر الزمن، وينبّه إلى تجاوز الحدود ومعدلات التغير وانخفاض الهواء والبيانات المفقودة.' },
        decision: { en: 'The incident commander decides whether crews withdraw or continue, and where to protect exposures.', ar: 'يقرر قائد الحادث انسحاب الطواقم أو استمرارها، ومواضع حماية المباني المجاورة.' },
        outcome: { en: 'Deteriorating conditions noticed earlier, and crew safety decisions recorded.', ar: 'ملاحظة تدهور الظروف مبكراً، وتسجيل قرارات سلامة الطواقم.' }
      },
      limits: { en: 'Sensors cover only where they are placed and can fail. The absence of an alert does not mean conditions are safe.', ar: 'لا تغطي الحساسات إلا مواضعها وقد تتعطل. وغياب التنبيه لا يعني أن الظروف آمنة.' } }
  ];

  /* ================================================================ 4. DECISION-SUPPORT SCENARIO (flow.js, 1000 × 560) */
  const SCENARIO = {
    id: 'warehouse-14', kind: 'synthetic',
    title: { en: 'FI-2291: from the call to the handover', ar: 'FI-2291: من البلاغ إلى التسليم' },
    scenario: { en: 'The training incident end to end: what the analytics flag at each stage, and the decisions that stay with the dispatcher and the incident commander.', ar: 'الحادث التدريبي من البداية إلى النهاية: ما تنبّه إليه التحليلات في كل مرحلة، والقرارات التي تبقى للمرسِل وقائد الحادث.' },
    zones: [
      { label: { en: 'Calls and records', ar: 'البلاغات والسجلات' }, tone: 'source', x: 30, y: 40, w: 180, h: 480 },
      { label: { en: 'Analytics and AI', ar: 'التحليلات والذكاء الاصطناعي' }, tone: 'ai', x: 240, y: 40, w: 370, h: 360 },
      { label: { en: 'Dispatcher and commander', ar: 'المرسِل والقائد' }, tone: 'human', x: 640, y: 40, w: 330, h: 440 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 240, y: 430, w: 370, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'siren', x: 120, y: 110, name: { en: 'Call and dispatch', ar: 'البلاغ والإرسال' }, sub: { en: 'Call · units · status', ar: 'البلاغ · الوحدات · الحالة' },
        role: { en: 'The call at 23:42, the units assigned and their status as they move.', ar: 'البلاغ عند 23:42، والوحدات المكلفة، وتغيّر حالتها أثناء التحرك.' } },
      { id: 's2', kind: 'source', icon: 'doc', x: 120, y: 250, name: { en: 'Records on file', ar: 'السجلات المحفوظة' }, sub: { en: 'Inspection · building', ar: 'التفتيش · المبنى' },
        role: { en: 'Inspection record IR-5512 and the building information for Warehouse 14.', ar: 'سجل التفتيش IR-5512 ومعلومات المبنى للمستودع 14.' } },
      { id: 's3', kind: 'source', icon: 'pulse', x: 120, y: 390, name: { en: 'Fireground readings', ar: 'قراءات موقع الحريق' }, sub: { en: 'Sensors · crews · weather', ar: 'الحساسات · الطواقم · الطقس' },
        role: { en: 'Thermal imaging, gas monitors, radiant heat, crew air and the weather feed.', ar: 'التصوير الحراري وأجهزة رصد الغاز والحرارة الإشعاعية وهواء الطواقم وبيانات الطقس.' } },
      { id: 'an1', kind: 'analytics', icon: 'route', x: 322, y: 110, name: { en: 'Cover model', ar: 'نموذج التغطية' }, sub: { en: 'Travel times', ar: 'أزمنة الوصول' },
        role: { en: 'Estimates the cover left across the district as appliances commit.', ar: 'يقدّر التغطية المتبقية في المنطقة كلما انشغلت آليات.' } },
      { id: 'an2', kind: 'analytics', icon: 'map', x: 322, y: 250, name: { en: 'Incident picture', ar: 'صورة الحادث' }, sub: { en: 'One site plan', ar: 'مخطط موقع واحد' },
        role: { en: 'Places the fire, the hazards, the units and the readings on one site plan.', ar: 'يضع الحريق والمخاطر والوحدات والقراءات على مخطط موقع واحد.' } },
      { id: 'ai1', kind: 'ai', icon: 'aispark', x: 528, y: 110, name: { en: 'Move-up options', ar: 'خيارات إعادة التمركز' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'Three options compared on the cover each would restore.', ar: 'ثلاثة خيارات تُقارن بحسب التغطية التي يعيدها كل منها.' } },
      { id: 'ai2', kind: 'ai', icon: 'aispark', x: 528, y: 330, name: { en: 'Hazard and condition alerts', ar: 'تنبيهات المخاطر والظروف' }, sub: { en: 'Thresholds · trends', ar: 'الحدود · الاتجاهات' },
        role: { en: 'The cylinder store, the smoke plume, roof temperature, radiant heat and a sensor offline.', ar: 'مخزن الأسطوانات وانتشار الدخان وحرارة السطح والحرارة الإشعاعية وحساس متوقف.' } },
      { id: 'h1', kind: 'human', icon: 'badge', x: 805, y: 110, name: { en: 'Dispatcher', ar: 'المرسِل' }, sub: { en: 'Cover decision', ar: 'قرار التغطية' },
        role: { en: 'Chooses whether and how to move appliances, or to request mutual aid.', ar: 'يقرر ما إذا كان سينقل آليات وكيف، أو يطلب دعماً من جهة مجاورة.' } },
      { id: 'h2', kind: 'human', icon: 'shield', x: 805, y: 250, name: { en: 'Incident commander', ar: 'قائد الحادث' }, sub: { en: 'Zone · mode · crews', ar: 'النطاق · النمط · الطواقم' },
        role: { en: 'Sets the exclusion zone and tactical mode, and decides on crew withdrawal and warnings.', ar: 'يحدد نطاق الإخلاء ونمط العمليات، ويقرر انسحاب الطواقم وإصدار التحذيرات.' } },
      { id: 'h3', kind: 'human', icon: 'badge', x: 805, y: 400, name: { en: 'Scene handover', ar: 'تسليم الموقع' }, sub: { en: 'To investigators', ar: 'إلى المحققين' },
        role: { en: 'The commander hands the scene to investigators with the log of what was seen and done.', ar: 'يسلّم القائد الموقع للمحققين مع سجل ما شوهد وما اتُّخذ من إجراءات.' } },
      { id: 'r1', kind: 'record', icon: 'list', x: 425, y: 485, name: { en: 'Incident log', ar: 'سجل الحادث' }, sub: { en: 'Timed and disclosable', ar: 'مؤقت وقابل للإفصاح' },
        role: { en: 'Every alert, the response to it and each decision, with times.', ar: 'كل تنبيه، والرد عليه، وكل قرار، مع أوقاتها.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an1', label: { en: 'Units committed', ar: 'آليات مشغولة' } },
      { id: 'e2', from: 'an1', to: 'ai1', label: { en: 'Gap in Sector F', ar: 'فجوة في القطاع F' } },
      { id: 'e3', from: 'ai1', to: 'h1', label: { en: 'Options presented', ar: 'عرض الخيارات' } },
      { id: 'e4', from: 's2', to: 'an2', label: { en: 'Hazards on file', ar: 'المخاطر المسجلة' } },
      { id: 'e5', from: 's3', to: 'an2' },
      { id: 'e6', from: 'an2', to: 'ai2', label: { en: 'Thresholds crossed', ar: 'تجاوز الحدود' } },
      { id: 'e7', from: 'ai2', to: 'h2', label: { en: 'Alerts presented', ar: 'عرض التنبيهات' } },
      { id: 'e8', from: 'h1', to: 'h2', label: { en: 'Cover arranged', ar: 'ترتيب التغطية' } },
      { id: 'e9', from: 'h2', to: 'h3', label: { en: 'Fire under control', ar: 'السيطرة على الحريق' } },
      { id: 'e10', from: 'h3', to: 'r1', label: { en: 'Handover and log', ar: 'التسليم والسجل' } },
      { id: 'e11', from: 'ai2', to: 'r1', label: { en: 'Logged', ar: 'تسجيل' } }
    ],
    steps: [
      { title: { en: 'The call comes in', ar: 'ورود البلاغ' },
        text: { en: 'At 23:42 a security guard reports smoke from Warehouse 14. Two engines from Station 4 are dispatched and the cover model updates.', ar: 'عند 23:42 يبلّغ حارس أمن عن دخان من المستودع 14، فتُرسل آليتان من المحطة 4 ويُحدَّث نموذج التغطية.' },
        nodes: ['s1', 'an1'], edges: ['e1'] },
      { title: { en: 'Cover options are compared', ar: 'مقارنة خيارات التغطية' },
        text: { en: 'With five appliances committed, parts of Sectors E and F fall outside the target time. The dispatcher compares three move-up options and chooses one.', ar: 'مع انشغال خمس آليات، تخرج أجزاء من القطاعين E وF عن الزمن المستهدف. فيقارن المرسِل ثلاثة خيارات لإعادة التمركز ويختار أحدها.' },
        nodes: ['an1', 'ai1', 'h1'], edges: ['e2', 'e3'] },
      { title: { en: 'The incident picture is built', ar: 'بناء صورة الحادث' },
        text: { en: 'The inspection record, building information, unit positions and the weather are placed on one site plan as crews arrive.', ar: 'يوضع سجل التفتيش ومعلومات المبنى ومواقع الوحدات وبيانات الطقس على مخطط موقع واحد مع وصول الطواقم.' },
        nodes: ['s2', 's3', 'an2'], edges: ['e4', 'e5'] },
      { title: { en: 'Hazards and conditions are flagged', ar: 'التنبيه إلى المخاطر والظروف' },
        text: { en: 'The fire nears the cylinder store, smoke heads for Harbour Road, and the roof temperature rises fast. The commander answers each alert.', ar: 'يقترب الحريق من مخزن الأسطوانات، ويتجه الدخان نحو طريق الميناء، وترتفع حرارة السطح بسرعة. ويرد القائد على كل تنبيه.' },
        nodes: ['an2', 'ai2', 'h2'], edges: ['e6', 'e7'] },
      { title: { en: 'The commander decides', ar: 'القائد يتخذ القرار' },
        text: { en: 'The commander sets the exclusion zone, decides the tactical mode and whether to withdraw interior crews. The system makes no command decision.', ar: 'يحدد القائد نطاق الإخلاء ويقرر نمط العمليات وما إذا كان سيسحب الطواقم الداخلية. ولا يتخذ النظام أي قرار قيادي.' },
        nodes: ['h1', 'h2'], edges: ['e8'] },
      { title: { en: 'The scene is handed over', ar: 'تسليم الموقع' },
        text: { en: 'Once the fire is under control, the scene passes to investigators with the timed log: this is where Fire Origin & Cause Investigation begins.', ar: 'بعد السيطرة على الحريق، يُسلَّم الموقع للمحققين مع السجل الزمني، ومن هنا يبدأ التحقيق في منشأ الحريق وسببه.' },
        nodes: ['h2', 'h3', 'r1'], edges: ['e9', 'e10'] },
      { title: { en: 'Everything is recorded', ar: 'تسجيل كل شيء' },
        text: { en: 'Every alert, the response to it and each decision are logged with times for the debrief, the investigation and any inquiry.', ar: 'يُسجَّل كل تنبيه والرد عليه وكل قرار مع أوقاتها، لاستخلاص الدروس وللتحقيق ولأي مساءلة.' },
        nodes: ['ai2', 'h3', 'r1'], edges: ['e10', 'e11'] }
    ],
    limitations: { en: 'A training scenario on a synthetic incident. Actual procedures, roles, thresholds and timings follow each service’s own standard operating procedures.', ar: 'سيناريو تدريبي على حادث افتراضي. وتتبع الإجراءات والأدوار والحدود والتوقيتات الفعلية إجراءات التشغيل القياسية لكل جهة.' }
  };

  /* ================================================================ 5. OUTCOMES (shifts and measures, no promised figures) */
  const OUTCOMES = {
    lead: { en: 'The change in practice the domain aims for, and how a service could measure it.', ar: 'التغيير المستهدف في الممارسة، وكيف يمكن للجهة قياسه.' },
    items: [
      { id: 'picture', icon: 'map',
        from: { en: 'Hazards pieced together over the radio', ar: 'تجميع المخاطر عبر البلاغات اللاسلكية' },
        to: { en: 'One picture of the incident, hazards and conditions from arrival', ar: 'صورة واحدة للحادث والمخاطر والظروف منذ الوصول' },
        measure: { en: 'Time from arrival to known site hazards briefed to crews', ar: 'الوقت من الوصول حتى إحاطة الطواقم بالمخاطر المعروفة في الموقع' } },
      { id: 'cover', icon: 'route',
        from: { en: 'Cover gaps noticed when the next call comes', ar: 'ملاحظة فجوات التغطية عند ورود البلاغ التالي' },
        to: { en: 'Cover kept visible and managed during large incidents', ar: 'تغطية واضحة ومُدارة أثناء الحوادث الكبيرة' },
        measure: { en: 'Share of the district within the target time during major incidents', ar: 'نسبة المنطقة ضمن الزمن المستهدف أثناء الحوادث الكبرى' } },
      { id: 'times', icon: 'clock',
        from: { en: 'Total response times reported once a year', ar: 'إعلان الأزمنة الإجمالية للاستجابة مرة في السنة' },
        to: { en: 'Components reviewed monthly, with changes traced to their cause', ar: 'مراجعة المكونات شهرياً وردّ التغيّرات إلى أسبابها' },
        measure: { en: 'Flags reviewed and explained within the month', ar: 'التنبيهات التي تمت مراجعتها وتفسيرها خلال الشهر' } },
      { id: 'safety', icon: 'shield',
        from: { en: 'Deterioration recognised from the outside', ar: 'إدراك التدهور من الخارج' },
        to: { en: 'Readings tracked, and crew safety decisions recorded with times', ar: 'متابعة القراءات وتسجيل قرارات سلامة الطواقم مع أوقاتها' },
        measure: { en: 'Time from a threshold alert to the commander’s recorded decision', ar: 'الوقت من تنبيه تجاوز الحد حتى قرار القائد المسجل' } }
    ],
    note: { en: 'Measures, baselines and targets are agreed with the participating services. None are claimed here.', ar: 'يُتفق على المؤشرات وخطوط الأساس والمستهدفات مع الجهات المشاركة، ولا يُدّعى أي منها هنا.' },
    preconditions: [
      { en: 'Inspection records and pre-incident plans kept current and linked to addresses', ar: 'تحديث سجلات التفتيش وخطط ما قبل الحوادث وربطها بالعناوين' },
      { en: 'Reliable time stamps for call handling, turnout and arrival', ar: 'أختام زمنية موثوقة لمعالجة البلاغ والخروج والوصول' },
      { en: 'Sensors and telemetry maintained, with crews trained in what alerts mean', ar: 'صيانة الحساسات وأنظمة البيانات، وتدريب الطواقم على دلالة التنبيهات' }
    ]
  };

  /* ================================================================ 6. RESPONSIBLE AI AND OVERSIGHT (domain-specific) */
  const OVERSIGHT = {
    lead: { en: 'The risks specific to emergency response, and the safeguard built into each use case.', ar: 'المخاطر الخاصة بالاستجابة للطوارئ، والضمانة المدمجة في كل حالة استخدام.' },
    items: [
      { id: 'automation', icon: 'alert', uses: ['command', 'monitoring'],
        risk: { en: 'Alerts followed without judgement, or ignored after false alarms', ar: 'اتباع التنبيهات دون تقدير، أو تجاهلها بعد إنذارات كاذبة' },
        safeguard: { en: 'Every alert shows its basis and the reading behind it, and needs the commander’s response. Thresholds are reviewed after incidents.', ar: 'يعرض كل تنبيه أساسه والقراءة التي استند إليها، ويتطلب رد القائد. وتُراجع الحدود بعد الحوادث.' } },
      { id: 'stale', icon: 'clock', uses: ['command'],
        risk: { en: 'Out-of-date records shown as current', ar: 'عرض سجلات قديمة كأنها حالية' },
        safeguard: { en: 'Records show their date, and those older than a year are flagged for verification on site.', ar: 'تعرض السجلات تاريخها، ويُنبَّه إلى ما يزيد عمره على سنة للتحقق منه ميدانياً.' } },
      { id: 'dropout', icon: 'pulse', uses: ['monitoring'],
        risk: { en: 'A missing reading taken as a safe one', ar: 'اعتبار القراءة المفقودة قراءة آمنة' },
        safeguard: { en: 'Sensor dropouts are alerts in their own right, and gaps stay visible on every chart.', ar: 'يُعد توقف الحساس تنبيهاً قائماً بذاته، وتبقى الفجوات ظاهرة على كل رسم بياني.' } },
      { id: 'fairness', icon: 'scale', uses: ['resources'],
        risk: { en: 'Cover weighted in a way that neglects some areas', ar: 'ترجيح التغطية بطريقة تُهمل بعض المناطق' },
        safeguard: { en: 'The weights behind the cover measure are shown and agreed by the service, and cover is reported area by area as well as overall.', ar: 'تُعرض الأوزان التي يقوم عليها مقياس التغطية وتعتمدها الجهة، وتُعرض التغطية لكل منطقة إلى جانب الإجمالي.' } },
      { id: 'performance', icon: 'users', uses: ['response'],
        risk: { en: 'Performance data used to blame individual crews', ar: 'استخدام بيانات الأداء لتحميل طواقم بعينها المسؤولية' },
        safeguard: { en: 'Flags go to the station for explanation first, with data quality shown alongside. Excluded incidents are counted and reported.', ar: 'تُحال التنبيهات إلى المحطة أولاً لتفسيرها، مع عرض جودة البيانات إلى جانبها. ويُحصى عدد الحوادث المستبعدة ويُفصح عنه.' } },
      { id: 'privacy', icon: 'lock', uses: ['monitoring'],
        risk: { en: 'Crew telemetry used beyond safety', ar: 'استخدام بيانات الطواقم لأغراض غير السلامة' },
        safeguard: { en: 'Crew data is used for safety during the incident; later access is limited, logged and agreed with staff representatives.', ar: 'تُستخدم بيانات الطواقم للسلامة أثناء الحادث، ويكون الوصول اللاحق إليها مقيّداً ومسجلاً ومتفقاً عليه مع ممثلي العاملين.' } },
      { id: 'log', icon: 'list', uses: ['command', 'resources', 'response', 'monitoring'],
        risk: { en: 'Decisions not traceable after the incident', ar: 'تعذّر تتبّع القرارات بعد الحادث' },
        safeguard: { en: 'Each suggestion, whether it was accepted or declined, and each decision are logged with times for the debrief and the investigation.', ar: 'يُسجَّل كل اقتراح، وقبوله أو رفضه، وكل قرار، مع أوقاتها، لاستخلاص الدروس وللتحقيق.' } }
    ]
  };

  /* ================================================================ STRINGS FOR THE DEMONSTRATIONS */
  const UI = {
    /* content labels naming who decides in this domain (commanders, dispatchers and service managers decide here) */
    kindDecision: { en: 'Command decision point', ar: 'نقطة قرار القيادة' },
    kindIndication: { en: 'AI indication · requires command verification', ar: 'مؤشر من الذكاء الاصطناعي · يتطلب تحقق القيادة' },
    minute: { en: '+{m} min', ar: '+{m} د' },
    clockAt: { en: '{t} on the clock', ar: 'الساعة {t}' },
    sitePlan: { en: 'Site plan of Warehouse 14 and its surroundings', ar: 'مخطط موقع المستودع 14 ومحيطه' },
    // command
    cmdTitle: { en: 'Incident picture', ar: 'صورة الحادث' },
    cmdTime: { en: 'Time since first arrival', ar: 'الوقت منذ وصول أول آلية' },
    layerFire: { en: 'Fire extent', ar: 'امتداد الحريق' },
    layerHazard: { en: 'Recorded hazard', ar: 'خطر مسجل' },
    layerUnit: { en: 'Appliance in attendance', ar: 'آلية في الموقع' },
    layerZone: { en: 'Exclusion zone', ar: 'نطاق الإخلاء' },
    layerHydrant: { en: 'Hydrant', ar: 'حنفية حريق' },
    wind: { en: 'Wind from the {from}, {kmh} km/h', ar: 'رياح من {from}، {kmh} كم/س' },
    unitsOn: { en: 'Appliances in attendance', ar: 'الآليات في الموقع' },
    unitsDue: { en: 'due at {t}', ar: 'تصل عند {t}' },
    alertsTitle: { en: 'Indications for the commander', ar: 'مؤشرات للقائد' },
    alertsNone: { en: 'No indication yet at this time. Move the time forward.', ar: 'لا مؤشرات بعد في هذا الوقت. قدّم الوقت.' },
    basis: { en: 'Basis: {b}', ar: 'الأساس: {b}' },
    decisionsTitle: { en: 'Commander’s decisions', ar: 'قرارات القائد' },
    zoneLabel: { en: 'Exclusion zone', ar: 'نطاق الإخلاء' },
    zoneNone: { en: 'None', ar: 'دون نطاق' },
    zoneM: { en: '{m} m', ar: '{m} م' },
    zoneSuggested: { en: 'Suggested: {m} m', ar: 'المقترح: {m} م' },
    modeLabel: { en: 'Tactical mode', ar: 'نمط العمليات' },
    logTitle: { en: 'Decision log', ar: 'سجل القرارات' },
    logEmpty: { en: 'No decision recorded yet.', ar: 'لم يُسجَّل أي قرار بعد.' },
    logZone: { en: 'Exclusion zone set to {z}', ar: 'تحديد نطاق الإخلاء: {z}' },
    logMode: { en: 'Tactical mode: {m}', ar: 'نمط العمليات: {m}' },
    logAnswer: { en: '{a}. Decision: {o}', ar: '{a}. القرار: {o}' },
    cmdNote: { en: 'The suggested zone comes from the service’s guidance; the commander may set a different one.', ar: 'النطاق المقترح مأخوذ من إرشادات الجهة، وللقائد أن يحدد نطاقاً مختلفاً.' },
    staleRecord: { en: 'Record 14 months old: verify on site', ar: 'سجل عمره 14 شهراً: يلزم التحقق ميدانياً' },
    // coverage
    covTitle: { en: 'District cover while committed', ar: 'التغطية في المنطقة أثناء الانشغال' },
    covTarget: { en: 'Share of the district reached within {m} minutes of dispatch', ar: 'نسبة المنطقة التي يمكن الوصول إليها خلال {m} دقائق من الإرسال' },
    covWeighted: { en: 'weighted by where people live and work', ar: 'مرجّحة بحسب أماكن سكن الناس وعملهم' },
    covBefore: { en: 'Before the incident', ar: 'قبل الحادث' },
    covNow: { en: 'With appliances committed', ar: 'مع انشغال الآليات' },
    covAfter: { en: 'With the selected option', ar: 'مع الخيار المحدد' },
    covBand1: { en: 'Within 5 min', ar: 'خلال 5 د' },
    covBand2: { en: '5 to 7 min', ar: 'من 5 إلى 7 د' },
    covBand3: { en: 'Over 7 min', ar: 'أكثر من 7 د' },
    stBusy: { en: 'Committed', ar: 'مشغولة' },
    stFree: { en: 'Available', ar: 'متاحة' },
    stations: { en: 'Stations and appliances', ar: 'المحطات والآليات' },
    stCount: { en: '{free} of {all} available', ar: '{free} من {all} متاحة' },
    optionsTitle: { en: 'Move-up options', ar: 'خيارات إعادة التمركز' },
    optSuggested: { en: 'Largest gain in cover', ar: 'أكبر زيادة في التغطية' },
    optGain: { en: '{d} points', ar: '{d} نقطة' },
    optWorst: { en: 'Worst sector: {s}, {p}', ar: 'أضعف قطاع: {s}، {p}' },
    choose: { en: 'Choose this option', ar: 'اختيار هذا الخيار' },
    chosen: { en: 'Chosen by the dispatcher: {o}', ar: 'اختيار المرسِل: {o}' },
    covGate: { en: 'Confirm the move-up', ar: 'تأكيد إعادة التمركز' },
    covGateWait: { en: 'Choose an option first, including “No move-up”', ar: 'اختر خياراً أولاً، بما في ذلك «دون نقل»' },
    covGateDone: { en: 'Move-up confirmed by the dispatcher: {o}. Crews notified.', ar: 'أكّد المرسِل إعادة التمركز: {o}، وأُبلغت الطواقم.' },
    sectorTable: { en: 'Cover by sector', ar: 'التغطية حسب القطاع' },
    covNote: { en: 'Travel times use a simplified road model at average speeds. Traffic and crew availability can differ.', ar: 'تعتمد أزمنة الوصول على نموذج طرق مبسّط بمتوسط السرعات، وقد تختلف حركة المرور وجاهزية الطواقم.' },
    // performance
    perfTitle: { en: 'Response time components', ar: 'مكونات زمن الاستجابة' },
    allStations: { en: 'All stations', ar: 'جميع المحطات' },
    stShort: { en: 'Station {n}', ar: 'المحطة {n}' },
    compHandling: { en: 'Call handling', ar: 'معالجة البلاغ' },
    compTurnout: { en: 'Turnout', ar: 'الخروج' },
    compTravel: { en: 'Travel', ar: 'الوصول' },
    target: { en: 'Target {m} min (illustrative)', ar: 'المستهدف {m} د (توضيحي)' },
    median: { en: 'Median total', ar: 'الوسيط الإجمالي' },
    monthsOver: { en: 'Months over target', ar: 'أشهر فوق المستهدف' },
    calls: { en: 'Incidents', ar: 'الحوادث' },
    monthDetail: { en: '{m}: {h} + {o} + {v} = {t} min', ar: '{m}: {h} + {o} + {v} = {t} د' },
    flagsTitle: { en: 'Patterns flagged', ar: 'أنماط مُنبَّه إليها' },
    review: { en: 'Review with the station', ar: 'المراجعة مع المحطة' },
    noAction: { en: 'No action', ar: 'دون إجراء' },
    reviewSet: { en: 'Review requested by the station manager', ar: 'طلب مدير المحطة المراجعة' },
    noActionSet: { en: 'No action, decided by the station manager', ar: 'دون إجراء، بقرار مدير المحطة' },
    outliersTitle: { en: 'Outlying incidents', ar: 'حوادث شاذة' },
    outlierKeep: { en: 'Keep', ar: 'إبقاء' },
    outlierExplain: { en: 'Explained', ar: 'مفسَّرة' },
    outlierData: { en: 'Data error', ar: 'خطأ بيانات' },
    quality: { en: '{p} of incidents excluded for missing time stamps; they are counted here, not dropped.', ar: 'استُبعدت {p} من الحوادث لنقص الأختام الزمنية، وهي محسوبة هنا ولم تُحذف.' },
    perfNote: { en: 'A flag is a question for the station, not a judgement on its crews.', ar: 'التنبيه سؤال للمحطة وليس حكماً على طواقمها.' },
    reviewed: { en: '{n} of {all} patterns decided', ar: 'تم البت في {n} من {all} أنماط' },
    // telemetry
    telTitle: { en: 'Fireground monitoring', ar: 'رصد موقع الحريق' },
    serRoof: { en: 'Roof temperature', ar: 'حرارة السطح' },
    serRadiant: { en: 'Radiant heat on Warehouse 15', ar: 'الحرارة الإشعاعية على المستودع 15' },
    serCo: { en: 'Carbon monoxide at Side C', ar: 'أول أكسيد الكربون عند الجانب C' },
    threshold: { en: 'Alert level {v}', ar: 'حد التنبيه {v}' },
    noData: { en: 'No data', ar: 'لا بيانات' },
    crewsTitle: { en: 'Breathing apparatus crews', ar: 'طواقم أجهزة التنفس' },
    crewInside: { en: 'Inside, {m} min of air left', ar: 'في الداخل، يتبقى {m} د من الهواء' },
    crewLow: { en: 'Return now: {m} min left', ar: 'العودة فوراً: يتبقى {m} د' },
    crewOut: { en: 'Withdrawn, out at +{m} min', ar: 'انسحب، خرج عند +{m} د' },
    crewLeaving: { en: 'Withdrawing', ar: 'قيد الانسحاب' },
    crewNotIn: { en: 'Not yet committed', ar: 'لم يدخل بعد' },
    crewDone: { en: 'Out, cylinder change', ar: 'خرج لتبديل الأسطوانة' },
    telAlerts: { en: 'Alerts', ar: 'التنبيهات' },
    telNone: { en: 'No alert at this time. The absence of an alert does not mean conditions are safe.', ar: 'لا تنبيه في هذا الوقت. وغياب التنبيه لا يعني أن الظروف آمنة.' },
    respondBy: { en: 'For the incident commander', ar: 'لقائد الحادث' },
    answered: { en: 'Commander’s decision at +{m} min: {o}', ar: 'قرار القائد عند +{m} د: {o}' },
    pending: { en: 'Awaiting the commander’s response', ar: 'بانتظار رد القائد' },
    telNote: { en: 'Thresholds here are illustrative. Each service sets its own, and conditions of this kind call for the commander’s judgement, not an automatic withdrawal.', ar: 'الحدود هنا توضيحية، وتحدد كل جهة حدودها. وتتطلب ظروف كهذه تقدير القائد، لا انسحاباً تلقائياً.' },
    rate: { en: '{r} per minute', ar: '{r} في الدقيقة' },
    covWeight: { en: 'Cover measure', ar: 'مقياس التغطية' },
    weightPop: { en: 'Weighted by people', ar: 'مرجّح بالسكان' },
    weightArea: { en: 'Equal area', ar: 'مساحة متساوية' },
    weightNote: { en: 'Weights: towers and old town 3, residential, mixed and commercial 2, industrial and port 1. The weighting is the service’s choice, not the model’s.', ar: 'الأوزان: الأبراج والمنطقة القديمة 3، والسكني والمختلط والتجاري 2، والصناعي والميناء 1. والترجيح خيار الجهة وليس النموذج.' },
    offline: { en: 'Off the run', ar: 'خارج الخدمة' },
    standby: { en: 'Standby point', ar: 'نقطة تمركز' },
    inPosition: { en: 'In position in about {m} min', ar: 'في الموقع خلال {m} د تقريباً' },
    incident: { en: 'Incident FI-2291', ar: 'الحادث FI-2291' },
    perfGate: { en: 'Close the monthly review', ar: 'إغلاق المراجعة الشهرية' },
    perfGateWait: { en: 'Decide every flagged pattern first', ar: 'يجب البت في كل نمط مُنبَّه إليه أولاً' },
    perfGateDone: { en: 'Monthly review closed by the station manager. Decisions logged.', ar: 'أغلق مدير المحطة المراجعة الشهرية، وسُجّلت القرارات.' },
    avgNote: { en: 'All stations: average of station medians, weighted by incidents.', ar: 'جميع المحطات: متوسط وسيط المحطات مرجّحاً بعدد الحوادث.' },
    showStation: { en: 'Show station', ar: 'عرض المحطة' },
    colIncident: { en: 'Incident', ar: 'الحادث' },
    colStation: { en: 'Station', ar: 'المحطة' },
    colTotal: { en: 'Total', ar: 'الإجمالي' },
    colReason: { en: 'Recorded reason', ar: 'السبب المسجل' },
    colDecision: { en: 'Decision', ar: 'القرار' },
    noOutliers: { en: 'No outlying incident for this station.', ar: 'لا حوادث شاذة لهذه المحطة.' },
    telLog: { en: 'Safety decisions', ar: 'قرارات السلامة' },
    distLpg: { en: 'Fire to cylinder store: about {m} m', ar: 'المسافة بين الحريق ومخزن الأسطوانات: نحو {m} م' },
    plume: { en: 'Smoke plume', ar: 'سحابة الدخان' }
  };

  return {
    schema: 'fain.domain/1', id: 'emergency-response', version: 'FAIN_EMERGENCY_RESPONSE_D1', status: 'draft', reviewed: '2026-12-06',
    case: 'fi-2291', references: ['nfpa-1710'],
    challenges: CHALLENGES, evidence: EVIDENCE, useCases: USE_CASES, scenario: SCENARIO,
    outcomes: OUTCOMES, oversight: OVERSIGHT, ui: UI
  };
});
