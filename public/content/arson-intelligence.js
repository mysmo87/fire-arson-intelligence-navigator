'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN 03, ARSON & CRIMINAL INTELLIGENCE
   Phase 2 content. Internal status: awaiting subject matter expert validation (not shown to visitors).

   Contents (the six sections of every domain page):
     challenges   four operational challenges
     evidence     the data and evidence sources, how each is handled, and which use cases use it
     useCases     one use case per focus area, in the five-part structure, each with a live
                  demonstration (demos/arson-intelligence.js) on the synthetic case
     scenario     the decision-support scenario, a workflow for the shared engine (flow.js)
     outcomes     shifts in practice and the measures a service can track (no promised figures)
     oversight    domain-specific risks and safeguards, on top of the six principles

   The case is entirely synthetic: a series of twelve small fires in Sectors C and D of
   the shared synthetic district (cases/sr-0310.js, cases/district.js). People, vehicles, phones
   and addresses are pseudonymous. It is shared by all four demonstrations and the scenario.

   Data model (fain.domain/1): every item has an id that is unique within the domain; the
   context layer (context.js) composes them into global ids such as
   fain:domain/arson-intelligence/use-case/linkage. Evidence rows name their source type in the
   source catalogue (data/sources.js); `uses` lists the use case ids each row feeds.

   Method reference: NFPA 921 for the classification of a fire as incendiary, which the linkage
   work reads from the investigators' findings and never makes itself. None of the listed
   standards governs intelligence practice: the grading and handling schemes shown are
   illustrative, and each service applies its own.
   ===================================================================== */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  else { root.FAIN_DOMAIN_CONTENT = root.FAIN_DOMAIN_CONTENT || {}; root.FAIN_DOMAIN_CONTENT[C.id] = C; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================================================================ 1. OPERATIONAL CHALLENGES */
  const CHALLENGES = {
    lead: { en: 'Small deliberate fires rarely look serious on their own. Seen together, they can show a pattern that no single investigation reveals.', ar: 'نادراً ما تبدو الحرائق الصغيرة المتعمَّدة خطيرة منفردة، لكنها مجتمعةً قد تكشف نمطاً لا يُظهره أي تحقيق بمفرده.' },
    items: [
      { id: 'isolation', icon: 'flame',
        title: { en: 'Incidents are handled in isolation', ar: 'كل حادث يُعالَج بمعزل عن غيره' },
        text: { en: 'Bin, vehicle and derelict building fires are recorded, investigated and closed one at a time, often by different teams. Similar methods, times and places go unnoticed.', ar: 'تُسجَّل حرائق الحاويات والمركبات والمباني المهجورة ويُحقَّق فيها وتُغلق واحداً تلو الآخر، وغالباً من فرق مختلفة، فتمرّ أوجه التشابه في الطريقة والتوقيت والمكان دون ملاحظة.' },
        stake: { en: 'An unseen series can escalate to occupied premises.', ar: 'السلسلة التي لا تُرى قد تتصاعد لتطال مبانيَ مأهولة.' } },
      { id: 'silos', icon: 'layers',
        title: { en: 'Information sits in silos', ar: 'المعلومات موزعة بين جهات منعزلة' },
        text: { en: 'The fire service holds the scene findings, the police hold statements and patrol logs, and partners hold the context: municipal services, landlords, insurers. Each holds part of the picture.', ar: 'تحتفظ جهة الإطفاء بنتائج المسرح، وتحتفظ الشرطة بالإفادات وسجلات الدوريات، وتحتفظ الجهات الشريكة بالسياق: الخدمات البلدية والملّاك وشركات التأمين. ولدى كل منها جزء من الصورة.' },
        stake: { en: 'The detail that connects two incidents is often held by someone else.', ar: 'التفصيل الذي يربط بين حادثين كثيراً ما يكون لدى جهة أخرى.' } },
      { id: 'volume', icon: 'list',
        title: { en: 'Much information, little of it graded', ar: 'معلومات كثيرة، وقليل منها مُقيَّم' },
        text: { en: 'Community reports, patrol notes, open source posts and referrals arrive in volume and of uneven reliability. Without grading, weak information is either over-trusted or lost.', ar: 'تتدفق البلاغات المجتمعية وملاحظات الدوريات ومنشورات المصادر المفتوحة والإحالات بكميات كبيرة وبدرجات موثوقية متفاوتة. ومن دون تقييمها، إما أن يُبالَغ في الثقة بالمعلومة الضعيفة أو تضيع.' },
        stake: { en: 'An ungraded report can steer an investigation the wrong way.', ar: 'بلاغ غير مُقيَّم قد يوجّه التحقيق في الاتجاه الخطأ.' } },
      { id: 'limits', icon: 'lock',
        title: { en: 'Legal and privacy limits', ar: 'القيود القانونية واعتبارات الخصوصية' },
        text: { en: 'Linking people, vehicles and phones uses personal data. Communications and registration data need legal authority, and every step must be necessary and proportionate.', ar: 'يعتمد الربط بين الأشخاص والمركبات والهواتف على بيانات شخصية. وتتطلب بيانات الاتصالات والتسجيل سنداً قانونياً، ويجب أن تكون كل خطوة ضرورية ومتناسبة.' },
        stake: { en: 'Overreach undermines the case and public trust.', ar: 'تجاوز الحدود يُضعف القضية ويهزّ ثقة الجمهور.' } }
    ]
  };

  /* ================================================================ 2. DATA AND EVIDENCE SOURCES */
  const EVIDENCE = {
    lead: { en: 'What the analysis draws on, how each source is handled, and which use cases use it. In the demonstrations every source is synthetic.', ar: 'ما يعتمد عليه التحليل، وكيفية التعامل مع كل مصدر، وحالات الاستخدام التي تستفيد منه. وجميع المصادر في العروض التوضيحية افتراضية.' },
    rows: [
      { id: 'incidents', source: 'incident-records', icon: 'ledger', uses: ['linkage', 'patterns', 'integration'],
        name: { en: 'Fire incident records', ar: 'سجلات حوادث الحريق' },
        gives: { en: 'Date, time, location, premises type and status of each incident', ar: 'تاريخ كل حادث ووقته وموقعه ونوع المنشأة وحالته' },
        handling: { en: 'Analysed under retention and access rules; locations kept only as precise as needed', ar: 'تُحلَّل وفق قواعد الحفظ والوصول، ولا تُحفظ المواقع إلا بالدقة اللازمة' } },
      { id: 'findings', source: 'investigator-notes', icon: 'doc', uses: ['linkage'],
        name: { en: 'Investigators’ origin and cause findings', ar: 'نتائج المحققين في المنشأ والسبب' },
        gives: { en: 'Ignition method, first material ignited, point of access and classification, as recorded', ar: 'طريقة الإشعال وأول مادة اشتعلت وطريقة الوصول والتصنيف، كما سُجّلت' },
        handling: { en: 'The investigator’s record: the linkage reads it and never changes it', ar: 'سجل المحقق، يقرؤه تحليل الربط ولا يغيّره' } },
      { id: 'lab', source: 'lab-results', icon: 'lab', uses: ['linkage'],
        name: { en: 'Fire debris results', ar: 'نتائج تحليل مخلفات الحريق' },
        gives: { en: 'Whether an ignitable liquid residue was detected', ar: 'ما إذا كُشف عن بقايا سوائل قابلة للاشتعال' },
        handling: { en: 'Used only once validated; pending results count as unknown', ar: 'لا تُستخدم إلا بعد التحقق منها، وتُحتسب النتائج المعلّقة غير معروفة' } },
      { id: 'statements', source: 'statements', icon: 'users', uses: ['network'],
        name: { en: 'Witness statements', ar: 'إفادات الشهود' },
        gives: { en: 'Descriptions of people and vehicles seen near incidents', ar: 'أوصاف الأشخاص والمركبات التي شوهدت قرب الحوادث' },
        handling: { en: 'Personal data; witnesses are never the subject of a product', ar: 'بيانات شخصية، ولا يكون الشهود موضوعاً لأي منتج استخباري' } },
      { id: 'registration', source: 'vehicle-registration', icon: 'list', uses: ['network'],
        name: { en: 'Vehicle registration and ownership records', ar: 'سجلات تسجيل المركبات وملكيتها' },
        gives: { en: 'Registered keeper and address of a vehicle', ar: 'المالك المسجَّل للمركبة وعنوانه' },
        handling: { en: 'Checked for a stated purpose; extract date recorded', ar: 'يُطَّلع عليها لغرض محدد، مع تسجيل تاريخ الاستخراج' } },
      { id: 'calls', source: 'communications', icon: 'network', uses: ['network'],
        name: { en: 'Call records', ar: 'سجلات الاتصالات' },
        gives: { en: 'Subscribers and contacts between phones in a set period', ar: 'المشتركون والاتصالات بين الهواتف خلال فترة محددة' },
        handling: { en: 'Obtained under legal authority; minimised to the period and numbers authorised', ar: 'تُطلب بسند قانوني، ويُقتصر على الفترة والأرقام المأذون بها' } },
      { id: 'intel', source: 'intelligence', icon: 'shield', uses: ['network', 'integration'],
        name: { en: 'Intelligence reports and patrol logs', ar: 'التقارير الاستخبارية وسجلات الدوريات' },
        gives: { en: 'Community reports, partner information, patrol logs, open source items and referrals', ar: 'البلاغات المجتمعية ومعلومات الجهات الشريكة وسجلات الدوريات وعناصر المصادر المفتوحة والإحالات' },
        handling: { en: 'Graded by the analyst; the handling code travels with every item and limits who may receive it', ar: 'يقيّمها المحلل، ويرافق رمز التعامل كل عنصر ويحدد من يحق له استلامه' } },
      { id: 'cctv', source: 'cctv', icon: 'video', uses: ['patterns'],
        name: { en: 'CCTV in the focus areas', ar: 'كاميرات المراقبة في مناطق التركيز' },
        gives: { en: 'Movements around incident times', ar: 'التحركات حول أوقات الحوادث' },
        handling: { en: 'Reviewed only for the windows the analyst sets; viewing logged', ar: 'لا تُراجَع إلا للفترات التي يحددها المحلل، ويُسجَّل كل اطلاع' } },
      { id: 'landuse', source: 'land-use', icon: 'map', uses: ['patterns'],
        name: { en: 'Land use and premises data', ar: 'بيانات استخدامات الأراضي والمنشآت' },
        gives: { en: 'Where bin stores, derelict buildings, construction sites and markets are', ar: 'مواقع غرف النفايات والمباني المهجورة ومواقع الإنشاء والأسواق' },
        handling: { en: 'Aggregated; no individual-level data', ar: 'بيانات مجمّعة دون بيانات على مستوى الأفراد' } }
    ]
  };

  /* ================================================================ 3. USE CASES (one per focus area) */
  const USE_CASES = [
    { id: 'linkage', demo: 'linkage', icon: 'link',
      summary: { en: 'Pairwise comparison of incidents on recorded features, with suggested links for the analyst to decide.', ar: 'مقارنة الحوادث زوجاً زوجاً وفق الخصائص المسجّلة، مع روابط مقترحة يقرر المحلل في شأنها.' },
      parts: {
        challenge: { en: 'Similar incidents recorded by different teams are rarely compared, so a series is seen late.', ar: 'نادراً ما تُقارَن الحوادث المتشابهة التي سجّلتها فرق مختلفة، فتُكتشف السلسلة متأخرة.' },
        data: { en: 'Incident records, the investigators’ findings on method, material and access, and laboratory results.', ar: 'سجلات الحوادث، ونتائج المحققين في طريقة الإشعال والمادة وطريقة الوصول، ونتائج المختبر.' },
        capability: { en: 'Compares every pair of incidents feature by feature, shows agreement, difference and missing data, and suggests pairs above a threshold for review.', ar: 'يقارن كل زوج من الحوادث خاصيةً خاصية، ويبيّن مواضع الاتفاق والاختلاف والبيانات الناقصة، ويقترح للمراجعة الأزواج التي تتجاوز حداً معيناً.' },
        decision: { en: 'The analyst marks each suggested pair as linked, not linked or needing more information. Only those decisions form the series proposed to the investigator.', ar: 'يصنّف المحلل كل زوج مقترح: مرتبطان، أو غير مرتبطين، أو بحاجة إلى معلومات إضافية. ومن هذه القرارات وحدها تتشكل السلسلة المقترحة على المحقق.' },
        outcome: { en: 'A possible series surfaced early, with every link traceable to a decision.', ar: 'كشف السلسلة المحتملة مبكراً، مع إمكانية تتبّع كل رابط إلى قرار.' }
      },
      limits: { en: 'Similarity is an indication, not proof of a common offender. Common methods recur by chance or imitation, and missing data lowers comparability.', ar: 'التشابه مؤشر وليس دليلاً على أن الفاعل واحد، فالطرق الشائعة تتكرر مصادفةً أو تقليداً، ونقص البيانات يُضعف قابلية المقارنة.' } },
    { id: 'network', demo: 'network', icon: 'network',
      summary: { en: 'Pseudonymous people, vehicles, phones and addresses linked to incidents, each link with its provenance.', ar: 'أشخاص ومركبات وهواتف وعناوين بأسماء مستعارة مرتبطة بالحوادث، ولكل رابط مصدره.' },
      parts: {
        challenge: { en: 'Connections between people, vehicles and places sit in separate records and are hard to weigh.', ar: 'الصلات بين الأشخاص والمركبات والأماكن موزعة في سجلات منفصلة ويصعب تقدير وزنها.' },
        data: { en: 'Witness statements, registration checks, call records obtained under legal authority, and patrol logs.', ar: 'إفادات الشهود، وفحوص التسجيل، وسجلات الاتصالات التي جرى الحصول عليها بسند قانوني، وسجلات الدوريات.' },
        capability: { en: 'Draws the entities and links in one chart, with the source, strength and status of each link, and filters by link type.', ar: 'يعرض الكيانات والروابط في مخطط واحد، مع مصدر كل رابط وقوته وحالته، ويتيح التصفية حسب نوع الرابط.' },
        decision: { en: 'The analyst confirms or rejects each proposed link. Only entities with a confirmed link to an incident come into scope for any product.', ar: 'يقبل المحلل كل رابط مقترح أو يرفضه، ولا يدخل في نطاق أي منتج إلا الكيانات المرتبطة بحادث برابط مقبول.' },
        outcome: { en: 'A reviewed network that shows what is known, how it is known and what stays out.', ar: 'شبكة جرت مراجعتها تبيّن ما هو معروف، وكيف عُرف، وما يبقى خارج النطاق.' }
      },
      limits: { en: 'A link records an association, not involvement. Strength reflects the quality of the source and nothing more, and the chart shows only what has been recorded.', ar: 'الرابط يسجّل صلة لا تورطاً، والقوة تعكس جودة المصدر لا أكثر، والمخطط لا يُظهر إلا ما سُجّل.' } },
    { id: 'patterns', demo: 'patterns', icon: 'map',
      summary: { en: 'Incidents on the district map and by time of day and weekday, to focus prevention and CCTV review.', ar: 'الحوادث على خريطة المنطقة وحسب وقت اليوم ويوم الأسبوع، لتركيز الوقاية ومراجعة تسجيلات الكاميرات.' },
      parts: {
        challenge: { en: 'Patrols and reviews are spread thin, or follow the last incident rather than the pattern.', ar: 'تتوزع الدوريات والمراجعات على نطاق واسع، أو تلاحق آخر حادث بدلاً من النمط.' },
        data: { en: 'Incident locations and times, land use and premises data, and CCTV coverage.', ar: 'مواقع الحوادث وأوقاتها، وبيانات استخدامات الأراضي والمنشآت، وتغطية الكاميرات.' },
        capability: { en: 'Plays the incidents week by week on the map, shows density around clusters and a time-of-day by weekday table, and states the uncertainty.', ar: 'يعرض الحوادث أسبوعاً بأسبوع على الخريطة، ويبيّن الكثافة حول التجمعات وجدولاً لوقت اليوم حسب يوم الأسبوع، ويوضح درجة عدم اليقين.' },
        decision: { en: 'The analyst chooses the focus areas, time windows and measures, and proposes them to the investigator for tasking.', ar: 'يختار المحلل مناطق التركيز والفترات الزمنية والتدابير، ويقترحها على المحقق للتكليف.' },
        outcome: { en: 'Prevention and CCTV review aimed at the pattern, with displacement watched.', ar: 'وقاية ومراجعة للتسجيلات موجّهتان إلى النمط، مع رصد انتقال الحوادث إلى أماكن أخرى.' }
      },
      limits: { en: 'Twelve incidents is a small sample. A cluster shows where incidents were recorded, which can reflect where people report and where patrols go.', ar: 'اثنا عشر حادثاً عينة صغيرة. والتجمع يبيّن أين سُجّلت الحوادث، وقد يعكس ذلك أماكن الإبلاغ وأماكن الدوريات.' } },
    { id: 'integration', demo: 'intel', icon: 'shield',
      summary: { en: 'Graded intelligence reports matched to incidents and entities, and a summary built only from the analyst’s decisions.', ar: 'تقارير استخبارية مُقيَّمة تُطابَق مع الحوادث والكيانات، وملخص يُبنى من قرارات المحلل وحدها.' },
      parts: {
        challenge: { en: 'Reports of uneven reliability arrive from many sources and are hard to connect and share correctly.', ar: 'تصل التقارير من مصادر كثيرة بدرجات موثوقية متفاوتة، ويصعب ربطها وتعميمها على النحو الصحيح.' },
        data: { en: 'Community reports, partner agency information, patrol logs, open source items and insurer referrals.', ar: 'البلاغات المجتمعية، ومعلومات الجهات الشريكة، وسجلات الدوريات، وعناصر المصادر المفتوحة، وإحالات شركات التأمين.' },
        capability: { en: 'Suggests matches between reports and incidents or entities, with the reason, and checks each dissemination against the report’s handling code, refusing any that breach it and offering the compliant routes.', ar: 'يقترح تطابقات بين التقارير والحوادث أو الكيانات مع ذكر السبب، ويتحقق من كل تعميم في ضوء رمز التعامل الخاص بالتقرير، فيرفض أي تعميم يخالفه ويعرض المسارات المتوافقة معه.' },
        decision: { en: 'The analyst accepts or rejects each match, grades each report and decides who receives it, within its handling code. Only the originator or source handler can authorise more. The investigator receives a summary assembled from those decisions.', ar: 'يقبل المحلل كل تطابق أو يرفضه، ويقيّم كل تقرير، ويقرر من يستلمه ضمن حدود رمز التعامل الخاص به، ولا يملك الإذن بما يتجاوز ذلك إلا مصدر التقرير أو المسؤول عن المصدر. ويتلقى المحقق ملخصاً مبنياً على هذه القرارات.' },
        outcome: { en: 'Graded, traceable intelligence shared with the right people under the right conditions.', ar: 'معلومات استخبارية مُقيَّمة وقابلة للتتبّع تُشارَك مع الجهات المناسبة وبالشروط المناسبة.' }
      },
      limits: { en: 'Matching works on time, place and named identifiers; it does not assess truth. The grading scheme and handling rules shown are illustrative: each service applies its own. The simulation refuses any dissemination the handling code does not permit; it never grants an originator’s permission itself.', ar: 'تقوم المطابقة على الزمان والمكان والمعرّفات المذكورة، ولا تقيّم صحة المعلومة. ونظام التقييم وقواعد التعامل المعروضة توضيحية، إذ تطبّق كل جهة نظامها الخاص. وترفض المحاكاة أي تعميم لا يسمح به رمز التعامل، ولا تمنح من تلقاء نفسها إذن مصدر التقرير.' } }
  ];

  /* ================================================================ 4. DECISION-SUPPORT SCENARIO (flow.js, 1000 × 560) */
  const SCENARIO = {
    id: 'sr-0310', kind: 'synthetic',
    title: { en: 'SR-0310: from separate incidents to a tasked series', ar: 'SR-0310: من حوادث منفصلة إلى سلسلة صدر بشأنها تكليف' },
    scenario: { en: 'The synthetic series end to end: what the analytics flag at each step, and the decisions only the analyst and the investigator take.', ar: 'السلسلة الافتراضية من البداية إلى النهاية: ما تنبّه إليه التحليلات في كل خطوة، والقرارات التي يتخذها المحلل والمحقق وحدهما.' },
    zones: [
      { label: { en: 'Records and reports', ar: 'السجلات والتقارير' }, tone: 'source', x: 30, y: 40, w: 180, h: 480 },
      { label: { en: 'Analytics and AI', ar: 'التحليلات والذكاء الاصطناعي' }, tone: 'ai', x: 240, y: 40, w: 370, h: 360 },
      { label: { en: 'Analyst and investigator', ar: 'المحلل والمحقق' }, tone: 'human', x: 640, y: 40, w: 330, h: 440 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 240, y: 430, w: 370, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'ledger', x: 120, y: 110, name: { en: 'Incident records', ar: 'سجلات الحوادث' }, sub: { en: '12 incidents · findings · lab', ar: '12 حادثاً · النتائج · المختبر' },
        role: { en: 'Twelve incident records with the investigators’ findings and laboratory results.', ar: 'اثنا عشر سجل حادث مع نتائج المحققين ونتائج المختبر.' } },
      { id: 's2', kind: 'source', icon: 'users', x: 120, y: 250, name: { en: 'Statements and checks', ar: 'الإفادات والفحوص' }, sub: { en: 'Witnesses · registers · calls', ar: 'الشهود · السجلات · الاتصالات' },
        role: { en: 'Witness statements, registration checks and call records obtained under legal authority.', ar: 'إفادات الشهود وفحوص التسجيل وسجلات الاتصالات التي جرى الحصول عليها بسند قانوني.' } },
      { id: 's3', kind: 'source', icon: 'shield', x: 120, y: 390, name: { en: 'Intelligence reports', ar: 'التقارير الاستخبارية' }, sub: { en: 'Community · partners · patrol', ar: 'المجتمع · الشركاء · الدوريات' },
        role: { en: 'Five reports: a community report, a partner agency, a patrol log, an open source item and an insurer referral.', ar: 'خمسة تقارير: بلاغ مجتمعي، ومعلومة من جهة شريكة، وسجل دورية، وعنصر من مصدر مفتوح، وإحالة من شركة تأمين.' } },
      { id: 'an1', kind: 'analytics', icon: 'link', x: 322, y: 110, name: { en: 'Linkage analysis', ar: 'تحليل الربط' }, sub: { en: 'Pairwise comparison', ar: 'مقارنة زوجية' },
        role: { en: 'Compares every pair of incidents on seven recorded features.', ar: 'يقارن كل زوج من الحوادث وفق سبع خصائص مسجّلة.' } },
      { id: 'an2', kind: 'analytics', icon: 'network', x: 322, y: 250, name: { en: 'Network and patterns', ar: 'الشبكة والأنماط' }, sub: { en: 'Links · map · time', ar: 'الروابط · الخريطة · الزمن' },
        role: { en: 'Draws the relationship network, maps the incidents over time and matches reports to incidents and entities.', ar: 'يرسم شبكة العلاقات، ويعرض الحوادث على الخريطة عبر الزمن، ويطابق التقارير مع الحوادث والكيانات.' } },
      { id: 'ai1', kind: 'ai', icon: 'aispark', x: 528, y: 110, name: { en: 'Suggested links', ar: 'روابط مقترحة' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'Nine pairs at or above 55% similarity, one of them on incomplete data, each needing the analyst’s decision.', ar: 'تسعة أزواج بنسبة تشابه 55% فأكثر، أحدها ببيانات ناقصة، ويحتاج كل منها إلى قرار المحلل.' } },
      { id: 'ai2', kind: 'ai', icon: 'aispark', x: 528, y: 330, name: { en: 'Patterns and matches', ar: 'الأنماط والتطابقات' }, sub: { en: 'Cluster · peak · matches', ar: 'التجمع · الذروة · التطابقات' },
        role: { en: 'A cluster around Market Street, an evening peak from Thursday to Saturday, and seven suggested matches between reports and incidents or entities.', ar: 'تجمع حول شارع السوق، وذروة مسائية من الخميس إلى السبت، وسبعة تطابقات مقترحة بين التقارير والحوادث أو الكيانات.' } },
      { id: 'h1', kind: 'human', icon: 'badge', x: 805, y: 110, name: { en: 'Linkage decisions', ar: 'قرارات الربط' }, sub: { en: 'Analyst', ar: 'المحلل' },
        role: { en: 'The analyst marks each suggested pair as linked, not linked or needing more information.', ar: 'يصنّف المحلل كل زوج مقترح: مرتبطان، أو غير مرتبطين، أو بحاجة إلى معلومات إضافية.' } },
      { id: 'h2', kind: 'human', icon: 'scale', x: 805, y: 250, name: { en: 'Network and intelligence review', ar: 'مراجعة الشبكة والمعلومات' }, sub: { en: 'Analyst', ar: 'المحلل' },
        role: { en: 'The analyst confirms or rejects each link and match, grades each report and proposes focus areas and time windows.', ar: 'يقبل المحلل كل رابط وتطابق أو يرفضه، ويقيّم كل تقرير، ويقترح مناطق التركيز والفترات الزمنية.' } },
      { id: 'h3', kind: 'human', icon: 'badge', x: 805, y: 400, name: { en: 'Series and tasking', ar: 'السلسلة والتكليف' }, sub: { en: 'Investigator', ar: 'المحقق' },
        role: { en: 'The senior investigator decides whether to treat the incidents as a series and approves the tasking, or asks for more work.', ar: 'يقرر كبير المحققين ما إذا كانت الحوادث ستُعامَل بوصفها سلسلة، ويعتمد التكليف أو يطلب مزيداً من العمل.' } },
      { id: 'r1', kind: 'record', icon: 'list', x: 425, y: 485, name: { en: 'Intelligence log and audit trail', ar: 'السجل الاستخباري وسجل التدقيق' }, sub: { en: 'Disclosable', ar: 'قابل للإفصاح' },
        role: { en: 'Every suggestion, decision, grading and dissemination choice, with the reasons for each, and every dissemination the handling code refused.', ar: 'كل اقتراح وقرار وتقييم وخيار تعميم، مع مبررات كل منها، وكل تعميم رفضه رمز التعامل.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an1', label: { en: 'Recorded features', ar: 'الخصائص المسجّلة' } },
      { id: 'e2', from: 'an1', to: 'ai1', label: { en: 'Nine pairs suggested', ar: 'اقتراح تسعة أزواج' } },
      { id: 'e3', from: 'ai1', to: 'h1', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e4', from: 's2', to: 'an2', label: { en: 'Provenance kept', ar: 'مع حفظ المصدر' } },
      { id: 'e5', from: 's3', to: 'an2' },
      { id: 'e6', from: 'an2', to: 'ai2', label: { en: 'Patterns and matches flagged', ar: 'التنبيه إلى الأنماط والتطابقات' } },
      { id: 'e7', from: 'ai2', to: 'h2', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e8', from: 'h1', to: 'h2', label: { en: 'Proposed series', ar: 'السلسلة المقترحة' } },
      { id: 'e9', from: 'h2', to: 'an2', label: { en: 'Further checks requested', ar: 'طلب فحوص إضافية' } },
      { id: 'e10', from: 'h2', to: 'h3', label: { en: 'Series and tasking proposed', ar: 'اقتراح السلسلة والتكليف' } },
      { id: 'e11', from: 'h3', to: 'r1', label: { en: 'Decision and rationale', ar: 'القرار ومبرراته' } },
      { id: 'e12', from: 'ai2', to: 'r1', label: { en: 'Logged', ar: 'تسجيل' } }
    ],
    steps: [
      { title: { en: 'Twelve incidents, recorded separately', ar: 'اثنا عشر حادثاً سُجّلت منفصلة' },
        text: { en: 'Over ten weeks, twelve small fires in Sectors C and D are recorded and investigated one by one. The linkage analysis compares every pair.', ar: 'خلال عشرة أسابيع، سُجّل اثنا عشر حريقاً صغيراً في القطاعين C وD، وجرى التحقيق فيها واحداً تلو الآخر. ويقارن تحليل الربط كل زوج منها.' },
        nodes: ['s1', 'an1'], edges: ['e1'] },
      { title: { en: 'Similar pairs are suggested', ar: 'اقتراح الأزواج المتشابهة' },
        text: { en: 'Nine pairs reach the suggestion threshold; one rests on only five known features. The analyst marks each as linked, not linked or needing more information.', ar: 'تبلغ تسعة أزواج حد الاقتراح، ويستند أحدها إلى خمس خصائص معروفة فقط. ويصنّف المحلل كلاً منها: مرتبطان، أو غير مرتبطين، أو بحاجة إلى معلومات إضافية.' },
        nodes: ['an1', 'ai1', 'h1'], edges: ['e2', 'e3'] },
      { title: { en: 'Links and reports are brought together', ar: 'جمع الروابط والتقارير' },
        text: { en: 'Statements, registration checks, call records obtained under legal authority and five intelligence reports are placed in one network, each link with its source.', ar: 'توضع الإفادات وفحوص التسجيل وسجلات الاتصالات التي جرى الحصول عليها بسند قانوني وخمسة تقارير استخبارية في شبكة واحدة، ولكل رابط مصدره.' },
        nodes: ['s2', 's3', 'an2'], edges: ['e4', 'e5'] },
      { title: { en: 'Patterns and matches are flagged', ar: 'التنبيه إلى الأنماط والتطابقات' },
        text: { en: 'Nine of the twelve incidents fall in Sector D, and nine between 20:00 and 24:00 from Thursday to Saturday. Seven matches between reports and incidents or entities are suggested. The analyst confirms or rejects each and grades each report.', ar: 'يقع تسعة من الحوادث الاثني عشر في القطاع D، وتسعة بين 20:00 و24:00 من الخميس إلى السبت. وتُقترح سبعة تطابقات بين التقارير والحوادث أو الكيانات، فيقبل المحلل كلاً منها أو يرفضه ويقيّم كل تقرير.' },
        nodes: ['an2', 'ai2', 'h2'], edges: ['e6', 'e7'] },
      { title: { en: 'The analyst assembles the proposal', ar: 'المحلل يُعدّ المقترح' },
        text: { en: 'The linkage decisions give a proposed series. The market stall fire is held back pending the insurer referral, and the analyst asks for a further check on the moped.', ar: 'تُفضي قرارات الربط إلى سلسلة مقترحة. ويُستبعد حريق البسطة مؤقتاً بانتظار نتيجة إحالة شركة التأمين، ويطلب المحلل فحصاً إضافياً بشأن الدراجة النارية.' },
        nodes: ['h1', 'h2', 'an2'], edges: ['e8', 'e9'] },
      { title: { en: 'The investigator decides', ar: 'المحقق يتخذ القرار' },
        text: { en: 'The senior investigator decides whether to treat the incidents as a series and approves evening prevention patrols, CCTV review and secured bin stores, or asks for more work. The system makes no determination.', ar: 'يقرر كبير المحققين ما إذا كانت الحوادث ستُعامَل بوصفها سلسلة، ويعتمد الدوريات الوقائية المسائية ومراجعة التسجيلات وتأمين غرف النفايات، أو يطلب مزيداً من العمل. ولا يتخذ النظام أي قرار.' },
        nodes: ['h2', 'h3'], edges: ['e10'] },
      { title: { en: 'Everything is recorded', ar: 'تسجيل كل شيء' },
        text: { en: 'Each suggestion, link decision, grading and dissemination choice, with its reason, is logged for supervision, review and disclosure, together with every dissemination the handling code refused.', ar: 'يُسجَّل كل اقتراح وقرار ربط وتقييم وخيار تعميم، مع مبرراته، لأغراض الإشراف والمراجعة والإفصاح، ومعه كل تعميم رفضه رمز التعامل.' },
        nodes: ['ai2', 'h3', 'r1'], edges: ['e11', 'e12'] }
    ],
    limitations: { en: 'An illustrative scenario on a synthetic case. Actual linkage criteria, grading schemes, legal authorities and approvals follow each service’s own procedures.', ar: 'سيناريو توضيحي على حالة افتراضية. وتتبع معايير الربط وأنظمة التقييم والسندات القانونية والاعتمادات الفعلية الإجراءات الخاصة بكل جهة.' }
  };

  /* ================================================================ 5. OUTCOMES (shifts and measures, no promised figures) */
  const OUTCOMES = {
    lead: { en: 'The change in practice the domain aims for, and how a service could measure it.', ar: 'التغيير المستهدف في الممارسة، وكيف يمكن للجهة قياسه.' },
    items: [
      { id: 'series', icon: 'link',
        from: { en: 'Small fires closed one by one', ar: 'إغلاق الحرائق الصغيرة واحداً تلو الآخر' },
        to: { en: 'Possible series surfaced early and reviewed by an analyst', ar: 'كشف السلاسل المحتملة مبكراً ومراجعتها من محلل' },
        measure: { en: 'Time from the second similar incident to an analyst’s linkage review', ar: 'الوقت من ثاني حادث مشابه حتى مراجعة المحلل للربط' } },
      { id: 'shared', icon: 'layers',
        from: { en: 'Pieces of the picture held by separate agencies', ar: 'أجزاء الصورة موزعة بين جهات منفصلة' },
        to: { en: 'Information brought together under agreed sharing rules', ar: 'جمع المعلومات وفق قواعد مشاركة متفق عليها' },
        measure: { en: 'Share of series reviews that draw on partner information within its handling conditions', ar: 'نسبة مراجعات السلاسل التي تستفيد من معلومات الجهات الشريكة ضمن شروط التعامل معها' } },
      { id: 'graded', icon: 'shield',
        from: { en: 'Reports of every quality treated alike', ar: 'معاملة التقارير على اختلاف جودتها معاملة واحدة' },
        to: { en: 'Every report graded and every match decided before use', ar: 'تقييم كل تقرير والبتّ في كل تطابق قبل الاستخدام' },
        measure: { en: 'Share of disseminated items with a recorded grading and handling decision', ar: 'نسبة العناصر المعمَّمة التي سُجّل لها تقييم وقرار تعامل' } },
      { id: 'focused', icon: 'target',
        from: { en: 'Patrols spread thin or chasing the last incident', ar: 'دوريات موزعة على نطاق واسع أو تلاحق آخر حادث' },
        to: { en: 'Prevention focused on reviewed patterns, with displacement watched', ar: 'وقاية مركّزة على أنماط جرت مراجعتها، مع رصد انتقال الحوادث' },
        measure: { en: 'Incidents in and around focus areas before and after tasking, reviewed for displacement', ar: 'الحوادث داخل مناطق التركيز وحولها قبل التكليف وبعده، مع مراجعة انتقالها' } }
    ],
    note: { en: 'Measures, baselines and targets are agreed with the participating services. None are claimed here.', ar: 'يُتفق على المؤشرات وخطوط الأساس والمستهدفات مع الجهات المشاركة، ولا يُدّعى أي منها هنا.' },
    preconditions: [
      { en: 'Method, access and laboratory results recorded consistently in incident records', ar: 'تسجيل طريقة الإشعال وطريقة الوصول ونتائج المختبر في سجلات الحوادث بصورة متسقة' },
      { en: 'Information-sharing agreements and legal authorities in place before data is linked', ar: 'وجود اتفاقيات لتبادل المعلومات وسندات قانونية قبل ربط البيانات' },
      { en: 'Staff trained in linkage analysis, intelligence grading and bias awareness', ar: 'كوادر مدرَّبة على تحليل الربط وتقييم المعلومات الاستخبارية والوعي بالتحيز' }
    ]
  };

  /* ================================================================ 6. RESPONSIBLE AI AND OVERSIGHT (domain-specific) */
  const OVERSIGHT = {
    lead: { en: 'The risks specific to arson and criminal intelligence work, and the safeguard built into each use case.', ar: 'المخاطر الخاصة بالعمل الاستخباري في قضايا الحرق العمد والجرائم، والضمانة المدمجة في كل حالة استخدام.' },
    items: [
      { id: 'linkage-bias', icon: 'search', uses: ['linkage', 'patterns'],
        risk: { en: 'Similarity read as a common offender, then confirmed by selection', ar: 'قراءة التشابه على أنه دليل على فاعل واحد، ثم تأكيده بالانتقاء' },
        safeguard: { en: 'Similarity is shown feature by feature, with unknowns counted. Each link is the analyst’s decision, needing more information is always an option, and the series is built from decisions only.', ar: 'يُعرض التشابه خاصيةً خاصية مع احتساب الخصائص غير المعروفة. وكل رابط قرار للمحلل، وخيار طلب معلومات إضافية متاح دائماً، ولا تُبنى السلسلة إلا من القرارات.' } },
      { id: 'association', icon: 'network', uses: ['network', 'integration'],
        risk: { en: 'Association read as involvement', ar: 'قراءة الصلة على أنها تورط' },
        safeguard: { en: 'Every link shows its source and strength. Proposed links stay dashed until the analyst confirms them, and entities without a confirmed link to an incident stay dimmed and out of any product.', ar: 'يُظهر كل رابط مصدره وقوته، وتبقى الروابط المقترحة متقطعة حتى يقبلها المحلل، وتبقى الكيانات غير المرتبطة بحادث برابط مقبول باهتة وخارج أي منتج.' } },
      { id: 'proportionality', icon: 'lock', uses: ['network', 'integration'],
        risk: { en: 'Personal data used beyond what is lawful and necessary', ar: 'استخدام بيانات شخصية بما يتجاوز المشروع والضروري' },
        safeguard: { en: 'Call and registration data are used only under legal authority, minimised to the request. Witnesses and household members never become subjects, and keeper details stay in the case file.', ar: 'لا تُستخدم بيانات الاتصالات والتسجيل إلا بسند قانوني وفي حدود الطلب. ولا يصبح الشهود وأفراد الأسر موضوعاً لأي منتج، وتبقى بيانات المالكين في ملف القضية.' } },
      { id: 'feedback', icon: 'target', uses: ['patterns'],
        risk: { en: 'Hot spot patrols feed their own data', ar: 'دوريات النقاط الساخنة تغذي بياناتها بنفسها' },
        safeguard: { en: 'More patrols record more incidents where they patrol. Focus areas are time-limited and reviewed against before-and-after data and nearby areas for displacement, and small samples are flagged.', ar: 'كثرة الدوريات تعني تسجيل حوادث أكثر حيث تكون. لذا تُحدَّد مناطق التركيز بمدة، وتُراجَع في ضوء بيانات ما قبل التكليف وما بعده والمناطق المجاورة لرصد انتقال الحوادث، ويُنبَّه إلى صغر العينات.' } },
      { id: 'grading', icon: 'shield', uses: ['integration'],
        risk: { en: 'Low-grade information gains weight as it travels', ar: 'المعلومة الضعيفة تكتسب وزناً كلما انتقلت' },
        safeguard: { en: 'The analyst grades every report before use, accepts or rejects matches one by one, and the grading and handling code travel with each item. Dissemination outside the handling code is refused: the analyst is offered a sanitised summary, the permitted group or a request to the originator, and every attempt is logged.', ar: 'يقيّم المحلل كل تقرير قبل استخدامه، ويقبل التطابقات أو يرفضها واحداً واحداً، ويرافق التقييم ورمز التعامل كل عنصر. ويُرفض أي تعميم يتجاوز رمز التعامل، ويُعرض على المحلل بدلاً منه ملخص منقّح أو المشاركة ضمن الفئة المسموح بها أو طلب إذن مصدر التقرير، وتُسجَّل كل محاولة.' } },
      { id: 'audit', icon: 'list', uses: ['linkage', 'network', 'patterns', 'integration'],
        risk: { en: 'Link decisions that cannot be reconstructed', ar: 'قرارات ربط يتعذر تتبّعها لاحقاً' },
        safeguard: { en: 'Every suggestion, link decision, grading and dissemination choice is logged with who made it and when, for supervision, review and disclosure.', ar: 'يُسجَّل كل اقتراح وقرار ربط وتقييم وخيار تعميم، مع من اتخذه ومتى، لأغراض الإشراف والمراجعة والإفصاح.' } }
    ]
  };

  /* ================================================================ STRINGS FOR THE DEMONSTRATIONS */
  const UI = {
    caseLabel: { en: 'Synthetic case', ar: 'حالة افتراضية' },
    // shared
    stPending: { en: 'Awaiting decision', ar: 'بانتظار القرار' },
    stLow: { en: 'low', ar: 'منخفضة' },
    stMedium: { en: 'medium', ar: 'متوسطة' },
    stHigh: { en: 'high', ar: 'مرتفعة' },
    // 01 linkage
    lkTitle: { en: 'Cross-case linkage', ar: 'الربط بين القضايا' },
    lkShow: { en: 'Show', ar: 'العرض' },
    lkShowAll: { en: 'All pairs', ar: 'جميع الأزواج' },
    lkShowSug: { en: 'Suggested pairs', ar: 'الأزواج المقترحة' },
    lkProgress: { en: 'Suggested pairs decided: {n} of {t}', ar: 'الأزواج المقترحة التي بُتّ فيها: {n} من {t}' },
    lkMatrix: { en: 'Similarity between incidents, in per cent of the features known for both', ar: 'التشابه بين الحوادث، نسبةً مئوية من الخصائص المعروفة لكليهما' },
    lkKnown: { en: '{n} of {t} features known', ar: 'الخصائص المعروفة: {n} من {t}' },
    lkSuggested: { en: 'Suggested', ar: 'مقترح' },
    lkNotSuggested: { en: 'Not suggested', ar: 'غير مقترح' },
    lgSuggested: { en: 'Suggested for review', ar: 'مقترح للمراجعة' },
    lgLinked: { en: 'Linked by the analyst', ar: 'ربطه المحلل' },
    lgInfo: { en: 'Needs more information', ar: 'بحاجة إلى معلومات إضافية' },
    lgNot: { en: 'Not linked', ar: 'غير مرتبط' },
    lgLow: { en: 'Five or fewer features known', ar: 'خمس خصائص معروفة أو أقل' },
    lgMember: { en: 'In a series', ar: 'ضمن سلسلة' },
    lkCaution: { en: 'Similarity is an indication, not proof of a common offender. Common methods recur by chance or imitation, and missing data lowers comparability.', ar: 'التشابه مؤشر وليس دليلاً على أن الفاعل واحد، فالطرق الشائعة تتكرر مصادفةً أو تقليداً، ونقص البيانات يُضعف قابلية المقارنة.' },
    lkSeries: { en: 'The series from your decisions', ar: 'السلسلة وفق قراراتك' },
    lkSeriesN: { en: 'Incidents in a series: {n}', ar: 'الحوادث ضمن سلسلة: {n}' },
    lkWeeks: { en: 'Week of the series', ar: 'أسبوع السلسلة' },
    lkIncidents: { en: 'Incidents', ar: 'الحوادث' },
    colIncident: { en: 'Incident', ar: 'الحادث' },
    colWhen: { en: 'Day, date and time', ar: 'اليوم والتاريخ والوقت' },
    colPremises: { en: 'Premises', ar: 'المنشأة' },
    colMethod: { en: 'Ignition method', ar: 'طريقة الإشعال' },
    colAccelerant: { en: 'Accelerant', ar: 'المادة المسرِّعة' },
    colStatus: { en: 'Status', ar: 'الحالة' },
    lkPair: { en: 'Pair comparison', ar: 'مقارنة الزوج' },
    lkSimText: { en: 'similarity on the features known for both', ar: 'نسبة التشابه في الخصائص المعروفة لكليهما' },
    lkLowNote: { en: 'Five or fewer features are known for this pair. Missing data lowers comparability: a high score on few features is weak.', ar: 'لا تُعرف لهذا الزوج سوى خمس خصائص أو أقل. ونقص البيانات يُضعف قابلية المقارنة، فالنسبة المرتفعة على خصائص قليلة دلالتها ضعيفة.' },
    lkFeature: { en: 'Feature', ar: 'الخاصية' },
    lkResult: { en: 'Result', ar: 'النتيجة' },
    mAgree: { en: 'Agrees', ar: 'متطابقة' },
    mDiffer: { en: 'Differs', ar: 'مختلفة' },
    mUnknown: { en: 'Unknown: missing in a record', ar: 'غير معروفة: ناقصة في أحد السجلين' },
    lkDecide: { en: 'Analyst decision on this pair', ar: 'قرار المحلل بشأن هذا الزوج' },
    lkDecideSug: { en: 'Suggested for review. Decide whether the pair is a lead for investigation.', ar: 'مقترح للمراجعة. قرّر ما إذا كان هذا الزوج خيطاً للتحقيق.' },
    lkDecideAny: { en: 'Not suggested, but you may record a decision on any pair.', ar: 'غير مقترح، ويمكنك مع ذلك تسجيل قرار بشأن أي زوج.' },
    lkDecided: { en: 'Recorded by the analyst: {d}', ar: 'سجّل المحلل: {d}' },
    lkNext: { en: 'Next pair awaiting a decision ({n} left)', ar: 'الزوج التالي بانتظار القرار (المتبقي {n})' },
    lkSugTitle: { en: 'Suggested pairs', ar: 'الأزواج المقترحة' },
    stLinked: { en: 'Linked', ar: 'مرتبطان' },
    stNot: { en: 'Not linked', ar: 'غير مرتبطين' },
    stInfo: { en: 'More information', ar: 'معلومات إضافية' },
    lkGate: { en: 'Propose the series for tasking', ar: 'اقتراح السلسلة للتكليف' },
    lkGateWait: { en: 'Decide every suggested pair first ({n} left)', ar: 'يجب البتّ في كل زوج مقترح أولاً (المتبقي {n})' },
    lkGateDone: { en: 'Series proposed by the analyst for the investigator’s tasking decision: {list}. Pairs needing more information: {n}. Similarity scores are kept as indications only.', ar: 'اقترح المحلل السلسلة ليقرر المحقق التكليف بشأنها: {list}. الأزواج التي تحتاج إلى معلومات إضافية: {n}. وتُحفظ نسب التشابه بوصفها مؤشرات فقط.' },
    lkGateNone: { en: 'No pair linked by the analyst: the incidents stay separate and no series is proposed.', ar: 'لم يربط المحلل أي زوج، فتبقى الحوادث منفصلة ولا تُقترح أي سلسلة.' },
    // 02 network
    nwTitle: { en: 'Relationship network', ar: 'شبكة العلاقات' },
    nwAssocT: { en: 'Association is not involvement.', ar: 'الصلة لا تعني التورط.' },
    nwAssoc: { en: 'A link shows that two things were recorded together. It says nothing about what anyone did; only the investigation can establish involvement.', ar: 'يبيّن الرابط أن أمرين سُجّلا معاً، ولا يقول شيئاً عمّا فعله أي شخص، والتحقيق وحده يمكنه إثبات التورط.' },
    nwFilter: { en: 'Link type', ar: 'نوع الرابط' },
    nwAll: { en: 'All links', ar: 'جميع الروابط' },
    nwProgress: { en: 'Proposed links decided: {n} of {t}', ar: 'الروابط المقترحة التي بُتّ فيها: {n} من {t}' },
    lgProposed: { en: 'Proposed, awaiting the analyst', ar: 'مقترح، بانتظار المحلل' },
    lgConfirmed: { en: 'Confirmed by the analyst', ar: 'قبِله المحلل' },
    lgRejected: { en: 'Rejected by the analyst', ar: 'رفضه المحلل' },
    lgContext: { en: 'Recorded fact', ar: 'واقعة مسجّلة' },
    lgDimmed: { en: 'Out of scope', ar: 'خارج النطاق' },
    nwHelp: { en: 'Select a node or a link to see its provenance. Line width shows the strength of the source.', ar: 'اختر عقدة أو رابطاً لعرض مصدره. ويدل سُمك الخط على قوة المصدر.' },
    nwLink: { en: 'Selected link', ar: 'الرابط المحدد' },
    nwEntity: { en: 'Selected entity', ar: 'الكيان المحدد' },
    nwStrength: { en: 'Strength {s} · {v}', ar: 'القوة {s} · {v}' },
    nwStConfirmed: { en: 'Confirmed', ar: 'مقبول' },
    nwStRejected: { en: 'Rejected', ar: 'مرفوض' },
    nwStContext: { en: 'Recorded fact', ar: 'واقعة مسجّلة' },
    nwContext: { en: 'A recorded fact, not an association to assess. It brings no one into scope.', ar: 'واقعة مسجّلة وليست صلة تستدعي التقييم، ولا تُدخل أحداً في النطاق.' },
    nwDecide: { en: 'Analyst decision', ar: 'قرار المحلل' },
    nwConfirm: { en: 'Confirm link', ar: 'قبول الرابط' },
    nwReject: { en: 'Reject link', ar: 'رفض الرابط' },
    nwConfirmed: { en: 'Confirmed by the analyst on the stated source.', ar: 'قبِله المحلل استناداً إلى المصدر المذكور.' },
    nwRejected: { en: 'Rejected by the analyst. Kept in the record, excluded from the analysis.', ar: 'رفضه المحلل، ويبقى في السجل مستبعداً من التحليل.' },
    nwIsIncident: { en: 'Incident record.', ar: 'سجل حادث.' },
    nwWitness: { en: 'Witness: never a subject. Contact only through the investigator.', ar: 'شاهد، ولا يكون موضوعاً لأي منتج، والتواصل معه عبر المحقق فقط.' },
    nwInScope: { en: 'In scope: confirmed link to {list}.', ar: 'ضمن النطاق: رابط مقبول مع {list}.' },
    nwOutScope: { en: 'Out of scope: no confirmed link to an incident. Dimmed and excluded from any product.', ar: 'خارج النطاق: لا رابط مقبول بأي حادث، فيظهر باهتاً ويُستبعد من أي منتج.' },
    nwLinks: { en: 'Links', ar: 'الروابط' },
    nwPending: { en: 'Proposed links', ar: 'الروابط المقترحة' },
    nwScope: { en: 'Scope for any product', ar: 'نطاق أي منتج استخباري' },
    nwInN: { en: 'In scope: {n}', ar: 'ضمن النطاق: {n}' },
    nwOutN: { en: 'Out of scope: {n}', ar: 'خارج النطاق: {n}' },
    nwNoneIn: { en: 'None yet. Entities come into scope only through links you confirm.', ar: 'لا يوجد بعد، ولا تدخل الكيانات النطاق إلا عبر الروابط التي تقبلها.' },
    nwProportion: { en: 'Proportionality: call and registration data are used only under legal authority. Keepers, household members and witnesses stay in the case file, not in products.', ar: 'التناسب: لا تُستخدم بيانات الاتصالات والتسجيل إلا بسند قانوني، ويبقى المالكون وأفراد الأسر والشهود في ملف القضية لا في المنتجات الاستخبارية.' },
    nwGate: { en: 'Record the network review', ar: 'تسجيل مراجعة الشبكة' },
    nwGateWait: { en: 'Confirm or reject every proposed link first ({n} left)', ar: 'يجب قبول كل رابط مقترح أو رفضه أولاً (المتبقي {n})' },
    nwGateDone: { en: 'Network review recorded by the analyst: {c} links confirmed, {r} rejected, {n} entities in scope. Association is not involvement.', ar: 'سجّل المحلل مراجعة الشبكة: الروابط المقبولة {c}، والمرفوضة {r}، والكيانات ضمن النطاق {n}. والصلة لا تعني التورط.' },
    // 03 patterns
    ptTitle: { en: 'Geographic and temporal patterns', ar: 'الأنماط الجغرافية والزمنية' },
    ptLayers: { en: 'Map layers', ar: 'طبقات الخريطة' },
    ptPins: { en: 'Incidents', ar: 'الحوادث' },
    ptDensity: { en: 'Incidents and density', ar: 'الحوادث والكثافة' },
    ptShown: { en: 'Up to week {w}: {n} of {t} incidents', ar: 'حتى الأسبوع {w}: الحوادث الظاهرة {n} من {t}' },
    ptMap: { en: 'Sectors C and D of the synthetic district', ar: 'القطاعان C وD من المنطقة الافتراضية' },
    ptWeek: { en: 'Week of the series', ar: 'أسبوع السلسلة' },
    ptWeekOut: { en: 'Week {n}', ar: 'الأسبوع {n}' },
    lgArea: { en: 'Candidate focus area', ar: 'منطقة تركيز مرشحة' },
    lgAreaOn: { en: 'Chosen by the analyst', ar: 'اختارها المحلل' },
    ptWeekly: { en: 'Incidents per week', ar: 'الحوادث في كل أسبوع' },
    ptWeeklyHelp: { en: 'Select a week to show the map at that point.', ar: 'اختر أسبوعاً لعرض الخريطة حتى ذلك الأسبوع.' },
    ptHeat: { en: 'Time of day by weekday', ar: 'وقت اليوم حسب يوم الأسبوع' },
    ptHeatHelp: { en: 'Hours in rows, weekdays in columns. Select a cell to pick out its incidents on the map.', ar: 'الساعات في الصفوف وأيام الأسبوع في الأعمدة. اختر خانة لإبراز حوادثها على الخريطة.' },
    ptIndications: { en: 'Indications for the analyst', ar: 'مؤشرات للمحلل' },
    ptTooFew: { en: 'Too few incidents so far to describe a pattern.', ar: 'عدد الحوادث حتى الآن أقل من أن يصف نمطاً.' },
    ptClusterT: { en: 'Cluster in Sector D', ar: 'تجمع في القطاع D' },
    ptCluster: { en: '{n} of {t} incidents in Sector D, most within 1 km of Market Street.', ar: 'الحوادث في القطاع D: {n} من {t}، ومعظمها على بعد كيلومتر واحد من شارع السوق.' },
    ptPeakT: { en: 'Evening peak, Thursday to Saturday', ar: 'ذروة مسائية من الخميس إلى السبت' },
    ptPeak: { en: '{n} of {t} incidents between 20:00 and 24:00 on a Thursday, Friday or Saturday.', ar: 'الحوادث بين 20:00 و24:00 أيام الخميس والجمعة والسبت: {n} من {t}.' },
    ptUncertainT: { en: 'Uncertainty', ar: 'درجة عدم اليقين' },
    ptUncertain: { en: 'A small sample: with {t} incidents, one more or one fewer moves each share by about {p} points. Treat both patterns as working indications.', ar: 'العينة صغيرة: بهذا العدد من الحوادث ({t})، يغيّر حادث واحد زائد أو ناقص كل نسبة بنحو {p} نقطة مئوية. لذا يُعامَل النمطان بوصفهما مؤشرين أوليين.' },
    ptDecide: { en: 'Tasking proposal', ar: 'مقترح التكليف' },
    ptAreas: { en: 'Focus areas', ar: 'مناطق التركيز' },
    ptWindows: { en: 'Time windows', ar: 'الفترات الزمنية' },
    ptMeasures: { en: 'Measures', ar: 'التدابير' },
    ptDisplacement: { en: 'Displacement: fires may move to nearby streets or other times once an area is patrolled. Watch the surrounding area and review after four weeks.', ar: 'انتقال الحوادث: قد تنتقل الحرائق إلى شوارع مجاورة أو أوقات أخرى عند تسيير الدوريات في منطقة ما، لذا تُرصد المناطق المحيطة وتُراجَع النتائج بعد أربعة أسابيع.' },
    ptOverPolicing: { en: 'Twelve incidents do not justify sustained policing of a neighbourhood. Prefer short, reviewed measures, including prevention with partners.', ar: 'اثنا عشر حادثاً لا تبرر تكثيفاً أمنياً مستمراً في حيّ بعينه. ويُفضَّل اتخاذ تدابير قصيرة المدة تخضع للمراجعة، بما فيها الوقاية بالتعاون مع الشركاء.' },
    ptGate: { en: 'Record the tasking proposal', ar: 'تسجيل مقترح التكليف' },
    ptGateWait: { en: 'Choose at least one focus area, one time window and one measure', ar: 'اختر منطقة تركيز وفترة زمنية وتدبيراً واحداً على الأقل' },
    ptGateDone: { en: 'Tasking proposal recorded by the analyst for the investigator: {a}; {w}; {m}. Review after four weeks, including nearby areas.', ar: 'سجّل المحلل مقترح التكليف لعرضه على المحقق: {a}؛ {w}؛ {m}. وتُراجَع النتائج بعد أربعة أسابيع، بما في ذلك المناطق المجاورة.' },
    // 04 intelligence integration
    inTitle: { en: 'Criminal intelligence integration', ar: 'تكامل المعلومات الجنائية' },
    inProgress: { en: 'Matches decided: {a} of {b} · reports ready for the summary: {c} of {d}', ar: 'التطابقات التي بُتّ فيها: {a} من {b} · التقارير الجاهزة للملخص: {c} من {d}' },
    inBoard: { en: 'Suggested matches between reports and incidents or entities', ar: 'التطابقات المقترحة بين التقارير والحوادث أو الكيانات' },
    inReport: { en: 'Report', ar: 'التقرير' },
    lgMatch: { en: 'Suggested match and its strength', ar: 'تطابق مقترح وقوته' },
    inAccepted: { en: 'Accepted by the analyst', ar: 'قبِله المحلل' },
    inRejected: { en: 'Rejected by the analyst', ar: 'رفضه المحلل' },
    inStrength: { en: 'Match strength {v}', ar: 'قوة التطابق {v}' },
    inReceived: { en: 'Received {d} · {from}', ar: 'ورد في {d} · {from}' },
    inMatches: { en: 'Suggested matches', ar: 'التطابقات المقترحة' },
    inAccept: { en: 'Accept match', ar: 'قبول التطابق' },
    inReject: { en: 'Reject match', ar: 'رفض التطابق' },
    inGrading: { en: 'Grading by the analyst', ar: 'تقييم المحلل' },
    inSource: { en: 'Source evaluation', ar: 'تقييم المصدر' },
    inInfo: { en: 'Information assessment', ar: 'تقييم المعلومة' },
    inIllustrative: { en: 'Illustrative grading: each service applies its own scheme.', ar: 'تقييم توضيحي، إذ تطبّق كل جهة نظامها الخاص.' },
    inDissem: { en: 'Dissemination within the handling code', ar: 'التعميم ضمن حدود رمز التعامل' },
    inShare: { en: 'Share report', ar: 'مشاركة التقرير' },
    inShareFull: { en: 'Share full report', ar: 'مشاركة التقرير كاملاً' },
    inUseBtn: { en: 'Record this use', ar: 'تسجيل هذا الاستخدام' },
    inNoDissemBtn: { en: 'Do not disseminate', ar: 'عدم التعميم' },
    inNoneRec: { en: 'Recorded by the analyst: not disseminated.', ar: 'سجّل المحلل: دون تعميم.' },
    inStFull: { en: 'Shared: full report', ar: 'تمت المشاركة: التقرير كاملاً' },
    inStSanitised: { en: 'Shared: sanitised summary', ar: 'تمت المشاركة: ملخص منقّح' },
    inStUse: { en: 'Use recorded', ar: 'سُجّل الاستخدام' },
    inByConsent: { en: 'with the agreement of {who} (simulated)', ar: 'بموافقة {who} (محاكاة)' },
    inStRequested: { en: 'Requested · awaiting {who}', ar: 'طُلب الإذن · بانتظار {who}' },
    inStAgreed: { en: 'Agreed by {who} (simulated)', ar: 'وافق {who} (محاكاة)' },
    inStDeclined: { en: 'Declined by {who} (simulated)', ar: 'رفض {who} (محاكاة)' },
    inBlockedT: { en: 'Blocked by handling code {code}', ar: 'رُفض الإجراء بموجب رمز التعامل {code}' },
    inBlkRecipient: { en: '{code} does not permit dissemination to {to}.', ar: 'لا يسمح الرمز {code} بالتعميم على: {to}.' },
    inBlkLevel: { en: '{code} permits only a sanitised summary for {to}, not the full report.', ar: 'لا يسمح الرمز {code} بإرسال التقرير كاملاً إلى: {to}، بل بملخص منقّح فقط.' },
    inBlkUse: { en: '{code} does not permit this use: {to}.', ar: 'لا يسمح الرمز {code} بهذا الاستخدام: {to}.' },
    inBlkWho: { en: 'Only {who} can authorise a change: {from}.', ar: 'لا يملك الإذن بأي تغيير إلا {who}: {from}.' },
    inRoutes: { en: 'Compliant routes', ar: 'مسارات متوافقة مع رمز التعامل' },
    inRouteSanitised: { en: 'Send a sanitised summary to {to}', ar: 'إرسال ملخص منقّح إلى: {to}' },
    inRouteGroup: { en: 'Share within the permitted group only: {list}', ar: 'المشاركة ضمن الفئة المسموح بها فقط: {list}' },
    inRouteRequest: { en: 'Request permission from {who}', ar: 'طلب الإذن من {who}' },
    inSanitisedT: { en: 'Sanitised summary, as it would be sent', ar: 'الملخص المنقّح كما سيُرسل' },
    inSimulate: { en: 'Simulate {role} response', ar: 'محاكاة ردّ {role}' },
    inSimulated: { en: 'Simulated', ar: 'محاكاة' },
    inSimNote: { en: 'You act as the {role}. The simulation never answers on its own, and nothing is granted until you do.', ar: 'تؤدي هنا دور {role}. ولا تُجيب المحاكاة من تلقاء نفسها، ولا يُمنح أي إذن قبل ردّك.' },
    inSimAgree: { en: 'Agrees (simulated)', ar: 'يوافق (محاكاة)' },
    inSimDecline: { en: 'Declines (simulated)', ar: 'يرفض (محاكاة)' },
    inLvUse: { en: 'Use', ar: 'استخدام' },
    inAudit: { en: 'Dissemination audit', ar: 'سجل تدقيق التعميم' },
    inAuditN: { en: 'Permitted {p} · blocked {b} · requested {q}', ar: 'مسموح {p} · مرفوض {b} · طُلب الإذن {q}' },
    inAuditNone: { en: 'No dissemination attempted yet.', ar: 'لم تجرِ أي محاولة تعميم بعد.' },
    inAuditSession: { en: 'Session clock, this session only: nothing is kept.', ar: 'بساعة الجلسة ولهذه الجلسة فقط، ولا يُحفظ شيء.' },
    inColTime: { en: 'Time', ar: 'الوقت' },
    inColTo: { en: 'Recipient or use', ar: 'الجهة المستلمة أو الاستخدام' },
    inColCode: { en: 'Code', ar: 'الرمز' },
    inColOutcome: { en: 'Outcome', ar: 'النتيجة' },
    inOutPermitted: { en: 'Permitted', ar: 'مسموح' },
    inOutBlocked: { en: 'Blocked', ar: 'مرفوض' },
    inOutRequested: { en: 'Requested', ar: 'طُلب الإذن' },
    inOutAgreed: { en: 'Agreed (simulated)', ar: 'موافقة (محاكاة)' },
    inOutDeclined: { en: 'Declined (simulated)', ar: 'رفض (محاكاة)' },
    inRules: { en: 'Handling rules (illustrative)', ar: 'قواعد التعامل (توضيحية)' },
    inRuleFull: { en: 'Full', ar: 'كامل' },
    inRuleSanitised: { en: 'Summary', ar: 'ملخص' },
    inRuleYes: { en: 'Yes', ar: 'نعم' },
    inRuleNo: { en: 'No', ar: 'لا' },
    inRulesNote: { en: 'The simulation checks every dissemination against this table and refuses any that breaches it.', ar: 'تتحقق المحاكاة من كل تعميم في ضوء هذا الجدول، وترفض أي تعميم يخالفه.' },
    listSep: { en: ', ', ar: '، ' },
    inNotIncluded: { en: 'No accepted match: this report stays out of the summary.', ar: 'لا تطابق مقبول، فيبقى هذا التقرير خارج الملخص.' },
    inScheme: { en: 'Grading scheme (illustrative)', ar: 'نظام التقييم (توضيحي)' },
    inHandlingCodes: { en: 'Handling codes', ar: 'رموز التعامل' },
    inGate: { en: 'Produce the intelligence summary', ar: 'إعداد الملخص الاستخباري' },
    inGateWait: { en: 'Decide every match, then grade and set dissemination for each report with an accepted match ({m} matches and {r} reports to go)', ar: 'يجب البتّ في كل تطابق، ثم تقييم كل تقرير له تطابق مقبول وتحديد تعميمه (المتبقي: تطابقات {m}، وتقارير {r})' },
    inGateDone: { en: 'Intelligence summary assembled from the analyst’s decisions on {n} reports. Showcase session only.', ar: 'أُعدّ الملخص الاستخباري من قرارات المحلل بشأن التقارير ({n}). لجلسة العرض فقط.' },
    inSummary: { en: 'Intelligence summary', ar: 'الملخص الاستخباري' },
    inSumHead: { en: 'Intelligence summary, case {ref}', ar: 'الملخص الاستخباري، القضية {ref}' },
    inColReport: { en: 'Report', ar: 'التقرير' },
    inColGrade: { en: 'Grading', ar: 'التقييم' },
    inColHandling: { en: 'Handling', ar: 'التعامل' },
    inColLinked: { en: 'Matched to', ar: 'مطابق مع' },
    inColRecipients: { en: 'Recipients', ar: 'الجهات المستلمة' },
    inNoDissem: { en: 'Not disseminated', ar: 'دون تعميم' },
    inSumSanitised: { en: '{to} (sanitised summary)', ar: '{to} (ملخص منقّح)' },
    inSumConsent: { en: '(agreed by {who}, simulated)', ar: '(بموافقة {who}، محاكاة)' },
    inSumPending: { en: 'Requested · awaiting {who}: {list}', ar: 'طُلب الإذن · بانتظار {who}: {list}' },
    inSumAudit: { en: 'Dissemination audit this session: {p} permitted, {b} blocked, {q} requested.', ar: 'سجل تدقيق التعميم في هذه الجلسة: مسموح {p}، ومرفوض {b}، وطُلب الإذن {q}.' },
    inExcluded: { en: 'Not included, match rejected: {list}', ar: 'غير مُدرج لرفض التطابق: {list}' },
    inNoneExcluded: { en: 'No match was rejected.', ar: 'لم يُرفض أي تطابق.' },
    inTemplate: { en: 'Assembled from the analyst’s decisions only, in a fixed template. No text is generated.', ar: 'مُعدّ من قرارات المحلل وحدها وفق قالب ثابت، ولا يُولَّد أي نص.' }
  };

  return {
    schema: 'fain.domain/1', id: 'arson-intelligence', version: 'FAIN_ARSON_INTELLIGENCE_D1', status: 'draft', reviewed: '2026-12-06',
    case: 'sr-0310', references: ['nfpa-921'],
    challenges: CHALLENGES, evidence: EVIDENCE, useCases: USE_CASES, scenario: SCENARIO,
    outcomes: OUTCOMES, oversight: OVERSIGHT, ui: UI
  };
});
