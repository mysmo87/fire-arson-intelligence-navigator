'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN 06, FIRE PREVENTION & RISK ASSESSMENT
   Phase 2 content. Internal status: awaiting subject matter expert validation (not shown to visitors).

   Contents (the six sections of every domain page):
     challenges   four operational challenges
     evidence     the data sources, how each is handled, and which use cases use it
     useCases     one use case per focus area, in the five-part structure, each with a live
                  demonstration (demos/prevention-risk.js) on the synthetic case
     scenario     the decision-support scenario, a workflow for the shared engine (flow.js)
     outcomes     shifts in practice and the measures a service can track (no promised figures)
     oversight    domain-specific risks and safeguards, on top of the six principles

   The case is entirely synthetic: the 2027 risk-based inspection programme for 44
   premises in the shared synthetic district (cases/rp-2027.js). No real building, owner,
   address or record. It is shared by all four demonstrations and the scenario.

   Roles: the planner (prevention planning officer) sets the programme focus, changes and
   approves the weekly programme and chooses campaigns; the inspector checks records on site
   and sets a building's risk category. The model only scores, flags and suggests.

   Method reference: NFPA 1730, the standard on the organisation and deployment of fire
   prevention inspection and code enforcement (risk-based inspection frequency, inspection
   programmes and community risk reduction).
   ===================================================================== */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  else { root.FAIN_DOMAIN_CONTENT = root.FAIN_DOMAIN_CONTENT || {}; root.FAIN_DOMAIN_CONTENT[C.id] = C; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================================================================ 1. OPERATIONAL CHALLENGES */
  const CHALLENGES = {
    lead: { en: 'Prevention work decides where scarce inspection time goes, on records that are rarely complete and benefits that are hard to see.', ar: 'تحدد أعمال الوقاية وجهة وقت التفتيش المحدود، استناداً إلى سجلات نادراً ما تكون مكتملة، وفوائد يصعب إظهارها.' },
    items: [
      { id: 'capacity', icon: 'target',
        title: { en: 'Inspection capacity is finite', ar: 'الطاقة الاستيعابية للتفتيش محدودة' },
        text: { en: 'A service can inspect only part of its premises each year. Where inspectors go is itself a risk decision, and is often set by habit, the rota, complaints or the last serious fire.', ar: 'لا تستطيع الجهة تفتيش سوى جزء من منشآتها كل عام. واختيار وجهة المفتشين قرار مخاطر بحد ذاته، وكثيراً ما تحدده العادة أو جدول المناوبات أو الشكاوى أو آخر حريق كبير.' },
        stake: { en: 'A visit spent on low-risk premises is a visit not made where a fire is more likely.', ar: 'كل زيارة تُصرف على منشأة منخفضة المخاطر زيارة لا تُجرى حيث يكون الحريق أرجح.' } },
      { id: 'records', icon: 'data',
        title: { en: 'Building data is incomplete and stale', ar: 'بيانات المباني غير مكتملة ومتقادمة' },
        text: { en: 'Registers, inspection findings, maintenance certificates and licences sit in different systems and age at different rates. Changes of use, subdivision and impaired systems often go unrecorded.', ar: 'تتوزع سجلات المباني ونتائج التفتيش وشهادات الصيانة والرخص على أنظمة مختلفة، وتتقادم بوتيرة متفاوتة. وكثيراً ما لا تُسجَّل تغييرات الاستخدام وتقسيم الوحدات وتعطّل الأنظمة.' },
        stake: { en: 'A score is only as current as the oldest record behind it.', ar: 'الدرجة لا تكون أحدث من أقدم سجل تستند إليه.' } },
      { id: 'visibility', icon: 'search',
        title: { en: 'Risk concentrates where it is least visible', ar: 'المخاطر تتركز حيث تكون أقل ظهوراً' },
        text: { en: 'Premises that are rarely inspected and where occupants seldom report, such as labour accommodation or subdivided old buildings, produce fewer records. Models trained on past records can mistake silence for safety.', ar: 'المنشآت التي نادراً ما تُفتَّش ونادراً ما يبلّغ شاغلوها، مثل مساكن العمال والمباني القديمة المقسَّمة، تُنتج سجلات أقل. والنماذج المدرَّبة على السجلات السابقة قد تحسب الصمت أماناً.' },
        stake: { en: 'Under-recorded premises can be ranked low exactly where risk is highest.', ar: 'قد تأتي المنشآت قليلة السجلات في مرتبة منخفضة حيث تكون المخاطر في أعلاها.' } },
      { id: 'benefits', icon: 'pulse',
        title: { en: 'Prevention benefits are hard to show', ar: 'فوائد الوقاية يصعب إثباتها' },
        text: { en: 'A fire that does not happen leaves no record. Without baselines and comparison areas, the effect of inspections and campaigns cannot be separated from chance, seasons or trends.', ar: 'الحريق الذي لا يقع لا يترك سجلاً. ودون خطوط أساس ومناطق للمقارنة، لا يمكن فصل أثر التفتيش والحملات عن المصادفة أو المواسم أو الاتجاهات العامة.' },
        stake: { en: 'Without evidence of effect, prevention loses resources to response.', ar: 'دون دليل على الأثر، تخسر الوقاية مواردها لصالح الاستجابة.' } }
    ]
  };

  /* ================================================================ 2. DATA AND EVIDENCE SOURCES */
  const EVIDENCE = {
    lead: { en: 'What risk assessment draws on, how each source is handled, and which use cases use it. In the demonstrations every source is synthetic.', ar: 'ما يعتمد عليه تقييم المخاطر، وكيفية التعامل مع كل مصدر، وحالات الاستخدام التي تستفيد منه. وجميع المصادر في العروض التوضيحية افتراضية.' },
    rows: [
      { id: 'register', source: 'building-records', icon: 'building', uses: ['predictive', 'profile'],
        name: { en: 'Building register', ar: 'سجل المباني' },
        gives: { en: 'Use, storeys, year built, construction, occupancy at night', ar: 'الاستخدام وعدد الطوابق وسنة الإنشاء ونوع البناء والإشغال ليلاً' },
        handling: { en: 'Every field keeps its date; entries past their refresh interval are flagged', ar: 'يحتفظ كل حقل بتاريخه، ويُنبَّه إلى القيود التي تجاوزت مدة تحديثها' } },
      { id: 'inspections', source: 'inspection-records', icon: 'badge', uses: ['predictive', 'profile', 'prioritise'],
        name: { en: 'Inspection findings, defects and complaints', ar: 'نتائج التفتيش والمخالفات والشكاوى' },
        gives: { en: 'Last inspection and outcome, open defects, notices, complaints, statutory due dates', ar: 'آخر تفتيش ونتيجته، والمخالفات المفتوحة، والإنذارات، والشكاوى، ومواعيد التفتيش الإلزامي' },
        handling: { en: 'The inspector’s findings; corrections are logged and the original is kept', ar: 'نتائج المفتش، وتُسجَّل التصحيحات مع الاحتفاظ بالأصل' } },
      { id: 'systems', source: 'building-systems', icon: 'siren', uses: ['predictive', 'profile'],
        name: { en: 'Alarm monitoring and system certificates', ar: 'مراقبة الإنذار وشهادات الأنظمة' },
        gives: { en: 'Sprinkler and detection type, fault and impairment signals, maintenance certificates', ar: 'نوع المرشات وأنظمة الكشف، وإشارات الأعطال والتعطّل، وشهادات الصيانة' },
        handling: { en: 'Certificate date checked against the 12-month maintenance cycle', ar: 'يُقارن تاريخ الشهادة بدورة الصيانة البالغة 12 شهراً' } },
      { id: 'incidents', source: 'incident-records', icon: 'ledger', uses: ['predictive', 'history'],
        name: { en: 'Incident records, three years', ar: 'سجلات الحوادث لثلاث سنوات' },
        gives: { en: 'Fires by month, cause, sector, setting and time of day', ar: 'الحرائق بحسب الشهر والسبب والقطاع ومكان الحدوث ووقته' },
        handling: { en: 'Aggregated for analysis; causes as classified by investigators, not re-classified', ar: 'تُجمَّع لأغراض التحليل، وتُعتمد الأسباب كما صنّفها المحققون دون إعادة تصنيف' } },
      { id: 'calls', source: 'dispatch', icon: 'siren', uses: ['history'],
        name: { en: 'Emergency call records', ar: 'سجلات بلاغات الطوارئ' },
        gives: { en: 'Small fires attended without a full investigation report', ar: 'الحرائق الصغيرة التي جرت الاستجابة لها دون تقرير تحقيق كامل' },
        handling: { en: 'Personal details removed before analysis', ar: 'تُحذف البيانات الشخصية قبل التحليل' } },
      { id: 'landuse', source: 'land-use', icon: 'map', uses: ['predictive', 'prioritise'],
        name: { en: 'Land use and occupancy data', ar: 'بيانات استخدامات الأراضي والإشغال' },
        gives: { en: 'Premises and population by sector, sleeping occupancy, changes of use', ar: 'المنشآت والسكان بحسب القطاع، والإشغال للمبيت، وتغييرات الاستخدام' },
        handling: { en: 'Aggregated; no individual-level data', ar: 'بيانات مجمّعة دون بيانات على مستوى الأفراد' } },
      { id: 'weather', source: 'weather', icon: 'horizon', uses: ['history'],
        name: { en: 'Weather data', ar: 'بيانات الطقس' },
        gives: { en: 'Temperatures behind the summer electrical peak', ar: 'درجات الحرارة المرتبطة بالذروة الصيفية للحرائق الكهربائية' },
        handling: { en: 'Context for patterns, not a model input', ar: 'سياق لقراءة الأنماط، وليست مدخلاً للنموذج' } },
      { id: 'standards', source: 'reference', icon: 'openbook', uses: ['prioritise', 'profile'],
        name: { en: 'Inspection frequencies and procedures', ar: 'دورية التفتيش وإجراءاته' },
        gives: { en: 'Statutory intervals by occupancy type and the inspection procedure', ar: 'الفترات الإلزامية بحسب نوع الإشغال وإجراءات التفتيش' },
        handling: { en: 'Controlled versions with an owner and a review date (NFPA 1730 aligned)', ar: 'نسخ مضبوطة لها مالك وتاريخ مراجعة (بما يتوافق مع NFPA 1730)' } }
    ]
  };

  /* ================================================================ 3. USE CASES (one per focus area) */
  const USE_CASES = [
    { id: 'predictive', demo: 'riskmap', icon: 'map',
      summary: { en: 'A district map of risk scores, with the risk factors behind each score, its calibration and the limits of the data.', ar: 'خريطة لدرجات المخاطر في المنطقة، مع العوامل وراء كل درجة، ومعايرتها، وحدود البيانات.' },
      parts: {
        challenge: { en: 'Inspection effort follows habit and the last serious fire more than a consistent view of risk.', ar: 'يتبع جهد التفتيش العادة وآخر حريق كبير أكثر مما يتبع رؤية متسقة للمخاطر.' },
        data: { en: 'Building register, inspection findings, system status, incident history and complaints for the premises pool.', ar: 'سجل المباني ونتائج التفتيش وحالة الأنظمة وسجل الحوادث والشكاوى لمنشآت البرنامج.' },
        capability: { en: 'Scores each building from 0 to 100 as a baseline plus risk factor contributions that add up exactly, shows calibration and flags low data confidence.', ar: 'يمنح كل مبنى درجة من 0 إلى 100 تتكون من خط أساس ومساهمات عوامل تُجمع بدقة، ويعرض المعايرة، وينبّه إلى انخفاض موثوقية البيانات.' },
        decision: { en: 'The planner decides the programme focus: which risk bands and occupancy types are in scope, with a recorded rationale.', ar: 'يقرر مسؤول التخطيط تركيز البرنامج: فئات المخاطر وأنواع الإشغال المشمولة، مع تسجيل المبررات.' },
        outcome: { en: 'A programme focus that is explicit, explainable and recorded.', ar: 'تركيز للبرنامج واضح وقابل للتفسير ومسجَّل.' }
      },
      limits: { en: 'A score ranks premises by recorded risk factors. It does not predict a fire in a given building, and it learns from where incidents were recorded and inspections took place.', ar: 'ترتّب الدرجة المنشآت بحسب عوامل المخاطر المسجّلة، ولا تتنبأ بوقوع حريق في مبنى بعينه، وهي تتعلم من الأماكن التي سُجّلت فيها الحوادث وأُجري فيها التفتيش.' } },
    { id: 'profile', demo: 'profile', icon: 'building',
      summary: { en: 'One building’s profile: attributes, systems, history, the risk factors behind its score and the age of every record.', ar: 'ملف مبنى واحد: خصائصه وأنظمته وسجله وعوامل درجته وعمر كل سجل.' },
      parts: {
        challenge: { en: 'Records about a building disagree or are out of date, and nobody sees which ones drive its risk rating.', ar: 'تتعارض سجلات المبنى أو تتقادم، ولا يرى أحد أيها يحدد تصنيف مخاطره.' },
        data: { en: 'Register entry, protection systems and certificates, inspection history, licences, incidents and complaints, each with its date.', ar: 'قيد السجل وأنظمة الحماية وشهاداتها وسجل التفتيش والرخص والحوادث والشكاوى، ولكل منها تاريخه.' },
        capability: { en: 'Shows each risk factor’s contribution, flags stale or conflicting records, and re-scores when a record is corrected.', ar: 'يعرض مساهمة كل عامل، وينبّه إلى السجلات المتقادمة أو المتعارضة، ويعيد احتساب الدرجة عند تصحيح السجل.' },
        decision: { en: 'The inspector confirms or corrects each flagged record and may set a different risk category, with a mandatory reason that is logged.', ar: 'يؤكد المفتش كل سجل مُنبَّه إليه أو يصححه، وله أن يحدد فئة مخاطر مختلفة مع سبب إلزامي يُسجَّل.' },
        outcome: { en: 'Records corrected at the source, and every override explained.', ar: 'سجلات مصحّحة من مصدرها، وتعليل كل تجاوز.' }
      },
      limits: { en: 'The profile is only as good as its records. A corrected record changes the indication, not the conditions on site; only the inspection establishes those.', ar: 'الملف لا يكون أفضل من سجلاته. وتصحيح السجل يغيّر المؤشر لا الظروف في الموقع، فالتفتيش وحده يثبت تلك الظروف.' } },
    { id: 'prioritise', demo: 'inspections', icon: 'list',
      summary: { en: 'A suggested inspection week within capacity, with reasons, and checks on high-risk coverage, statutory dues and spread across sectors.', ar: 'أسبوع تفتيش مقترح ضمن الطاقة الاستيعابية مع أسبابه، وفحوص لشمول المنشآت عالية المخاطر ومواعيد التفتيش الإلزامي والتوزيع على القطاعات.' },
      parts: {
        challenge: { en: 'Weekly programmes are built by hand, and statutory dues, risk and fairness pull in different directions.', ar: 'تُعدّ البرامج الأسبوعية يدوياً، وتتجاذب مواعيد التفتيش الإلزامي والمخاطر والإنصاف في اتجاهات مختلفة.' },
        data: { en: 'Risk scores, statutory due dates, inspection capacity, data confidence and the sector of each building.', ar: 'درجات المخاطر ومواعيد التفتيش الإلزامي والطاقة الاستيعابية وموثوقية البيانات وقطاع كل مبنى.' },
        capability: { en: 'Suggests a week ordered by score and due date with reasons, and checks high-risk coverage, overdue statutory inspections and the spread across sectors.', ar: 'يقترح أسبوعاً مرتّباً بحسب الدرجة وتاريخ الاستحقاق مع الأسباب، ويفحص شمول المنشآت عالية المخاطر وعمليات التفتيش الإلزامي المتأخرة والتوزيع على القطاعات.' },
        decision: { en: 'The planner adds or removes buildings with a justification and approves the week’s programme.', ar: 'يضيف مسؤول التخطيط مباني أو يزيلها مع التعليل، ويعتمد برنامج الأسبوع.' },
        outcome: { en: 'A weekly programme that fits capacity, with every change and trade-off on record.', ar: 'برنامج أسبوعي يناسب الطاقة الاستيعابية، مع تسجيل كل تعديل وكل موازنة.' }
      },
      limits: { en: 'The suggestion orders by score and due date only. It does not know about access, staff skills, partner visits or local knowledge; the planner does.', ar: 'يرتّب الاقتراح بحسب الدرجة وتاريخ الاستحقاق فقط، ولا يعرف شيئاً عن إمكانية الدخول ومهارات الموظفين وزيارات الجهات الشريكة والمعرفة المحلية، وهي أمور يعرفها مسؤول التخطيط.' } },
    { id: 'history', demo: 'history', icon: 'pulse',
      summary: { en: 'Three years of incidents by month, cause and sector, with patterns flagged for campaign planning.', ar: 'حوادث ثلاث سنوات بحسب الشهر والسبب والقطاع، مع التنبيه إلى الأنماط لتخطيط الحملات.' },
      parts: {
        challenge: { en: 'Campaigns are chosen by impression, and their effect is rarely measured against a baseline.', ar: 'تُختار الحملات بالانطباع، ونادراً ما يُقاس أثرها مقارنةً بخط أساس.' },
        data: { en: 'Incident records with cause, sector, setting and time of day, small fires from call records, and weather.', ar: 'سجلات الحوادث بالسبب والقطاع ومكان الحدوث ووقته، والحرائق الصغيرة من سجلات البلاغات، وبيانات الطقس.' },
        capability: { en: 'Shows incidents by month or sector and cause, the yearly trend and the profile of any cell, and flags recurring patterns.', ar: 'يعرض الحوادث بحسب الشهر أو القطاع والسبب، والاتجاه السنوي، وتفاصيل أي خانة، وينبّه إلى الأنماط المتكررة.' },
        decision: { en: 'The planner chooses campaign themes and target areas, and records the baseline to evaluate them against.', ar: 'يختار مسؤول التخطيط موضوعات الحملات والمناطق المستهدفة، ويدوّن خط الأساس الذي يُقيَّم أثرها مقارنةً به.' },
        outcome: { en: 'Campaigns aimed at recorded patterns, with a baseline to show their effect.', ar: 'حملات موجّهة إلى أنماط مسجّلة، مع خط أساس لإظهار أثرها.' }
      },
      limits: { en: 'Patterns describe recorded incidents in the past. Correlation is not cause, and changes in recording can look like changes in fires.', ar: 'تصف الأنماط حوادث سُجّلت في الماضي. والارتباط ليس سببية، وقد تبدو التغييرات في التسجيل كأنها تغييرات في الحرائق.' } }
  ];

  /* ================================================================ 4. DECISION-SUPPORT SCENARIO (flow.js, 1000 × 560) */
  const SCENARIO = {
    id: 'rp-2027', kind: 'synthetic',
    title: { en: 'RP-2027: from risk scores to an approved inspection week', ar: 'RP-2027: من درجات المخاطر إلى أسبوع تفتيش معتمد' },
    scenario: { en: 'The 2027 programme end to end: what the analytics score, flag and suggest, and the decisions only the inspector and the planner take.', ar: 'برنامج 2027 من البداية إلى النهاية: ما تحتسبه التحليلات وتنبّه إليه وتقترحه، والقرارات التي يتخذها المفتش ومسؤول التخطيط وحدهما.' },
    zones: [
      { label: { en: 'Records', ar: 'السجلات' }, tone: 'source', x: 30, y: 40, w: 180, h: 480 },
      { label: { en: 'Analytics and AI', ar: 'التحليلات والذكاء الاصطناعي' }, tone: 'ai', x: 240, y: 40, w: 370, h: 360 },
      { label: { en: 'Inspector and planner', ar: 'المفتش ومسؤول التخطيط' }, tone: 'human', x: 640, y: 40, w: 330, h: 440 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 240, y: 430, w: 370, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'building', x: 120, y: 110, name: { en: 'Building records', ar: 'سجلات المباني' }, sub: { en: 'Register · findings · systems', ar: 'السجل · النتائج · الأنظمة' },
        role: { en: 'Register entries, inspection findings, system certificates and licences for the 44 premises, each with its date.', ar: 'قيود السجل ونتائج التفتيش وشهادات الأنظمة والرخص للمنشآت الـ 44، ولكل منها تاريخه.' } },
      { id: 's2', kind: 'source', icon: 'ledger', x: 120, y: 250, name: { en: 'Incident records', ar: 'سجلات الحوادث' }, sub: { en: 'Three years · cause · sector', ar: 'ثلاث سنوات · السبب · القطاع' },
        role: { en: 'Fires from December 2023 to November 2026, by month, cause, sector, setting and time of day.', ar: 'الحرائق من ديسمبر 2023 إلى نوفمبر 2026، بحسب الشهر والسبب والقطاع ومكان الحدوث ووقته.' } },
      { id: 's3', kind: 'source', icon: 'map', x: 120, y: 390, name: { en: 'Due dates and occupancy', ar: 'مواعيد الاستحقاق والإشغال' }, sub: { en: 'Statutory intervals · land use', ar: 'الفترات الإلزامية · استخدامات الأراضي' },
        role: { en: 'Statutory inspection intervals by occupancy type, and land use and occupancy by sector.', ar: 'فترات التفتيش الإلزامي بحسب نوع الإشغال، واستخدامات الأراضي والإشغال بحسب القطاع.' } },
      { id: 'an1', kind: 'analytics', icon: 'cpu', x: 322, y: 110, name: { en: 'Risk model', ar: 'نموذج المخاطر' }, sub: { en: 'Baseline plus risk factors', ar: 'خط الأساس والعوامل' },
        role: { en: 'Scores each building as a baseline plus risk factor contributions, and dates every record behind the score.', ar: 'يمنح كل مبنى درجة من خط الأساس ومساهمات العوامل، ويؤرّخ كل سجل تستند إليه الدرجة.' } },
      { id: 'an2', kind: 'analytics', icon: 'list', x: 322, y: 250, name: { en: 'Prioritisation', ar: 'ترتيب الأولويات' }, sub: { en: 'Capacity · due dates · spread', ar: 'الطاقة · الاستحقاق · التوزيع' },
        role: { en: 'Orders the week by score and due date within capacity, and runs the coverage, statutory and sector checks.', ar: 'يرتّب الأسبوع بحسب الدرجة وتاريخ الاستحقاق ضمن الطاقة الاستيعابية، ويجري فحوص الشمول والتفتيش الإلزامي والتوزيع على القطاعات.' } },
      { id: 'ai1', kind: 'ai', icon: 'aispark', x: 528, y: 110, name: { en: 'Scores and data flags', ar: 'الدرجات وتنبيهات البيانات' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'Scores with their risk factors, stale and conflicting records flagged, and the calibration of the model.', ar: 'الدرجات مع عواملها، والتنبيه إلى السجلات المتقادمة والمتعارضة، ومعايرة النموذج.' } },
      { id: 'ai2', kind: 'ai', icon: 'aispark', x: 528, y: 330, name: { en: 'Suggested week and checks', ar: 'الأسبوع المقترح والفحوص' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'A suggested list for the week with reasons, and checks on high-risk coverage, statutory dues and spread across sectors.', ar: 'قائمة مقترحة للأسبوع مع الأسباب، وفحوص لشمول المنشآت عالية المخاطر ومواعيد التفتيش الإلزامي والتوزيع على القطاعات.' } },
      { id: 'h1', kind: 'human', icon: 'badge', x: 805, y: 110, name: { en: 'Records checked', ar: 'التحقق من السجلات' }, sub: { en: 'Inspector', ar: 'المفتش' },
        role: { en: 'The inspector confirms or corrects flagged records and may set a different risk category, with a written reason.', ar: 'يؤكد المفتش السجلات المُنبَّه إليها أو يصححها، وله أن يحدد فئة مخاطر مختلفة مع سبب مكتوب.' } },
      { id: 'h2', kind: 'human', icon: 'target', x: 805, y: 250, name: { en: 'Focus and week reviewed', ar: 'مراجعة التركيز والأسبوع' }, sub: { en: 'Planner', ar: 'مسؤول التخطيط' },
        role: { en: 'The planner sets the programme focus and capacity, reviews the suggested week and makes changes with reasons.', ar: 'يحدد مسؤول التخطيط تركيز البرنامج والطاقة الاستيعابية، ويراجع الأسبوع المقترح ويجري التعديلات مع أسبابها.' } },
      { id: 'h3', kind: 'human', icon: 'badge', x: 805, y: 400, name: { en: 'Week approved', ar: 'اعتماد الأسبوع' }, sub: { en: 'Planner', ar: 'مسؤول التخطيط' },
        role: { en: 'The planner approves the week’s programme once it fits capacity and every change has a reason.', ar: 'يعتمد مسؤول التخطيط برنامج الأسبوع متى ناسب الطاقة الاستيعابية وكان لكل تعديل سببه.' } },
      { id: 'r1', kind: 'record', icon: 'list', x: 425, y: 485, name: { en: 'Programme record and audit trail', ar: 'سجل البرنامج وسجل التدقيق' }, sub: { en: 'Explainable to owners', ar: 'قابل للشرح للمالكين' },
        role: { en: 'Every score, flag, correction, override, change and approval, with its reason.', ar: 'كل درجة وتنبيه وتصحيح وتجاوز وتعديل واعتماد، مع سببه.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an1', label: { en: 'Dated records', ar: 'سجلات مؤرَّخة' } },
      { id: 'e2', from: 's2', to: 'an1', label: { en: 'Incident history', ar: 'سجل الحوادث' } },
      { id: 'e3', from: 'an1', to: 'ai1', label: { en: 'Scored and dated', ar: 'درجات مؤرَّخة' } },
      { id: 'e4', from: 'ai1', to: 'h1', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e5', from: 'h1', to: 'h2', label: { en: 'Checked profiles and overrides', ar: 'ملفات تم التحقق منها وتجاوزات' } },
      { id: 'e6', from: 'h2', to: 'an2', label: { en: 'Focus and capacity', ar: 'التركيز والطاقة الاستيعابية' } },
      { id: 'e7', from: 's3', to: 'an2', label: { en: 'Due dates and occupancy', ar: 'مواعيد الاستحقاق والإشغال' } },
      { id: 'e8', from: 'an2', to: 'ai2', label: { en: 'Week and checks', ar: 'الأسبوع والفحوص' } },
      { id: 'e9', from: 'ai2', to: 'h2', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e10', from: 'h2', to: 'h3', label: { en: 'Week with changes and reasons', ar: 'الأسبوع مع التعديلات وأسبابها' } },
      { id: 'e11', from: 'h3', to: 'r1', label: { en: 'Approved programme', ar: 'البرنامج المعتمد' } },
      { id: 'e12', from: 'ai2', to: 'r1', label: { en: 'Logged', ar: 'تسجيل' } }
    ],
    steps: [
      { title: { en: 'The 2027 programme opens', ar: 'انطلاق برنامج 2027' },
        text: { en: 'Records for the 44 premises in the synthetic district pool, and three years of incidents, are scored as at 1 December 2026.', ar: 'تُحتسب درجات المنشآت الـ 44 في المنطقة الافتراضية استناداً إلى سجلاتها وإلى حوادث ثلاث سنوات، كما هي في 1 ديسمبر 2026.' },
        nodes: ['s1', 's2', 'an1'], edges: ['e1', 'e2'] },
      { title: { en: 'Scores and data gaps are flagged', ar: 'التنبيه إلى الدرجات وثغرات البيانات' },
        text: { en: 'D-207 in the old town scores 76. G-505, labour accommodation, scores 44, but four of its five records are out of date. The inspector checks the flagged records.', ar: 'تبلغ درجة D-207 في المنطقة القديمة 76. أما G-505، وهو سكن عمال، فدرجته 44، لكن أربعة من سجلاته الخمسة متقادمة. ويتحقق المفتش من السجلات المُنبَّه إليها.' },
        nodes: ['an1', 'ai1', 'h1'], edges: ['e3', 'e4'] },
      { title: { en: 'Records corrected, overrides reasoned', ar: 'تصحيح السجلات وتعليل التجاوزات' },
        text: { en: 'The inspector adds two fires G-505’s operator notified to another authority, and its indication rises from 44 to 52. For B-114 the inspector sets very high, above the model’s high, because a nursery has opened on floor 1, and writes the reason.', ar: 'يضيف المفتش حريقين أبلغ بهما مشغّل G-505 جهة أخرى، فيرتفع مؤشره من 44 إلى 52. ويحدد المفتش للمبنى B-114 فئة مرتفعة جداً، أعلى من الفئة المرتفعة بحسب النموذج، لافتتاح حضانة في الطابق الأول، ويكتب السبب.' },
        nodes: ['h1', 'h2'], edges: ['e5'] },
      { title: { en: 'The planner sets focus and capacity', ar: 'مسؤول التخطيط يحدد التركيز والطاقة' },
        text: { en: 'Very high and high bands are in scope, with labour accommodation always included. Capacity for week 2 is eight inspections.', ar: 'تشمل الفئتان المرتفعة جداً والمرتفعة، مع إدراج مساكن العمال دائماً. والطاقة الاستيعابية للأسبوع الثاني ثماني عمليات تفتيش.' },
        nodes: ['h2', 'an2', 's3'], edges: ['e6', 'e7'] },
      { title: { en: 'A week is suggested and checked', ar: 'اقتراح الأسبوع وفحصه' },
        text: { en: 'Eight buildings ordered by score and due date. The checks flag nine overdue statutory inspections left for later weeks, and no visit in Sectors E, G and H.', ar: 'ثمانية مبانٍ مرتّبة بحسب الدرجة وتاريخ الاستحقاق. وتنبّه الفحوص إلى تسع عمليات تفتيش إلزامي متأخرة تُرحَّل إلى أسابيع لاحقة، وإلى عدم وجود زيارات في القطاعات E وG وH.' },
        nodes: ['an2', 'ai2', 'h2'], edges: ['e8', 'e9'] },
      { title: { en: 'The planner approves the week', ar: 'مسؤول التخطيط يعتمد الأسبوع' },
        text: { en: 'The planner replaces D-201 with G-509, labour accommodation last inspected in 2021, records the reason and approves the week. Nothing is scheduled without that approval.', ar: 'يستبدل مسؤول التخطيط المبنى D-201 بالمبنى G-509، وهو سكن عمال آخر تفتيش له في 2021، ويسجّل السبب ويعتمد الأسبوع. ولا يُجدول شيء دون هذا الاعتماد.' },
        nodes: ['h2', 'h3'], edges: ['e10'] },
      { title: { en: 'Everything is recorded', ar: 'تسجيل كل شيء' },
        text: { en: 'Scores, flags, corrections, the override, the change and the approval are logged with their reasons, and can be explained to the building owners.', ar: 'تُسجَّل الدرجات والتنبيهات والتصحيحات والتجاوز والتعديل والاعتماد مع أسبابها، ويمكن شرحها لمالكي المباني.' },
        nodes: ['ai2', 'h3', 'r1'], edges: ['e11', 'e12'] }
    ],
    limitations: { en: 'An illustrative scenario on a synthetic case. Actual inspection frequencies, approvals and procedures follow each service’s own standards and legal powers.', ar: 'سيناريو توضيحي على حالة افتراضية. وتتبع دورية التفتيش والاعتمادات والإجراءات الفعلية معايير كل جهة وصلاحياتها القانونية.' }
  };

  /* ================================================================ 5. OUTCOMES (shifts and measures, no promised figures) */
  const OUTCOMES = {
    lead: { en: 'The change in practice the domain aims for, and how a service could measure it.', ar: 'التغيير المستهدف في الممارسة، وكيف يمكن للجهة قياسه.' },
    items: [
      { id: 'targeted', icon: 'target',
        from: { en: 'Inspections allocated by habit, rota or the last serious fire', ar: 'توزيع التفتيش بحسب العادة أو جدول المناوبات أو آخر حريق كبير' },
        to: { en: 'A programme focus set explicitly on explainable risk', ar: 'تركيز للبرنامج يُحدَّد صراحةً على أساس مخاطر قابلة للتفسير' },
        measure: { en: 'Share of inspections in the bands and types in scope; high-risk premises inspected within their interval', ar: 'نسبة عمليات التفتيش ضمن الفئات والأنواع المشمولة، والمنشآت عالية المخاطر التي فُتّشت ضمن فترتها' } },
      { id: 'records', icon: 'data',
        from: { en: 'Stale and conflicting building records', ar: 'سجلات مبانٍ متقادمة ومتعارضة' },
        to: { en: 'Records dated, flagged when stale and corrected at inspection', ar: 'سجلات مؤرَّخة يُنبَّه إليها عند تقادمها وتُصحَّح عند التفتيش' },
        measure: { en: 'Median age of key records for premises in scope; share of flagged records resolved', ar: 'وسيط عمر السجلات الرئيسية للمنشآت المشمولة، ونسبة السجلات المُنبَّه إليها التي عولجت' } },
      { id: 'equity', icon: 'scale',
        from: { en: 'Under-recorded premises overlooked', ar: 'إغفال المنشآت قليلة السجلات' },
        to: { en: 'Coverage checked across sectors and occupancy types, including premises with sparse records', ar: 'فحص الشمول عبر القطاعات وأنواع الإشغال، بما فيها المنشآت ذات السجلات الشحيحة' },
        measure: { en: 'Inspections per sector and occupancy type against assessed risk; low-confidence premises visited', ar: 'عمليات التفتيش لكل قطاع ونوع إشغال مقارنةً بالمخاطر المقدَّرة، وعدد المنشآت منخفضة الموثوقية التي زيرت' } },
      { id: 'evidence', icon: 'pulse',
        from: { en: 'Prevention effect asserted, not shown', ar: 'أثر الوقاية مُدّعى لا مُثبت' },
        to: { en: 'Campaigns and inspections evaluated against recorded baselines', ar: 'تقييم الحملات والتفتيش مقارنةً بخطوط أساس مسجّلة' },
        measure: { en: 'Incident rates in target areas against their baseline and against comparison areas', ar: 'معدلات الحوادث في المناطق المستهدفة مقارنةً بخط أساسها وبمناطق المقارنة' } }
    ],
    note: { en: 'Measures, baselines and targets are agreed with the participating services. None are claimed here.', ar: 'يُتفق على المؤشرات وخطوط الأساس والمستهدفات مع الجهات المشاركة، ولا يُدّعى أي منها هنا.' },
    preconditions: [
      { en: 'A building register with a date on every record and an owner for its quality', ar: 'سجل مبانٍ يحمل كل قيد فيه تاريخه، وله مالك مسؤول عن جودته' },
      { en: 'Statutory inspection intervals by occupancy type, agreed and published', ar: 'فترات تفتيش إلزامي بحسب نوع الإشغال، متفق عليها ومعلنة' },
      { en: 'Model monitoring, recalibration and fairness review with a named owner', ar: 'مراقبة النموذج وإعادة معايرته ومراجعة إنصافه، مع مالك محدد بالاسم' }
    ]
  };

  /* ================================================================ 6. RESPONSIBLE AI AND OVERSIGHT (domain-specific) */
  const OVERSIGHT = {
    lead: { en: 'The risks specific to risk-based prevention, and the safeguard built into each use case.', ar: 'المخاطر الخاصة بالوقاية القائمة على المخاطر، والضمانة المدمجة في كل حالة استخدام.' },
    items: [
      { id: 'feedback', icon: 'network', uses: ['predictive', 'prioritise', 'history'],
        risk: { en: 'Feedback loops send inspectors where records already are', ar: 'حلقات التغذية الراجعة توجّه المفتشين إلى حيث توجد السجلات أصلاً' },
        safeguard: { en: 'Scores show data confidence, the sector check flags areas without visits, and recalibration reviews error rates by sector and occupancy type.', ar: 'تُعرض موثوقية البيانات مع الدرجات، وينبّه فحص القطاعات إلى المناطق التي لا تُزار، وتراجع إعادة المعايرة معدلات الخطأ بحسب القطاع ونوع الإشغال.' } },
      { id: 'stale', icon: 'clock', uses: ['predictive', 'profile'],
        risk: { en: 'Stale records scored as current', ar: 'احتساب السجلات المتقادمة كأنها محدَّثة' },
        safeguard: { en: 'Every record carries its date. Records past their refresh interval are flagged and lower the data confidence shown with the score.', ar: 'يحمل كل سجل تاريخه، ويُنبَّه إلى السجلات التي تجاوزت مدة تحديثها، فتنخفض موثوقية البيانات المعروضة مع الدرجة.' } },
      { id: 'explain', icon: 'scale', uses: ['predictive', 'profile'],
        risk: { en: 'A score nobody can explain', ar: 'درجة لا يستطيع أحد تفسيرها' },
        safeguard: { en: 'Each score is a baseline plus risk factor contributions that add up exactly. The planner and the inspector see why, not just how much.', ar: 'كل درجة خط أساس مضافاً إليه مساهمات عوامل تُجمع بدقة، فيرى مسؤول التخطيط والمفتش السبب لا المقدار فقط.' } },
      { id: 'override', icon: 'badge', uses: ['predictive', 'profile', 'prioritise', 'history'],
        risk: { en: 'Overrides and changes made without trace', ar: 'تجاوزات وتعديلات دون أثر موثّق' },
        safeguard: { en: 'A different category or a change to the week needs a reason. Both are logged next to the model’s indication. A recorded decision is locked: only a supervising role can reopen it, with a reason, and every change is kept in the change record.', ar: 'تتطلب الفئة المختلفة أو تعديل الأسبوع سبباً، ويُسجَّل كلاهما بجوار مؤشر النموذج. ويُقفَل القرار بعد تسجيله، فلا يعيد فتحه إلا من يشغل دوراً إشرافياً مع ذكر السبب، ويُحفظ كل تعديل في سجل التغييرات.' } },
      { id: 'owners', icon: 'users', uses: ['profile', 'prioritise'],
        risk: { en: 'Building owners kept in the dark', ar: 'إبقاء مالكي المباني بعيدين عن الصورة' },
        safeguard: { en: 'Owners can be told which records and factors put their premises in the programme, and can have their records corrected.', ar: 'يمكن إبلاغ المالكين بالسجلات والعوامل التي أدرجت منشآتهم في البرنامج، ويمكنهم طلب تصحيح سجلاتهم.' } },
      { id: 'monitor', icon: 'pulse', uses: ['predictive', 'history'],
        risk: { en: 'Model drift and patterns read as causes', ar: 'انحراف النموذج وقراءة الأنماط كأسباب' },
        safeguard: { en: 'Calibration is checked against observed incidents every year and the model recalibrated by a named owner. Patterns are shown as past associations, not causes.', ar: 'تُفحص المعايرة مقارنةً بالحوادث المرصودة سنوياً، ويعيد مالك محدد معايرة النموذج. وتُعرض الأنماط بوصفها ارتباطات سابقة لا أسباباً.' } }
    ]
  };

  /* ================================================================ STRINGS FOR THE DEMONSTRATIONS */
  const UI = {
    /* content labels naming who decides in this domain (the planner or the inspector decides here) */
    kindDecision: { en: 'Planner or inspector decision point', ar: 'نقطة قرار المخطط أو المفتش' },
    kindIndication: { en: 'AI indication · requires planner or inspector review', ar: 'مؤشر من الذكاء الاصطناعي · يتطلب مراجعة المخطط أو المفتش' },
    caseLabel: { en: 'Synthetic case', ar: 'حالة افتراضية' },
    sep: { en: ', ', ar: '، ' },
    sepList: { en: '; ', ar: '؛ ' },
    none: { en: 'none', ar: 'لا شيء' },
    yes: { en: 'Yes', ar: 'نعم' },
    no: { en: 'No', ar: 'لا' },
    scoreOf: { en: 'score {s}', ar: 'الدرجة {s}' },
    rangeOf: { en: '{a} to {b}', ar: 'من {a} إلى {b}' },
    rationale: { en: 'Rationale', ar: 'المبررات' },
    drivers: { en: 'Risk factors behind the score', ar: 'عوامل الدرجة' },
    sumLine: { en: 'Baseline {base} + risk factors {d} = score {s}', ar: 'خط الأساس {base} + العوامل {d} = الدرجة {s}' },
    dataConf: { en: 'Data confidence', ar: 'موثوقية البيانات' },
    staleList: { en: 'Out of date: {list}', ar: 'سجلات تجاوزت مدة تحديثها: {list}' },
    dueLabel: { en: 'Statutory inspection due', ar: 'موعد التفتيش الإلزامي' },
    corrected: { en: 'Corrected', ar: 'مصحَّح' },
    lowConfShort: { en: 'Low data confidence', ar: 'موثوقية بيانات منخفضة' },
    lgConf: { en: 'Low data confidence', ar: 'موثوقية بيانات منخفضة' },

    // predictive risk map
    rmTitle: { en: 'District risk map: 2027 programme pool', ar: 'خريطة المخاطر في المنطقة: منشآت برنامج 2027' },
    rmMap: { en: 'Synthetic district with 44 premises coloured by risk band', ar: 'المنطقة الافتراضية مع 44 منشأة ملوّنة بحسب فئة المخاطر' },
    occFilter: { en: 'Filter by occupancy type', ar: 'التصفية بحسب نوع الإشغال' },
    allTypes: { en: 'All types', ar: 'جميع الأنواع' },
    thrLabel: { en: 'Highlight scores from', ar: 'إبراز الدرجات ابتداءً من' },
    lgScope: { en: 'In the planner’s focus', ar: 'ضمن تركيز مسؤول التخطيط' },
    lgDim: { en: 'Below the threshold or filtered out', ar: 'دون العتبة أو خارج التصفية' },
    stAbove: { en: 'Score {t} or more', ar: 'الدرجة {t} فأكثر' },
    stOf: { en: 'of {n} shown', ar: 'من أصل {n} معروضة' },
    stVhigh: { en: 'Very high band', ar: 'الفئة المرتفعة جداً' },
    stVhighSub: { en: 'score 70 or more', ar: 'الدرجة 70 فأكثر' },
    stLowConf: { en: 'Low data confidence', ar: 'موثوقية بيانات منخفضة' },
    stLowConfSub: { en: 'among those highlighted', ar: 'من بين المنشآت المُبرَزة' },
    stHidden: { en: 'Hidden by the threshold', ar: 'مخفية بسبب العتبة' },
    stHiddenSub: { en: 'with low data confidence', ar: 'ذات موثوقية بيانات منخفضة' },
    selTitle: { en: 'Selected building', ar: 'المبنى المختار' },
    selPick: { en: 'Select a building on the map to see the risk factors behind its score.', ar: 'اختر مبنى على الخريطة لعرض عوامل درجته.' },
    calTitle: { en: 'Model calibration', ar: 'معايرة النموذج' },
    calBand: { en: 'Band', ar: 'الفئة' },
    calPredicted: { en: 'Predicted', ar: 'المتوقَّع' },
    calObserved: { en: 'Observed', ar: 'المرصود' },
    calPremises: { en: 'Premises', ar: 'المنشآت' },
    calUnder: { en: 'Under-rated', ar: 'مقدَّرة بأقل' },
    fairTitle: { en: 'Data and fairness', ar: 'البيانات والإنصاف' },
    fairText: { en: 'The model learns from where incidents were recorded and where inspections took place before. Premises that are rarely visited, or where occupants seldom report, produce fewer records and can look safer than they are.', ar: 'يتعلم النموذج من الأماكن التي سُجّلت فيها الحوادث وأُجري فيها التفتيش سابقاً. والمنشآت التي نادراً ما تُزار، أو نادراً ما يبلّغ شاغلوها، تُنتج سجلات أقل وقد تبدو أكثر أماناً مما هي عليه.' },
    fairInd: { en: '{n} buildings have low data confidence and {k} of them score below 50. Their oldest out-of-date record is {m} months old on average.', ar: 'لدى {n} من المباني موثوقية بيانات منخفضة، ودرجة {k} منها أقل من 50. ومتوسط عمر أقدم سجل متقادم لديها بالأشهر: {m}.' },
    fairNote: { en: 'A low score with low data confidence is not evidence of low risk. Consider these premises for a visit on their own merits.', ar: 'الدرجة المنخفضة مع موثوقية بيانات منخفضة ليست دليلاً على انخفاض المخاطر، ويُنظر في زيارة هذه المنشآت بحسب وضع كل منها.' },
    fcTitle: { en: 'Programme focus', ar: 'تركيز البرنامج' },
    fcBands: { en: 'Risk bands in scope', ar: 'فئات المخاطر المشمولة' },
    fcTypes: { en: 'Occupancy types always in scope', ar: 'أنواع الإشغال المشمولة دائماً' },
    fcCount: { en: 'In scope: {n} of {t} buildings, {k} with low data confidence.', ar: 'المباني المشمولة: {n} من أصل {t}، منها {k} ذات موثوقية بيانات منخفضة.' },
    fcWhyHint: { en: 'Why this focus, given capacity, risk and data quality', ar: 'لماذا هذا التركيز، في ضوء الطاقة الاستيعابية والمخاطر وجودة البيانات' },
    fcRecord: { en: 'Record programme focus', ar: 'تسجيل تركيز البرنامج' },
    fcNeed: { en: 'Choose at least one band or type and write the rationale', ar: 'اختر فئة أو نوعاً واحداً على الأقل واكتب المبررات' },
    fcDone: { en: 'Programme focus recorded by the planner. Bands: {bands}. Always in scope: {types}. Buildings in scope: {n}. Showcase session only.', ar: 'سجّل مسؤول التخطيط تركيز البرنامج. الفئات: {bands}. المشمول دائماً: {types}. المباني المشمولة: {n}. لجلسة العرض فقط.' },

    // building risk profile
    pfTitle: { en: 'Building risk profile', ar: 'ملف مخاطر المبنى' },
    pfChoose: { en: 'Choose a building', ar: 'اختر مبنى' },
    modelInd: { en: 'Model indication', ar: 'مؤشر النموذج' },
    wasScore: { en: 'was {s} before corrections', ar: 'كانت {s} قبل التصحيحات' },
    catSet: { en: 'Category set by the inspector', ar: 'الفئة التي حددها المفتش' },
    catNone: { en: 'Not yet recorded', ar: 'لم تُسجَّل بعد' },
    pfAttrs: { en: 'Attributes', ar: 'الخصائص' },
    pfSystems: { en: 'Fire protection and inspection', ar: 'الحماية من الحريق والتفتيش' },
    pfDrivers: { en: 'Risk factor contributions', ar: 'مساهمة العوامل' },
    pfHistory: { en: 'Inspection history', ar: 'سجل التفتيش' },
    pfFresh: { en: 'Data freshness', ar: 'حداثة البيانات' },
    pfChecks: { en: 'Records to check', ar: 'سجلات تتطلب التحقق' },
    pfLog: { en: 'Decision log', ar: 'سجل القرارات' },
    aOcc: { en: 'Occupancy', ar: 'الإشغال' },
    aStoreys: { en: 'Storeys', ar: 'عدد الطوابق' },
    aBuilt: { en: 'Year built', ar: 'سنة الإنشاء' },
    aNight: { en: 'At night', ar: 'ليلاً' },
    aHazmat: { en: 'Hazardous materials', ar: 'مواد خطرة' },
    aDefects: { en: 'Open defects', ar: 'المخالفات المفتوحة' },
    aIncidents: { en: 'Incidents, last 5 years', ar: 'الحوادث خلال آخر 5 سنوات' },
    aComplaints: { en: 'Complaints', ar: 'الشكاوى' },
    aSprinklers: { en: 'Sprinklers', ar: 'المرشات التلقائية' },
    aDetection: { en: 'Detection and alarm', ar: 'الكشف والإنذار' },
    aStatus: { en: 'Status at last inspection', ar: 'الحالة في آخر تفتيش' },
    aLast: { en: 'Last inspection', ar: 'آخر تفتيش' },
    rescored: { en: 'Re-scored after your corrections: {a} to {b} ({list}).', ar: 'أُعيد احتساب الدرجة بعد تصحيحاتك: من {a} إلى {b} ({list}).' },
    hDate: { en: 'Date', ar: 'التاريخ' },
    hType: { en: 'Type', ar: 'النوع' },
    hOutcome: { en: 'Outcome', ar: 'النتيجة' },
    hNote: { en: 'Findings', ar: 'الملاحظات' },
    fRecord: { en: 'Record', ar: 'السجل' },
    fDated: { en: 'Dated', ar: 'التاريخ' },
    fAge: { en: 'Months old', ar: 'العمر بالأشهر' },
    fState: { en: 'State', ar: 'الحالة' },
    st_stale: { en: 'Out of date', ar: 'متقادم' },
    st_current: { en: 'Current', ar: 'محدَّث' },
    st_verified: { en: 'Verified', ar: 'تم التحقق' },
    st_corrected: { en: 'Corrected', ar: 'مصحَّح' },
    st_visit: { en: 'Site visit', ar: 'زيارة ميدانية' },
    qRecorded: { en: 'Recorded', ar: 'المسجَّل' },
    qOffered: { en: 'Correction offered', ar: 'التصحيح المقترح' },
    qConfirm: { en: 'Confirm as recorded', ar: 'تأكيد المسجَّل' },
    qCorrect: { en: 'Apply the correction', ar: 'اعتماد التصحيح' },
    qVisit: { en: 'Verify on a site visit', ar: 'التحقق بزيارة ميدانية' },
    q_confirm: { en: 'Confirmed as recorded by the inspector.', ar: 'أكّد المفتش صحة المسجَّل.' },
    q_correct: { en: 'Corrected by the inspector. Effect on the score: {e}.', ar: 'صحّح المفتش السجل. الأثر في الدرجة: {e}.' },
    q_visit: { en: 'Site visit requested by the inspector; the record stays out of date until then.', ar: 'طلب المفتش زيارة ميدانية، ويبقى السجل متقادماً حتى ذلك الحين.' },
    noEffect: { en: 'none', ar: 'لا أثر' },
    catTitle: { en: 'Risk category', ar: 'فئة المخاطر' },
    catModel: { en: 'Model indication', ar: 'مؤشر النموذج' },
    catPick: { en: 'Your category', ar: 'الفئة التي تحددها' },
    catWhy: { en: 'Reason for a different category (mandatory)', ar: 'سبب اختيار فئة مختلفة (إلزامي)' },
    catWhyHint: { en: 'What you know that the records do not show', ar: 'ما تعرفه ولا تُظهره السجلات' },
    catOverrideNote: { en: 'An override is logged with the model’s score and your reason, and can be shown to the building owner.', ar: 'يُسجَّل التجاوز مع درجة النموذج والسبب الذي ذكرته، ويمكن إطلاع مالك المبنى عليه.' },
    catRecord: { en: 'Record category', ar: 'تسجيل الفئة' },
    catNeedPick: { en: 'Choose a category', ar: 'اختر فئة' },
    catNeedWhy: { en: 'A different category needs a written reason', ar: 'تتطلب الفئة المختلفة سبباً مكتوباً' },
    catSame: { en: 'Category {c} recorded by the inspector, the same as the model indication.', ar: 'سجّل المفتش الفئة {c}، وهي مطابقة لمؤشر النموذج.' },
    catOver: { en: 'Category {c} recorded by the inspector; model indication {m}. Override logged with the reason.', ar: 'سجّل المفتش الفئة {c}، بينما مؤشر النموذج {m}. وسُجّل التجاوز مع سببه.' },
    catStale: { en: 'The model indication changed after the category was recorded. Record the category again.', ar: 'تغيّر مؤشر النموذج بعد تسجيل الفئة، فسجّلها مرة أخرى.' },
    log_confirm: { en: '{q}: confirmed as recorded.', ar: '{q}: تأكيد المسجَّل.' },
    log_correct: { en: '{q}: corrected.', ar: '{q}: تصحيح السجل.' },
    log_visit: { en: '{q}: site visit requested.', ar: '{q}: طلب زيارة ميدانية.' },
    logCat: { en: 'Category {c} recorded, the same as the model indication.', ar: 'تسجيل الفئة {c}، وهي مطابقة لمؤشر النموذج.' },
    logOverride: { en: 'Override: category {c} against the model’s {m} (score {s}). Reason: {why}', ar: 'تجاوز: الفئة {c} مقابل {m} بحسب النموذج (الدرجة {s}). السبب: {why}' },
    logSign: { en: 'Profile signed off by the inspector: v{v}.', ar: 'اعتمد المفتش الملف: الإصدار {v}.' },
    logEmpty: { en: 'No decisions yet.', ar: 'لا توجد قرارات بعد.' },
    pfSign: { en: 'Sign off the profile', ar: 'اعتماد الملف' },
    pfSignWait: { en: 'Respond to every flagged record and record the category first', ar: 'يجب الرد على كل سجل مُنبَّه إليه وتسجيل الفئة أولاً' },
    pfDone: { en: 'Profile of {id} signed off by the inspector: {n} records checked, category {c} (model indication {m}). Showcase session only.', ar: 'اعتمد المفتش ملف {id}: السجلات التي جرى التحقق منها {n}، والفئة {c} (مؤشر النموذج {m}). لجلسة العرض فقط.' },

    // inspection prioritisation
    inTitle: { en: 'Inspection programme: {w}', ar: 'برنامج التفتيش: {w}' },
    inCap: { en: 'Weekly capacity', ar: 'الطاقة الأسبوعية' },
    inLoad: { en: 'inspections in the proposed week', ar: 'عمليات تفتيش في البرنامج المقترح للأسبوع' },
    inSuggested: { en: 'Suggested week, with your changes', ar: 'الأسبوع المقترح مع تعديلاتك' },
    inBuilding: { en: 'Building', ar: 'المبنى' },
    inScore: { en: 'Score', ar: 'الدرجة' },
    inDue: { en: 'Statutory due', ar: 'الاستحقاق الإلزامي' },
    inReasons: { en: 'Why suggested', ar: 'سبب الاقتراح' },
    inAction: { en: 'Planner action', ar: 'إجراء مسؤول التخطيط' },
    inRemove: { en: 'Remove', ar: 'إزالة' },
    inAdd: { en: 'Add', ar: 'إضافة' },
    inUndo: { en: 'Undo', ar: 'تراجع' },
    inRemoved: { en: 'Removed', ar: 'أُزيل' },
    inAdded: { en: 'Added', ar: 'أُضيف' },
    inNeedReason: { en: 'Reason needed', ar: 'يلزم ذكر السبب' },
    inWhyRemove: { en: 'Why remove it?', ar: 'لماذا تُزيله؟' },
    inWhyAdd: { en: 'Why add it?', ar: 'لماذا تضيفه؟' },
    inByPlanner: { en: 'Added by the planner', ar: 'أضافه مسؤول التخطيط' },
    inPool: { en: 'Other premises in the pool ({n})', ar: 'منشآت أخرى في البرنامج ({n})' },
    rsScore: { en: 'Score {s}, {b} band', ar: 'الدرجة {s}، فئة {b}' },
    rsOverdue: { en: 'Statutory inspection overdue since {d}', ar: 'التفتيش الإلزامي متأخر منذ {d}' },
    rsSoon: { en: 'Statutory inspection due on {d}', ar: 'التفتيش الإلزامي مستحق في {d}' },
    rsMajor: { en: 'Major defects at the last inspection', ar: 'مخالفات جسيمة في آخر تفتيش' },
    rsLowConf: { en: 'Low data confidence: records out of date', ar: 'موثوقية بيانات منخفضة: سجلات متقادمة' },
    ckTitle: { en: 'Programme checks', ar: 'فحوص البرنامج' },
    ckOk: { en: 'Met', ar: 'مستوفى' },
    ckWarn: { en: 'Review', ar: 'للمراجعة' },
    ckRisk: { en: 'Very high risk in the week: {n} of {t}', ar: 'المنشآت مرتفعة المخاطر جداً في الأسبوع: {n} من {t}' },
    ckRiskHigh: { en: 'High band: {n} of {t}.', ar: 'الفئة المرتفعة: {n} من {t}.' },
    ckRiskMiss: { en: 'Not in the week: {list}.', ar: 'غير مدرجة في الأسبوع: {list}.' },
    ckDue: { en: 'Overdue statutory inspections in the week: {n} of {t}', ar: 'عمليات التفتيش الإلزامي المتأخرة في الأسبوع: {n} من {t}' },
    ckDueMiss: { en: 'Carried to later weeks unless added: {list}{more}.', ar: 'تُرحَّل إلى أسابيع لاحقة ما لم تُضَف: {list}{more}.' },
    ckMore: { en: ' and {n} more', ar: ' و{n} غيرها' },
    ckDueOk: { en: 'Every overdue statutory inspection is in the week.', ar: 'جميع عمليات التفتيش الإلزامي المتأخرة مدرجة في الأسبوع.' },
    ckSpread: { en: 'Sectors visited this week: {n} of {t}', ar: 'القطاعات التي تُزار هذا الأسبوع: {n} من {t}' },
    ckSpreadMiss: { en: 'No visit in {list}; each has premises scoring medium or higher with low data confidence.', ar: 'لا زيارة في {list}، وفي كل منها منشآت بدرجات متوسطة أو أعلى وموثوقية بيانات منخفضة.' },
    ckSpreadOk: { en: 'Every sector with low-confidence premises at medium risk or above has a visit.', ar: 'كل قطاع فيه منشآت متوسطة المخاطر أو أعلى ذات موثوقية بيانات منخفضة مشمول بزيارة.' },
    ckPerSector: { en: 'Inspections per sector', ar: 'عمليات التفتيش لكل قطاع' },
    inMap: { en: 'Where the week goes', ar: 'توزيع زيارات الأسبوع' },
    lgWeek: { en: 'In the proposed week', ar: 'ضمن البرنامج المقترح للأسبوع' },
    inGate: { en: 'Approve the week’s programme', ar: 'اعتماد برنامج الأسبوع' },
    inWaitEmpty: { en: 'The proposed week has no inspections', ar: 'لا توجد عمليات تفتيش في البرنامج المقترح للأسبوع' },
    inWaitOver: { en: 'The proposed week has {n} inspections for a capacity of {c}: remove {x}', ar: 'عمليات التفتيش في البرنامج المقترح للأسبوع {n} والطاقة {c}: أزل {x}' },
    inWaitReason: { en: 'Give a reason for every change', ar: 'اذكر سبباً لكل تعديل' },
    inDone: { en: '{w}: programme approved by the planner. Inspections: {n}. Changes with reasons: {c}. Open checks acknowledged: {k}. Showcase session only.', ar: '{w}: اعتمد مسؤول التخطيط البرنامج. عمليات التفتيش: {n}. التعديلات المعلَّلة: {c}. الفحوص المفتوحة المُقرّ بها: {k}. لجلسة العرض فقط.' },
    inOpenChecks: { en: 'Open checks: {n}. They do not block approval; the planner weighs them.', ar: 'الفحوص المفتوحة: {n}. ولا تمنع الاعتماد، بل يوازنها مسؤول التخطيط.' },

    // historical incident patterns
    hiTitle: { en: 'Incident patterns, December 2023 to November 2026', ar: 'أنماط الحوادث، من ديسمبر 2023 إلى نوفمبر 2026' },
    hiView: { en: 'View', ar: 'العرض' },
    hiByMonth: { en: 'Month by cause', ar: 'الشهر والسبب' },
    hiBySector: { en: 'Sector by cause', ar: 'القطاع والسبب' },
    hiPeriod: { en: 'Period', ar: 'الفترة' },
    hiAll: { en: 'All three years', ar: 'السنوات الثلاث' },
    hiAllYears: { en: 'All three years', ar: 'السنوات الثلاث' },
    hiHeat: { en: 'Incidents by cause and by month or sector', ar: 'الحوادث بحسب السبب وبحسب الشهر أو القطاع' },
    hiHelp: { en: '{p}: {n} incidents. Select a cell to see its profile. Each 12-month period ends in November.', ar: '{p}: عدد الحوادث {n}. اختر خانة لعرض تفاصيلها. تنتهي كل فترة من 12 شهراً في نوفمبر.' },
    hiTrend: { en: 'Trend by 12-month period', ar: 'الاتجاه بحسب فترات من 12 شهراً' },
    trendLine: { en: '{c}: {a}, then {b}, then {d} ({p} over two years).', ar: '{c}: {a}، ثم {b}، ثم {d} ({p} خلال عامين).' },
    hiCell: { en: 'Selected cell', ar: 'الخانة المختارة' },
    hiTotal: { en: 'Total', ar: 'الإجمالي' },
    hiWhen: { en: 'Time of day', ar: 'وقت الحدوث' },
    hiSetting: { en: 'Setting', ar: 'مكان الحدوث' },
    hiWhere: { en: 'Where', ar: 'الموقع' },
    hiWhereAll: { en: 'Where: all fires in the period, cause {c}', ar: 'الموقع: جميع الحرائق في الفترة، السبب: {c}' },
    hiNone: { en: 'No incidents in this cell.', ar: 'لا توجد حوادث في هذه الخانة.' },
    patTitle: { en: 'Patterns flagged', ar: 'أنماط مُنبَّه إليها' },
    patShow: { en: 'Show on the chart', ar: 'العرض على المخطط' },
    patNote: { en: 'Patterns describe recorded incidents in the past. Correlation is not cause, and a change in how fires are recorded can look like a change in fires.', ar: 'تصف الأنماط حوادث سُجّلت في الماضي. والارتباط ليس سببية، وقد يبدو التغيّر في طريقة تسجيل الحرائق كأنه تغيّر في الحرائق نفسها.' },
    campTitle: { en: 'Campaign plan', ar: 'خطة الحملات' },
    campHelp: { en: 'Choose up to {n} themes for 2027 and the target sectors for each.', ar: 'اختر حتى {n} موضوعات لعام 2027 والقطاعات المستهدفة لكل منها.' },
    campAreas: { en: 'Target sectors', ar: 'القطاعات المستهدفة' },
    campBase: { en: 'Baseline to evaluate against, three-year average in the target sectors ({list}): {n} fires a year, cause {c}.', ar: 'خط الأساس للتقييم، متوسط ثلاث سنوات في القطاعات المستهدفة ({list}): عدد الحرائق السنوية {n}، والسبب {c}.' },
    campCount: { en: 'Themes chosen: {n} of up to {m}', ar: 'الموضوعات المختارة: {n} من {m} كحد أقصى' },
    campGate: { en: 'Record the campaign plan', ar: 'تسجيل خطة الحملات' },
    campWait: { en: 'Choose at least one theme and a target sector for each', ar: 'اختر موضوعاً واحداً على الأقل وقطاعاً مستهدفاً لكل موضوع' },
    campDone: { en: 'Campaign plan recorded by the planner. Themes: {n} ({list}). Target sectors: {a}. Baselines noted. Showcase session only.', ar: 'سجّل مسؤول التخطيط خطة الحملات. الموضوعات: {n} ({list}). القطاعات المستهدفة: {a}. دُوّنت خطوط الأساس. لجلسة العرض فقط.' },

    /* the decision record of every demonstration (kit recordLock): the same words in domains 05 and 06 */
    lkLabel: { en: 'Decision record', ar: 'سجل القرار' },
    lkBanner: { en: 'Decisions recorded · locked · v{v} · {time} · {role}', ar: 'القرارات مسجَّلة · مقفلة · الإصدار {v} · {time} · {role}' },
    lkReopen: { en: 'Reopen', ar: 'إعادة الفتح' },
    lkReopenTitle: { en: 'Reopen the recorded decisions', ar: 'إعادة فتح القرارات المسجَّلة' },
    lkSupervisory: { en: 'Only a supervising role can reopen a recorded decision. Who authorised it, and why, stays in the change record.', ar: 'لا يعيد فتح القرار المسجَّل إلا من يشغل دوراً إشرافياً، ويبقى في سجل التغييرات من فوّض بذلك ولماذا.' },
    lkRoleL: { en: 'Authorising role', ar: 'الدور المفوِّض' },
    lkReasonL: { en: 'Reason for reopening', ar: 'سبب إعادة الفتح' },
    lkNoteL: { en: 'Note (optional)', ar: 'ملاحظة (اختيارية)' },
    lkChoose: { en: 'Select…', ar: 'اختر…' },
    lkConfirm: { en: 'Confirm reopening', ar: 'تأكيد إعادة الفتح' },
    lkCancel: { en: 'Cancel', ar: 'إلغاء' },
    lkNeed: { en: 'Choose the authorising role and a reason first.', ar: 'اختر الدور المفوِّض والسبب أولاً.' },
    lkHistory: { en: 'Change record', ar: 'سجل التغييرات' },
    lkEmpty: { en: 'Nothing recorded yet. Decisions stay open until they are recorded.', ar: 'لم يُسجَّل شيء بعد، وتبقى القرارات مفتوحة إلى أن تُسجَّل.' },
    lkRecorded: { en: 'v{v} recorded · {time} · {role}', ar: 'سُجّل الإصدار {v} · {time} · {role}' },
    lkReopened: { en: 'Reopened by {role} · {reason} · {time}', ar: 'أُعيد الفتح بتفويض من {role} · {reason} · {time}' },
    lkSame: { en: 'No changes from v{v}', ar: 'لا تغيير عن الإصدار {v}' },
    lkChange: { en: '{item}: {from} → {to}', ar: '{item}: من «{from}» إلى «{to}»' },
    lkNone: { en: 'Not recorded', ar: 'غير مسجَّل' },
    lkLockedTip: { en: 'Recorded and locked. Reopen to change.', ar: 'مسجَّل ومقفل، ويلزم إعادة فتحه لتعديله.' },
    lkSessionNote: { en: 'For this showcase session only. Earlier versions are kept; nothing is stored or sent.', ar: 'لجلسة العرض هذه فقط. تُحفظ الإصدارات السابقة على الشاشة، ولا يُخزَّن أي شيء أو يُرسَل.' },
    /* who records in each demonstration, and the short line kept for each version */
    lkByPlanner: { en: 'Planner', ar: 'مسؤول التخطيط' },
    lkByInspector: { en: 'Inspector', ar: 'المفتش' },
    lkInWeek: { en: 'In the week', ar: 'ضمن الأسبوع' },
    lkNotInWeek: { en: 'Not in the week', ar: 'خارج الأسبوع' },
    lkNotChosen: { en: 'Not chosen', ar: 'غير مختار' },
    lkCatReason: { en: 'Reason for a different category', ar: 'سبب اختيار فئة مختلفة' },
    rmSum: { en: 'Bands: {bands} · always in scope: {types} · buildings in scope {n}', ar: 'الفئات: {bands} · المشمول دائماً: {types} · المباني المشمولة {n}' },
    pfSum: { en: 'Records checked {n} · category {c} (model indication {m})', ar: 'السجلات التي جرى التحقق منها {n} · الفئة {c} (مؤشر النموذج {m})' },
    inSum: { en: 'Inspections {n} · changes with reasons {c} · open checks acknowledged {k}', ar: 'عمليات التفتيش {n} · التعديلات المعلَّلة {c} · الفحوص المفتوحة المُقرّ بها {k}' },
    hiSum: { en: 'Themes {n} ({list}) · target sectors {a}', ar: 'الموضوعات {n} ({list}) · القطاعات المستهدفة {a}' }
  };

  /* ================================================================ REOPENING A RECORDED DECISION (scripted options) */
  /* A recorded decision is locked. Only a supervising role can reopen it, for one of these reasons;
     demos lists the demonstrations in which each role supervises. */
  const REOPEN = {
    roles: [
      { id: 'head', demos: ['riskmap', 'profile', 'inspections', 'history'], name: { en: 'Head of fire prevention', ar: 'رئيس قسم الوقاية من الحريق' } },
      { id: 'senior-inspector', demos: ['profile'], name: { en: 'Senior inspector', ar: 'كبير المفتشين' } },
      { id: 'planning-manager', demos: ['riskmap', 'inspections', 'history'], name: { en: 'Prevention planning manager', ar: 'مدير تخطيط الوقاية' } }
    ],
    reasons: [
      { id: 'new-info', name: { en: 'New information received', ar: 'ورود معلومات جديدة' } },
      { id: 'site-visit', name: { en: 'Site visit findings received', ar: 'ورود نتائج الزيارة الميدانية' } },
      { id: 'error', name: { en: 'Recording error to correct', ar: 'تصحيح خطأ في التسجيل' } },
      { id: 'review', name: { en: 'Supervisory review', ar: 'مراجعة إشرافية' } }
    ]
  };

  return {
    schema: 'fain.domain/1', id: 'prevention-risk', version: 'FAIN_PREVENTION_RISK_D1', status: 'draft', reviewed: '2026-12-06',
    case: 'rp-2027', references: ['nfpa-1730'],
    challenges: CHALLENGES, evidence: EVIDENCE, useCases: USE_CASES, scenario: SCENARIO,
    outcomes: OUTCOMES, oversight: OVERSIGHT, ui: UI, reopen: REOPEN
  };
});
