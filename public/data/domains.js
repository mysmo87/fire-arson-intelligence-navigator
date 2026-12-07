'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: INVESTIGATION DOMAINS (catalogue)

   The data-driven domain template (domain.js) reads everything from here. Nothing about a
   domain is written in the page code.

   This file holds:
     - the seven domains in the agreed order, with their focus areas exactly as briefed
     - the eight sections every use case page follows
     - the content labels every item declares, so a visitor can always tell synthetic data,
       an AI indication, an investigator decision and an illustrative capability apart
     - the review status of each domain (phase-gated: framework, draft, in review, approved)
     - the interface strings of the domain pages (English and Arabic)

   This catalogue holds each domain's identity, focus areas and the structure of its page.
   Domain content (challenges, evidence sources, use cases, scenarios, outcomes and safeguards)
   lives in one file per domain (content/<id>.js, registered in FAIN_DOMAIN_CONTENT) and is
   reviewed and approved one domain at a time. Phase 2: all seven domains await validation (an internal status, never shown to visitors).

   Rules for all content (checked by test/domains.test.js):
     - Data is synthetic and sanitised. No real case, person, address or record.
     - AI output is never presented as a verified forensic finding, an origin or cause
       determination, or an established determination of criminal responsibility.
     - AI informs. People decide: a named person makes every decision, at every step.
     - Operational outcomes, not technology products or suppliers.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_DOMAINS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* the seven domains, in the agreed order. `focus` lists the areas from the programme brief, in
     order (British spelling). `motif` names the schematic visual drawn by motifs.js. Accents run
     from warm (the fire scene) to cool (intelligence), following the investigative journey. */
  const DOMAINS = [
    { id: 'emergency-response', num: '01', icon: 'siren', motif: 'command', accent: '#FF6B3D', status: 'draft',
      title: { en: 'Firefighting & Emergency Response', ar: 'مكافحة الحرائق والاستجابة للطوارئ' },
      tagline: { en: 'Command clarity from the first call.', ar: 'وضوح القيادة منذ البلاغ الأول.' },
      intro: { en: 'How analytics and decision support can give incident commanders a shared, current picture of the incident, the resources and the risks, from the first call to the handover of the scene to investigators.',
        ar: 'كيف يمكن للتحليلات وأنظمة دعم القرار أن تمنح قادة الحوادث صورة موحدة ومحدّثة عن الحادث والموارد والمخاطر، منذ البلاغ الأول وحتى تسليم الموقع للمحققين.' },
      focus: [
        { en: 'Incident command and situational awareness', ar: 'القيادة الميدانية والوعي بالموقف' },
        { en: 'Emergency resource optimisation', ar: 'تحسين توزيع موارد الطوارئ' },
        { en: 'Response time analytics', ar: 'تحليلات زمن الاستجابة' },
        { en: 'Fire incident monitoring', ar: 'رصد حوادث الحريق' },
        { en: 'Drone and robotic reconnaissance', ar: 'الاستطلاع بالطائرات المسيّرة والروبوتات' }
      ] },
    { id: 'origin-cause', num: '02', icon: 'origin', motif: 'origin', accent: '#FF9A3D', status: 'draft',
      title: { en: 'Fire Origin & Cause Investigation', ar: 'التحقيق في منشأ الحريق وسببه' },
      tagline: { en: 'Systematic, documented, defensible.', ar: 'منهجية موثّقة وقابلة للدفاع عنها.' },
      intro: { en: 'How scene documentation, evidence correlation and reconstruction tools can support the systematic method investigators use to test hypotheses about where and how a fire started. The origin and cause determination remains the investigator’s.',
        ar: 'كيف يمكن لأدوات توثيق المسرح وربط الأدلة وإعادة البناء أن تدعم المنهج العلمي الذي يتبعه المحققون لاختبار الفرضيات حول مكان نشوب الحريق وكيفيته. ويبقى تحديد المنشأ والسبب من اختصاص المحقق.' },
      focus: [
        { en: 'Fire scene documentation', ar: 'توثيق مسرح الحريق' },
        { en: 'Evidence correlation', ar: 'ربط الأدلة' },
        { en: 'Investigative hypothesis assessment', ar: 'تقييم الفرضيات التحقيقية' },
        { en: 'Incident reconstruction', ar: 'إعادة بناء الحادث' }
      ] },
    { id: 'arson-intelligence', num: '03', icon: 'network', motif: 'network', accent: '#E9B949', status: 'draft',
      title: { en: 'Arson & Criminal Intelligence', ar: 'الحرق العمد والاستخبارات الجنائية' },
      tagline: { en: 'Connecting incidents into intelligence.', ar: 'ربط الحوادث لبناء الصورة الاستخبارية.' },
      intro: { en: 'How link analysis and pattern detection can help analysts see connections across cases, places and times that individual investigations may not reveal. A suggested link is a lead for investigation, never proof of involvement.',
        ar: 'كيف يمكن لتحليل الروابط واكتشاف الأنماط أن يساعد المحللين على رؤية الصلات بين القضايا والأماكن والأوقات التي قد لا تكشفها التحقيقات منفردة. والرابط المقترح خيط للتحقيق، وليس دليلاً على التورط.' },
      focus: [
        { en: 'Cross-case linkage analysis', ar: 'تحليل الربط بين القضايا' },
        { en: 'Relationship and network analysis', ar: 'تحليل العلاقات والشبكات' },
        { en: 'Geographic and temporal patterns', ar: 'الأنماط الجغرافية والزمنية' },
        { en: 'Criminal intelligence integration', ar: 'تكامل المعلومات الجنائية' }
      ] },
    { id: 'digital-forensics', num: '04', icon: 'video', motif: 'timeline', accent: '#5FC4E6', status: 'draft',
      title: { en: 'Digital & Forensic Intelligence', ar: 'الاستخبارات الرقمية والجنائية' },
      tagline: { en: 'Every source on one timeline.', ar: 'جميع المصادر على خط زمني واحد.' },
      intro: { en: 'How digital evidence, CCTV and multimedia, and laboratory findings can be brought together on one timeline, with every item traceable to its source and examined by qualified specialists.',
        ar: 'كيف يمكن جمع الأدلة الرقمية وتسجيلات المراقبة والوسائط المتعددة ونتائج المختبر على خط زمني واحد، مع إمكانية تتبّع كل عنصر إلى مصدره وفحصه من قِبل مختصين مؤهلين.' },
      focus: [
        { en: 'Digital evidence analysis', ar: 'تحليل الأدلة الرقمية' },
        { en: 'CCTV and multimedia intelligence', ar: 'تحليل تسجيلات المراقبة والوسائط المتعددة' },
        { en: 'Forensic laboratory findings', ar: 'نتائج المختبر الجنائي' },
        { en: 'Evidence timeline reconstruction', ar: 'إعادة بناء الخط الزمني للأدلة' }
      ] },
    { id: 'insurance-fraud', num: '05', icon: 'ledger', motif: 'ledger', accent: '#7DCFB6', status: 'draft',
      title: { en: 'Insurance & Financial Fraud Investigation', ar: 'التحقيق في احتيال التأمين والاحتيال المالي' },
      tagline: { en: 'Following the motive behind the fire.', ar: 'تتبّع الدافع وراء الحريق.' },
      intro: { en: 'How analytics can surface indicators in claims, finances and entity histories that may warrant investigation. An indicator prompts a question for the investigator; it does not establish fraud or intent.',
        ar: 'كيف يمكن للتحليلات أن تكشف مؤشرات في المطالبات والبيانات المالية وسجلات الجهات قد تستدعي التحقيق. والمؤشر يطرح سؤالاً أمام المحقق، ولا يثبت الاحتيال أو القصد.' },
      focus: [
        { en: 'Suspicious insurance claims', ar: 'مطالبات التأمين المشبوهة' },
        { en: 'Financial motive analysis', ar: 'تحليل الدوافع المالية' },
        { en: 'Fraud risk indicators', ar: 'مؤشرات مخاطر الاحتيال' },
        { en: 'Connections between entities and historical incidents', ar: 'الصلات بين الجهات والحوادث السابقة' }
      ] },
    { id: 'prevention-risk', num: '06', icon: 'building', motif: 'risk', accent: '#8FB0FF', status: 'draft',
      title: { en: 'Fire Prevention & Risk Assessment', ar: 'الوقاية من الحرائق وتقييم المخاطر' },
      tagline: { en: 'From lessons learned to risks reduced.', ar: 'من الدروس المستفادة إلى الحد من المخاطر.' },
      intro: { en: 'How predictive analytics and historical incident patterns can help prioritise inspections and prevention work, so that what investigations learn informs where the next risk is addressed.',
        ar: 'كيف يمكن للتحليلات التنبؤية وأنماط الحوادث السابقة أن تساعد في ترتيب أولويات التفتيش وأعمال الوقاية، بحيث تسهم نتائج التحقيقات في توجيه معالجة المخاطر القادمة.' },
      focus: [
        { en: 'Predictive fire risk analytics', ar: 'التحليلات التنبؤية لمخاطر الحريق' },
        { en: 'Building and facility risk profiling', ar: 'تحديد ملفات مخاطر المباني والمنشآت' },
        { en: 'Inspection prioritisation', ar: 'ترتيب أولويات التفتيش' },
        { en: 'Historical incident pattern analysis', ar: 'تحليل أنماط الحوادث السابقة' }
      ] },
    { id: 'ai-agentic', num: '07', icon: 'agent', motif: 'agent', accent: '#B49CFF', status: 'draft',
      title: { en: 'AI & Agentic Investigation', ar: 'الذكاء الاصطناعي والتحقيق بالوكلاء الأذكياء' },
      tagline: { en: 'AI that assists. Investigators who decide.', ar: 'ذكاء اصطناعي يساعد، ومحققون يقررون.' },
      intro: { en: 'How AI assistants and agents can take on review, cross-checking and report preparation across the case file, with every output reviewed and approved by the investigator before it is used.',
        ar: 'كيف يمكن للمساعدين والوكلاء الأذكياء تولّي أعمال المراجعة والتدقيق وإعداد التقارير في ملف القضية، مع مراجعة كل مخرَج واعتماده من المحقق قبل استخدامه.' },
      focus: [
        { en: 'AI-powered investigation assistants', ar: 'مساعدو التحقيق المدعومون بالذكاء الاصطناعي' },
        { en: 'Intelligent case file review', ar: 'المراجعة الذكية لملفات القضايا' },
        { en: 'Chain-of-custody verification support', ar: 'دعم التحقق من سلسلة حيازة الأدلة' },
        { en: 'Investigative knowledge assistants', ar: 'مساعدو المعرفة التحقيقية' },
        { en: 'Automated report generation with human approval', ar: 'الإعداد الآلي للتقارير مع الاعتماد البشري' },
        { en: 'Generative AI for interview and statement summaries', ar: 'الذكاء الاصطناعي التوليدي لتلخيص المقابلات والإفادات' }
      ] }
  ];

  /* the six sections of every domain page, covering the seven elements of the domain brief
     (use case demonstrations open inside the capability cards) */
  /* the eight sections of every use case page (Explore Use Cases) */
  const TABS = [
    { id: 'challenges', icon: 'target', title: { en: 'Operational challenges', ar: 'التحديات التشغيلية' } },
    { id: 'practice', icon: 'openbook', title: { en: 'Current industry practice', ar: 'الممارسة الحالية في القطاع' } },
    { id: 'help', icon: 'aispark', title: { en: 'How AI and technology can help', ar: 'كيف تساعد التقنية والذكاء الاصطناعي' } },
    { id: 'evidence', icon: 'folder', title: { en: 'Data and evidence sources', ar: 'مصادر البيانات والأدلة' } },
    { id: 'capabilities', icon: 'play', title: { en: 'Interactive technology showcases', ar: 'عروض تقنية تفاعلية' } },
    { id: 'applications', icon: 'globe', title: { en: 'Real-world applications', ar: 'تطبيقات واقعية' } },
    { id: 'outcomes', icon: 'award', title: { en: 'Potential operational outcomes', ar: 'نتائج تشغيلية محتملة' } },
    { id: 'oversight', icon: 'badge', title: { en: 'Implementation considerations', ar: 'اعتبارات التطبيق' } }
  ];

  /* what each section will hold once the domain is developed (shown as a blueprint until then) */
  const BLUEPRINTS = {
    practice: { lead: { en: 'How the work is done today, from published practice and standards.', ar: 'كيف يُنجز العمل اليوم وفق الممارسات المنشورة والمعايير.' },
      items: [{ en: 'The established method and who carries it out', ar: 'المنهج المعتمد ومن يتولى تنفيذه' }, { en: 'The standards and guides that apply', ar: 'المعايير والأدلة المعمول بها' }, { en: 'Where the method is under pressure today', ar: 'مواضع الضغط على المنهج حالياً' }] },
    help: { lead: { en: 'What each use case asks of the technology, what it can offer and where its limits lie.', ar: 'ما تتطلبه كل حالة استخدام من التقنية، وما يمكن أن تقدمه، وأين تقف حدودها.' },
      items: [{ en: 'The capability, in plain language', ar: 'القدرة بلغة واضحة' }, { en: 'The technologies involved', ar: 'التقنيات المعنية' }, { en: 'The limits, and the decision that stays with a person', ar: 'الحدود، والقرار الذي يبقى بيد الإنسان' }] },
    applications: { lead: { en: 'Published, verified implementations only, with their organisation, source and date.', ar: 'التطبيقات المنشورة والموثّقة فقط، مع الجهة والمصدر والتاريخ.' },
      items: [{ en: 'Who implemented it, and where it was published', ar: 'من طبّقها، وأين نُشرت' }, { en: 'The date the source was verified for the portal', ar: 'تاريخ التحقق من المصدر لأغراض البوابة' }, { en: 'Or a plain statement that none is verified yet', ar: 'أو بيان صريح بأنه لم يُتحقق من أي تطبيق بعد' }] },
    challenges: { lead: { en: 'The operational problems this domain faces, as investigators and responders describe them.', ar: 'المشكلات التشغيلية في هذا المجال كما يصفها المحققون والمستجيبون.' },
      items: [
        { en: 'Four key operational challenges, agreed with subject matter experts', ar: 'أربعة تحديات تشغيلية رئيسية يُتفق عليها مع الخبراء المختصين' },
        { en: 'Where time, information or coordination is lost today', ar: 'مواضع هدر الوقت أو المعلومات أو التنسيق حالياً' },
        { en: 'The decisions that carry the most operational risk', ar: 'القرارات الأعلى من حيث المخاطر التشغيلية' }
      ] },
    evidence: { lead: { en: 'The data and evidence this domain draws on, and how each is handled.', ar: 'البيانات والأدلة التي يعتمد عليها هذا المجال، وكيفية التعامل مع كل منها.' },
      items: [
        { en: 'A map of data and evidence sources, physical and digital', ar: 'خريطة لمصادر البيانات والأدلة المادية والرقمية' },
        { en: 'Sensitivity, retention and chain-of-custody needs for each', ar: 'متطلبات الحساسية والاحتفاظ وسلسلة الحيازة لكل مصدر' },
        { en: 'Synthetic sample records used in the demonstrations', ar: 'سجلات نموذجية افتراضية تُستخدم في العروض التوضيحية' }
      ] },
    capabilities: { lead: { en: 'Each focus area becomes an interactive use case. Select one to see the structure it will follow.', ar: 'يتحول كل مجال تركيز إلى حالة استخدام تفاعلية. اختر أحدها لعرض الهيكل الذي سيتبعه.' } },
    scenario: { lead: { en: 'A step-by-step scenario on synthetic data, with the points where a person decides. Until the domain scenario is approved, the template below shows the decision pattern every scenario follows.', ar: 'سيناريو تفاعلي على بيانات افتراضية، يتضمن نقاط القرار البشري. وإلى حين اعتماد سيناريو المجال، يعرض القالب أدناه نمط القرار الذي تتبعه جميع السيناريوهات.' } },
    outcomes: { lead: { en: 'The operational outcomes the domain aims for, stated as measures a service can track.', ar: 'النتائج التشغيلية التي يستهدفها المجال، مصاغة كمؤشرات يمكن للجهة متابعتها.' },
      items: [
        { en: 'Expected outcomes for responders, investigators and the public', ar: 'النتائج المتوقعة للمستجيبين والمحققين والجمهور' },
        { en: 'Indicators to track them, with no promised figures', ar: 'مؤشرات لمتابعتها، دون أرقام موعودة' },
        { en: 'Preconditions: data quality, skills, governance', ar: 'المتطلبات المسبقة: جودة البيانات، والمهارات، والحوكمة' }
      ] },
    oversight: { lead: { en: 'The safeguards that apply in this domain, on top of the six principles that apply everywhere.', ar: 'الضمانات الخاصة بهذا المجال، إضافة إلى المبادئ الستة التي تنطبق في كل مكان.' },
      items: [
        { en: 'Where the human decision points sit in this domain', ar: 'مواضع نقاط القرار البشري في هذا المجال' },
        { en: 'Known limitations and failure modes of the analytics', ar: 'القيود المعروفة للتحليلات وأنماط إخفاقها' },
        { en: 'Bias, privacy and legal considerations specific to the domain', ar: 'اعتبارات التحيز والخصوصية والقانون الخاصة بالمجال' }
      ] }
  };

  /* the structure every use case follows once developed */
  const USE_CASE_PARTS = [
    { id: 'challenge', icon: 'target', title: { en: 'Operational challenge', ar: 'التحدي التشغيلي' } },
    { id: 'data', icon: 'folder', title: { en: 'Data and evidence', ar: 'البيانات والأدلة' } },
    { id: 'capability', icon: 'aispark', title: { en: 'AI and analytics capability', ar: 'قدرة الذكاء الاصطناعي والتحليلات' } },
    { id: 'decision', icon: 'badge', title: { en: 'Human decision point', ar: 'نقطة القرار البشري' } },
    { id: 'outcome', icon: 'award', title: { en: 'Expected outcome', ar: 'النتيجة المتوقعة' } }
  ];

  /* every piece of content declares one of these; the label is always shown with it */
  const KINDS = {
    synthetic: { en: 'Synthetic data', ar: 'بيانات افتراضية' },
    indication: { en: 'AI indication · requires human verification', ar: 'مؤشر من الذكاء الاصطناعي · يتطلب تحققاً بشرياً' },
    simulation: { en: 'Interactive showcase · synthetic data · AI simulated', ar: 'عرض تفاعلي · بيانات افتراضية · ذكاء اصطناعي محاكى' },
    decision: { en: 'Human decision point', ar: 'نقطة قرار بشري' },
    illustrative: { en: 'Illustrative capability', ar: 'قدرة توضيحية' },
    template: { en: 'Template preview', ar: 'معاينة القالب' },
    draft: { en: 'Awaiting validation', ar: 'بانتظار التحقق' }
  };

  /* the four kinds of real-world and illustrative example on a use case page, always labelled apart */
  const IMPL = {
    operational: { title: { en: 'Operational deployment', ar: 'تطبيق تشغيلي' }, text: { en: 'In routine use by the named organisation, shown by its own or an official publication.', ar: 'قيد الاستخدام الاعتيادي لدى الجهة المذكورة، وفق ما تُظهره منشوراتها أو منشورات رسمية.' } },
    pilot: { title: { en: 'Pilot project', ar: 'مشروع تجريبي' }, text: { en: 'A trial or early deployment, limited in time, place or scope.', ar: 'تجربة أو نشر أولي محدود في المدة أو المكان أو النطاق.' } },
    research: { title: { en: 'Research and experimental application', ar: 'تطبيق بحثي وتجريبي' }, text: { en: 'A study, prototype or laboratory validation, not yet in operational use.', ar: 'دراسة أو نموذج أولي أو تحقق مخبري، لم يدخل الاستخدام التشغيلي بعد.' } },
    showcase: { title: { en: 'Illustrative technology showcase', ar: 'عرض تقني توضيحي' }, text: { en: 'This portal\u2019s interactive demonstration on a synthetic case, with simulated AI. It does not describe a deployed system.', ar: 'عرض تفاعلي تقدّمه البوابة على حالة افتراضية بذكاء اصطناعي محاكى، ولا يصف نظاماً قائماً.' } }
  };

  /* phase-gated review status of each domain's content */
  const STATUS = {
    framework: { en: 'Framework · content in Phase 2', ar: 'إطار العمل · المحتوى في المرحلة الثانية' },
    draft: { en: 'Awaiting validation', ar: 'بانتظار التحقق' },
    review: { en: 'In review', ar: 'قيد المراجعة' },
    approved: { en: 'Approved', ar: 'معتمد' }
  };

  const UI = {
    kicker: { en: 'Explore', ar: 'استكشف' },
    browseBy: { en: 'Browse by', ar: 'تصفّح حسب' },
    byDomain: { en: 'Domain', ar: 'المجال' },
    byStage: { en: 'Investigation stage', ar: 'مرحلة التحقيق' },
    byTech: { en: 'Technology', ar: 'التقنية' },
    byTechText: { en: 'The use cases whose showcase demonstrates each technology. Open a technology to see where the evidence stands.', ar: 'حالات الاستخدام التي يعرض كلٌّ منها التقنية. افتح تقنيةً لمعرفة ما تقوله الأدلة عنها.' },
    openTechPage: { en: 'About this technology', ar: 'عن هذه التقنية' },
    noShowcase: { en: 'No showcase yet', ar: 'لا يوجد عرض بعد' },
    technologies: { en: 'Technologies', ar: 'التقنيات' },
    helpLead: { en: 'What each use case asks of the technology, what it can offer and where its limits lie. The decision stays with a named person.', ar: 'ما تتطلبه كل حالة استخدام من التقنية، وما يمكن أن تقدمه، وأين تقف حدودها. ويبقى القرار لشخص مسمّى.' },
    helpCapability: { en: 'How it can help', ar: 'كيف يمكن أن تساعد' },
    helpDecision: { en: 'Who decides', ar: 'من يقرر' },
    tryShowcase: { en: 'Try the showcase', ar: 'جرّب العرض' },
    appsLead: { en: 'Published, verified implementations only, each with its organisation, source and date. Where none has been verified, the section says so.', ar: 'التطبيقات المنشورة والموثّقة فقط، مع الجهة والمصدر والتاريخ لكل منها. وحيث لم يُتحقق من أي تطبيق، يذكر القسم ذلك صراحة.' },
    appsNone: { en: 'No published implementation has been verified for this use case yet.', ar: 'لم يُتحقق بعد من أي تطبيق منشور لحالة الاستخدام هذه.' },
    appsOne: { en: '1 example', ar: 'مثال واحد' },
    appsN: { en: '{n} examples', ar: 'الأمثلة: {n}' },
    maturityTitle: { en: 'Maturity by use case', ar: 'النضج حسب حالة الاستخدام' },
    maturityLead: { en: 'Each use case is assessed on the published evidence for that specific application, not for the technology as a whole. Where the evidence stops, the assessment says so.', ar: 'تُقيَّم كل حالة استخدام بناءً على الأدلة المنشورة عن ذلك التطبيق بعينه، لا عن التقنية ككل. وحيث تتوقف الأدلة يذكر التقييم ذلك صراحة.' },
    maturityShort: { en: 'Real-world maturity', ar: 'النضج في التطبيق الفعلي' },
    appsNoneList: { en: 'No published implementation has been verified yet for these use cases:', ar: 'لم يُتحقق بعد من أي تطبيق منشور لحالات الاستخدام التالية:' },
    appsVerified: { en: 'Verified {date}', ar: 'تم التحقق في {date}' },
    appsReported: { en: 'Reported by {via}', ar: 'وفق ما نشرته {via}' },
    appsSource: { en: 'Open the source', ar: 'فتح المصدر' },
    appsIllustrative: { en: 'The showcase is illustrative and synthetic', ar: 'العرض توضيحي وافتراضي' },
    appsReal: { en: 'Real-world items are published and verified', ar: 'العناصر الواقعية منشورة وموثّقة' },
    realTitle: { en: 'Real-world evidence', ar: 'الأدلة من الواقع' },
    realApart: { en: 'Kept apart from this showcase, in Real-world applications.', ar: 'تُعرض منفصلة عن هذا العرض، في قسم التطبيقات الواقعية.' },
    realOne: { en: '1 verified implementation', ar: 'تطبيق واحد موثّق' },
    realN: { en: '{n} verified implementations', ar: 'التطبيقات الموثّقة: {n}' },
    realNone: { en: 'No verified implementation yet', ar: 'لا يوجد تطبيق موثّق بعد' },
    realSee: { en: 'See the real-world evidence', ar: 'عرض الأدلة من الواقع' },
    realFor: { en: 'Real-world evidence for use case {n}', ar: 'الأدلة من الواقع لحالة الاستخدام {n}' },
    realBack: { en: 'Back to the showcase', ar: 'العودة إلى العرض' },
    realAll: { en: 'All applications in this domain', ar: 'جميع التطبيقات في هذا المجال' },
    showcasesSub: { en: 'Use case showcases', ar: 'عروض حالات الاستخدام' },
    scenarioSub: { en: 'Decision-support scenario', ar: 'سيناريو دعم القرار' },
    considerationsTitle: { en: 'Implementation considerations', ar: 'اعتبارات التطبيق' },
    safeguardsTitle: { en: 'Safeguards for each risk', ar: 'ضوابط كل خطر' },
    practiceRefs: { en: 'Standards and guides', ar: 'المعايير والأدلة' },
    hubTitle: { en: 'Explore Use Cases', ar: 'استكشف حالات الاستخدام' },
    hubText: { en: 'How technology addresses real operational problems across seven domains. Each use case has an interactive technology showcase on an illustrative synthetic case.', ar: 'كيف تعالج التقنية مشكلات تشغيلية حقيقية في سبعة مجالات. لكل حالة استخدام عرض تقني تفاعلي على حالة افتراضية توضيحية.' },
    focusN: { en: '{n} focus areas', ar: '{n} مجالات تركيز' },
    explore: { en: 'Explore', ar: 'استكشف' },
    allDomains: { en: 'All domains', ar: 'جميع المجالات' },
    domains: { en: 'Domains', ar: 'المجالات' },
    sections: { en: 'Sections', ar: 'الأقسام' },
    focusAreas: { en: 'Capability focus areas', ar: 'مجالات التركيز' },
    lifecycleCard: { en: 'See how the seven domains connect', ar: 'كيف تترابط المجالات السبعة' },
    lifecycleCardText: { en: 'Follow one investigation from the first call to the final report.', ar: 'تابع تحقيقاً واحداً من البلاغ الأول حتى التقرير النهائي.' },
    stagesN: { en: '{n} stages', ar: '{n} مراحل' },
    primaryIn: { en: 'Leads in', ar: 'دور رئيسي في' },
    supportsIn: { en: 'Supports', ar: 'دور داعم في' },
    blueprintTitle: { en: 'What this section will contain', ar: 'ما سيتضمنه هذا القسم' },
    blueprintPhase: { en: 'Developed with the subject matter experts', ar: 'يُعدّ بالتعاون مع المختصين' },
    useCase: { en: 'Use case', ar: 'حالة استخدام' },
    useCaseStatus: { en: 'Use case in development', ar: 'حالة استخدام قيد الإعداد' },
    ucStructure: { en: 'Structure of this use case', ar: 'هيكل حالة الاستخدام' },
    ucPart: { en: 'In development', ar: 'قيد الإعداد' },
    ucDemo: { en: 'Interactive showcase on synthetic data', ar: 'عرض تفاعلي على بيانات افتراضية' },
    ucDemoText: { en: 'An interactive view of the capability, such as a map, a timeline, a network or a dashboard, appears here once the use case is developed.', ar: 'تظهر هنا واجهة تفاعلية للقدرة، كخريطة أو تسلسل زمني أو شبكة أو لوحة متابعة، عند إعداد حالة الاستخدام.' },
    principlesApply: { en: 'The six principles that apply in every domain', ar: 'المبادئ الستة المطبّقة في جميع المجالات' },
    openOversight: { en: 'Open Responsible AI & Oversight', ar: 'افتح قسم الذكاء الاصطناعي المسؤول والرقابة' },
    openLifecycle: { en: 'Open the Investigation Lifecycle', ar: 'افتح دورة التحقيق' },
    templateNote: { en: 'Scenario template. The domain’s own scenario is developed with the subject matter experts.', ar: 'قالب سيناريو. يُعدّ سيناريو المجال الخاص بالتعاون مع المختصين.' },
    prevDomain: { en: 'Previous domain', ar: 'المجال السابق' },
    nextDomain: { en: 'Next domain', ar: 'المجال التالي' },
    status: { en: 'Status', ar: 'الحالة' },
    step: { en: 'Step {n} of {t}', ar: 'الخطوة {n} من {t}' },
    play: { en: 'Play', ar: 'تشغيل' },
    pause: { en: 'Pause', ar: 'إيقاف مؤقت' },
    prev: { en: 'Previous step', ar: 'الخطوة السابقة' },
    next: { en: 'Next step', ar: 'الخطوة التالية' },
    restart: { en: 'Restart', ar: 'إعادة من البداية' },
    noFlow: { en: 'No information flow in this step.', ar: 'لا يوجد تدفق للمعلومات في هذه الخطوة.' },

    // developed domains (Phase 2)
    capLeadLive: { en: 'Each use case has an interactive technology showcase on an illustrative synthetic case. Open one to try it: the indications are simulated, and you decide.', ar: 'لكل حالة استخدام عرض تقني تفاعلي على حالة افتراضية توضيحية. افتح إحداها لتجربتها: المؤشرات محاكاة، والقرار لك.' },
    scenarioLeadLive: { en: 'The illustrative case step by step: what the analytics flag, and where only a person decides.', ar: 'الحالة التوضيحية خطوة بخطوة: ما تنبّه إليه التحليلات، والمواضع التي يقرر فيها الإنسان وحده.' },
    ucLive: { en: 'Interactive showcase', ar: 'عرض تفاعلي' },
    openUseCase: { en: 'Open use case {n}', ar: 'افتح حالة الاستخدام {n}' },
    limits: { en: 'Limits of this capability', ar: 'حدود هذه القدرة' },
    simText: { en: 'Illustrative showcase on synthetic data: it shows how AI support could look and where a person makes each decision. No AI model, retrieval or external service runs.', ar: 'عرض توضيحي على بيانات افتراضية: يبيّن كيف يمكن أن يبدو دعم الذكاء الاصطناعي وأين يتخذ الإنسان كل قرار. لا يعمل أي نموذج ذكاء اصطناعي أو استرجاع أو خدمة خارجية.' },
    atStake: { en: 'At stake', ar: 'ما هو على المحك' },
    colSource: { en: 'Source', ar: 'المصدر' },
    colGives: { en: 'What it provides', ar: 'ما يقدمه' },
    colHandling: { en: 'Handling', ar: 'طريقة التعامل' },
    colUses: { en: 'Use cases', ar: 'حالات الاستخدام' },
    today: { en: 'Today', ar: 'الوضع الحالي' },
    target: { en: 'With decision support', ar: 'مع دعم القرار' },
    measure: { en: 'Measure', ar: 'المؤشر' },
    preconditions: { en: 'Preconditions', ar: 'المتطلبات المسبقة' },
    risk: { en: 'Risk', ar: 'الخطر' },
    safeguard: { en: 'Safeguard', ar: 'الضمانة' },
    appliesTo: { en: 'Applies to', ar: 'ينطبق على' },
    personalData: { en: 'Personal data', ar: 'بيانات شخصية' },
    evidential: { en: 'Evidential', ar: 'دليل إثبات' },

    // shared demonstration kit (demos/kit.js)
    kitSector: { en: 'Sector {id}', ar: 'القطاع {id}' },
    kitPlay: { en: 'Play', ar: 'تشغيل' },
    kitPause: { en: 'Pause', ar: 'إيقاف مؤقت' }
  };

  return { version: 'FAIN_DOMAINS_V1', reviewed: '2026-12-07', ui: UI, tabs: TABS, blueprints: BLUEPRINTS, useCaseParts: USE_CASE_PARTS, kinds: KINDS, status: STATUS, impl: IMPL, domains: DOMAINS };
});
