'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN 02, FIRE ORIGIN & CAUSE INVESTIGATION
   Phase 2 content. Internal status: awaiting subject matter expert validation (not shown to visitors).

   Contents (the six sections of every domain page):
     challenges   four operational challenges
     evidence     the data and evidence sources, how each is handled, and which use cases use it
     useCases     one use case per focus area, in the five-part structure, each with a live
                  demonstration (demos/origin-cause.js) on the synthetic case
     scenario     the decision-support scenario, a workflow for the shared engine (flow.js)
     outcomes     shifts in practice and the measures a service can track (no promised figures)
     oversight    domain-specific risks and safeguards, on top of the six principles

   The case is entirely synthetic: an apartment fire in "Unit 3B" (cases/fc-0147.js).
   No real building, person, address or record. It is shared by all four demonstrations and
   the scenario, so a visitor follows one investigation through the domain.

   Data model (fain.domain/1): every item has an id that is unique within the domain; the
   context layer (context.js) composes them into global ids such as
   fain:domain/origin-cause/use-case/documentation. Evidence rows name their source type in the
   source catalogue (data/sources.js); `uses` lists the use case ids each row feeds.

   Method reference: the systematic approach of NFPA 921, Guide for Fire and Explosion
   Investigations (scientific method, hypothesis testing, cause classification, and the
   warnings on expectation bias, confirmation bias and "negative corpus").
   ===================================================================== */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  else { root.FAIN_DOMAIN_CONTENT = root.FAIN_DOMAIN_CONTENT || {}; root.FAIN_DOMAIN_CONTENT[C.id] = C; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================================================================ 1. OPERATIONAL CHALLENGES */
  const CHALLENGES = {
    lead: { en: 'Origin and cause work is a race against a changing scene, with conclusions that must stand up in court.', ar: 'العمل على تحديد المنشأ والسبب سباق مع مسرح يتغير، واستنتاجاته يجب أن تصمد أمام المحكمة.' },
    items: [
      { id: 'scene', icon: 'camera',
        title: { en: 'The scene changes before it is understood', ar: 'المسرح يتغير قبل أن يُفهم' },
        text: { en: 'Suppression, overhaul, collapse, weather and safety limits all alter the scene. Documentation competes with time, and the scene is released once the work is done.', ar: 'الإطفاء وأعمال ما بعد الإخماد والانهيارات والطقس وقيود السلامة كلها تغيّر المسرح. والتوثيق يسابق الوقت، ويُسلَّم المسرح بعد انتهاء العمل.' },
        stake: { en: 'What is not recorded before release cannot be recovered.', ar: 'ما لا يُوثَّق قبل التسليم لا يمكن استعادته.' } },
      { id: 'patterns', icon: 'thermal',
        title: { en: 'Fire patterns can mislead', ar: 'أنماط الحريق قد تكون مضلِّلة' },
        text: { en: 'Ventilation, full room involvement and fuel load can create patterns away from the origin. Reading them is skilled work, and exposed to expectation bias.', ar: 'التهوية والاشتعال الكامل للغرفة وحِمل الوقود قد تُحدث أنماطاً بعيدة عن المنشأ. وقراءتها عمل يتطلب خبرة، وهي عرضة للتحيز المسبق.' },
        stake: { en: 'A wrong area of origin undermines every later conclusion.', ar: 'تحديد منطقة منشأ خاطئة يُضعف كل استنتاج لاحق.' } },
      { id: 'sources', icon: 'clock',
        title: { en: 'Evidence arrives on different clocks', ar: 'الأدلة تصل بتوقيتات مختلفة' },
        text: { en: 'Detector logs, CCTV, phones, statements, responder notes and lab results come in different formats and with different time references. Reconciling them is slow and manual.', ar: 'سجلات الكواشف والكاميرات والهواتف والإفادات وملاحظات المستجيبين ونتائج المختبر تأتي بصيغ مختلفة ومراجع زمنية متباينة، ومطابقتها عمل يدوي بطيء.' },
        stake: { en: 'Sequence errors can hide a contradiction, or create one.', ar: 'أخطاء التسلسل قد تخفي تناقضاً أو تختلقه.' } },
      { id: 'scrutiny', icon: 'scale',
        title: { en: 'Conclusions must withstand scrutiny', ar: 'الاستنتاجات يجب أن تصمد أمام التدقيق' },
        text: { en: 'Every credible hypothesis has to be tested against the evidence, and the method explained to a supervisor, the parties and the court.', ar: 'يجب اختبار كل فرضية معقولة في ضوء الأدلة، وشرح المنهج للمشرف والأطراف المعنية والمحكمة.' },
        stake: { en: 'An untested alternative can undo a determination.', ar: 'فرضية بديلة لم تُختبر قد تنقض القرار.' } }
    ]
  };

  /* ================================================================ 2. DATA AND EVIDENCE SOURCES */
  const EVIDENCE = {
    lead: { en: 'What the investigation draws on, how each source is handled, and which use cases use it. In the demonstrations every source is synthetic.', ar: 'ما يعتمد عليه التحقيق، وكيفية التعامل مع كل مصدر، وحالات الاستخدام التي تستفيد منه. وجميع المصادر في العروض التوضيحية افتراضية.' },
    rows: [
      { id: 'photo', source: 'scene-imagery', icon: 'camera', uses: ['documentation', 'reconstruction'],
        name: { en: 'Scene photography and 360° capture', ar: 'تصوير المسرح والتصوير بزاوية 360°' },
        gives: { en: 'Overall, mid-range and close-up views; positions of items', ar: 'لقطات شاملة ومتوسطة وقريبة، ومواضع الأشياء' },
        handling: { en: 'Hashed at capture; originals preserved, analytics on copies', ar: 'تُبصم رقمياً عند الالتقاط، وتُحفظ الأصول، وتعمل التحليلات على نسخ' } },
      { id: 'scan', source: 'scene-scan', icon: 'cube', uses: ['documentation', 'reconstruction'],
        name: { en: '3D laser scan and photogrammetry', ar: 'المسح الليزري ثلاثي الأبعاد والتصوير المساحي' },
        gives: { en: 'A measurable model of the scene', ar: 'نموذج قابل للقياس للمسرح' },
        handling: { en: 'Each derived model records the images and scans it came from', ar: 'يسجّل كل نموذج مشتق الصور وعمليات المسح التي بُني منها' } },
      { id: 'notes', source: 'investigator-notes', icon: 'doc', uses: ['documentation', 'hypotheses'],
        name: { en: 'Fire pattern observations and sketches', ar: 'ملاحظات أنماط الحريق والرسومات' },
        gives: { en: 'The investigator’s recorded patterns, heights and depths of char', ar: 'الأنماط التي سجّلها المحقق، وارتفاعات التفحّم وأعماقه' },
        handling: { en: 'The investigator’s own record, kept apart from AI suggestions', ar: 'سجل المحقق الخاص، ويُحفظ منفصلاً عن اقتراحات الذكاء الاصطناعي' } },
      { id: 'arc', source: 'physical-evidence', icon: 'pulse', uses: ['hypotheses', 'reconstruction'],
        name: { en: 'Arc mapping', ar: 'تحليل مواقع الأقواس الكهربائية' },
        gives: { en: 'Which circuits were energised, and where arcing occurred', ar: 'الدوائر التي كانت موصولة بالتيار، ومواضع حدوث الأقواس' },
        handling: { en: 'Physical evidence under chain of custody', ar: 'أدلة مادية ضمن سلسلة الحيازة' } },
      { id: 'alarm', source: 'building-systems', icon: 'siren', uses: ['correlation', 'reconstruction'],
        name: { en: 'Detector, alarm and building system logs', ar: 'سجلات الكواشف والإنذار وأنظمة المبنى' },
        gives: { en: 'A time-stamped activation sequence', ar: 'تسلسل تفعيل مؤرَّخ بالوقت' },
        handling: { en: 'Exported with the panel’s clock reference', ar: 'تُستخرج مع المرجع الزمني للوحة' } },
      { id: 'cctv', source: 'cctv', icon: 'video', uses: ['correlation'],
        name: { en: 'CCTV and phone media', ar: 'تسجيلات الكاميرات ووسائط الهواتف' },
        gives: { en: 'Movements, first visible smoke, times', ar: 'التحركات، وأول ظهور للدخان، والأوقات' },
        handling: { en: 'Clock offsets checked; examined with Digital & Forensic Intelligence', ar: 'يُتحقق من فروق التوقيت، وتُفحص بالتعاون مع مجال الاستخبارات الرقمية والجنائية' } },
      { id: 'statements', source: 'statements', icon: 'users', uses: ['correlation', 'hypotheses'],
        name: { en: 'Witness and responder accounts', ar: 'إفادات الشهود والمستجيبين' },
        gives: { en: 'Observations, door and window positions, approximate times', ar: 'المشاهدات، ووضع الأبواب والنوافذ، والأوقات التقريبية' },
        handling: { en: 'Personal data: lawful basis, access limited to the case', ar: 'بيانات شخصية: بسند قانوني، والوصول مقصور على القضية' } },
      { id: 'lab', source: 'lab-results', icon: 'lab', uses: ['hypotheses'],
        name: { en: 'Laboratory results', ar: 'نتائج المختبر' },
        gives: { en: 'Fire debris analysis for ignitable liquid residues', ar: 'تحليل مخلفات الحريق بحثاً عن بقايا السوائل القابلة للاشتعال' },
        handling: { en: 'Validated by qualified examiners before reporting', ar: 'يتحقق منها فاحصون مؤهلون قبل رفعها' } },
      { id: 'building', source: 'building-records', icon: 'building', uses: ['documentation', 'reconstruction'],
        name: { en: 'Building information', ar: 'معلومات المبنى' },
        gives: { en: 'Plans, materials, electrical installation, inspection history', ar: 'المخططات والمواد والتمديدات الكهربائية وسجل التفتيش' },
        handling: { en: 'Shared with Fire Prevention & Risk Assessment', ar: 'مشتركة مع مجال الوقاية من الحرائق وتقييم المخاطر' } }
    ]
  };

  /* ================================================================ 3. USE CASES (one per focus area) */
  const USE_CASES = [
    { id: 'documentation', demo: 'coverage', icon: 'camera',
      summary: { en: 'A live check of what has been captured, against the plan of the scene.', ar: 'تحقق فوري مما جرى توثيقه، مقارنةً بمخطط المسرح.' },
      parts: {
        challenge: { en: 'Gaps in the capture are often found only after the scene is released.', ar: 'كثيراً ما تُكتشف الثغرات في التوثيق بعد تسليم المسرح.' },
        data: { en: 'Scene images, 360° captures and scans, placed on the building plan.', ar: 'صور المسرح ولقطات 360° وعمليات المسح، موضوعة على مخطط المبنى.' },
        capability: { en: 'Checks coverage and image quality against the plan, assembles a 3D model and suggests pattern annotations.', ar: 'يتحقق من شمول التغطية وجودة الصور مقارنةً بالمخطط، ويبني نموذجاً ثلاثي الأبعاد، ويقترح تعليقات على الأنماط.' },
        decision: { en: 'The investigator decides what else to capture, confirms or rejects each annotation, and confirms the documentation is complete.', ar: 'يقرر المحقق ما يلزم توثيقه إضافياً، ويقبل كل تعليق مقترح أو يرفضه، ويؤكد اكتمال التوثيق.' },
        outcome: { en: 'Gaps closed while the scene is still held, and a measurable scene record.', ar: 'سد الثغرات والمسرح ما زال تحت السيطرة، وسجل قابل للقياس للمسرح.' }
      },
      limits: { en: 'Coverage is measured against the plan. It cannot tell whether the right things were documented; that remains the investigator’s judgement.', ar: 'تُقاس التغطية مقارنةً بالمخطط، ولا يمكنها أن تحدد ما إذا كانت العناصر الصحيحة قد وُثّقت، فذلك يبقى من تقدير المحقق.' } },
    { id: 'correlation', demo: 'timeline', icon: 'clock',
      summary: { en: 'Every record on one timeline and one plan, with clock offsets and conflicts flagged.', ar: 'كل السجلات على خط زمني واحد ومخطط واحد، مع التنبيه إلى فروق التوقيت والتناقضات.' },
      parts: {
        challenge: { en: 'Logs, video, statements and responder notes use different clocks and formats.', ar: 'السجلات والفيديو والإفادات وملاحظات المستجيبين تعتمد توقيتات وصيغاً مختلفة.' },
        data: { en: 'Detector and alarm logs, door contacts, CCTV, call records, witness and responder accounts.', ar: 'سجلات الكواشف والإنذار، وحسّاسات الأبواب، والكاميرات، وسجلات البلاغات، وإفادات الشهود والمستجيبين.' },
        capability: { en: 'Places each item on one timeline and plan, suggests clock offsets from matching events, and flags conflicts.', ar: 'يضع كل عنصر على خط زمني ومخطط موحّدين، ويقترح فروق التوقيت من الأحداث المتطابقة، وينبّه إلى التناقضات.' },
        decision: { en: 'The investigator accepts or rejects each offset and decides how each conflict is followed up.', ar: 'يقبل المحقق كل فرق توقيت مقترح أو يرفضه، ويقرر كيفية متابعة كل تناقض.' },
        outcome: { en: 'One reviewed sequence of events, with contradictions surfaced early.', ar: 'تسلسل واحد للأحداث تمت مراجعته، مع كشف التناقضات مبكراً.' }
      },
      limits: { en: 'A suggested offset is an estimate from matched events and must be checked against a reference. A flagged conflict is a question, not an answer.', ar: 'فرق التوقيت المقترح تقدير مبني على أحداث متطابقة، ويجب التحقق منه بمرجع. والتناقض المُنبَّه إليه سؤال وليس جواباً.' } },
    { id: 'hypotheses', demo: 'matrix', icon: 'scale',
      summary: { en: 'The investigator’s hypothesis matrix, with checks for gaps, imbalance and unsupported conclusions.', ar: 'مصفوفة فرضيات المحقق، مع التحقق من الثغرات وعدم التوازن والاستنتاجات غير المدعومة.' },
      parts: {
        challenge: { en: 'Alternative hypotheses are not always recorded, or tested against all of the evidence.', ar: 'الفرضيات البديلة لا تُسجَّل دائماً، أو لا تُختبر في ضوء جميع الأدلة.' },
        data: { en: 'Evidence items, the investigator’s assessments, laboratory requests and results.', ar: 'عناصر الأدلة، وتقييمات المحقق، وطلبات المختبر ونتائجه.' },
        capability: { en: 'Shows which hypotheses and evidence are not yet assessed, what is unbalanced, and when a conclusion would rest on elimination alone.', ar: 'يبيّن الفرضيات والأدلة التي لم تُقيَّم بعد، ومواضع عدم التوازن، ومتى يقوم الاستنتاج على الاستبعاد وحده.' },
        decision: { en: 'The investigator assesses each item, selects the final hypothesis or classifies the cause as undetermined, and records the rationale.', ar: 'يقيّم المحقق كل عنصر، ويختار الفرضية النهائية أو يصنّف السبب غير محدد، ويسجّل المبررات.' },
        outcome: { en: 'Every credible hypothesis tested, and every decision explained.', ar: 'اختبار كل فرضية معقولة، وتعليل كل قرار.' }
      },
      limits: { en: 'The checks look at completeness and balance. They do not weigh evidence, score hypotheses or suggest a cause.', ar: 'تتحقق الفحوص من الاكتمال والتوازن فقط، ولا تزن الأدلة ولا تفاضل بين الفرضيات ولا تقترح سبباً.' } },
    { id: 'reconstruction', demo: 'model', icon: 'twin',
      summary: { en: 'Fire model runs for each origin hypothesis, compared with the observed sequence.', ar: 'تشغيلات نموذج الحريق لكل فرضية منشأ، مقارنةً بالتسلسل المرصود.' },
      parts: {
        challenge: { en: 'Testing an origin hypothesis against how the fire developed is slow and specialised.', ar: 'اختبار فرضية المنشأ في ضوء تطور الحريق عمل بطيء ويتطلب تخصصاً.' },
        data: { en: 'Building geometry, materials, ventilation, detector activations and witness observations.', ar: 'أبعاد المبنى، والمواد، والتهوية، وتفعيل الكواشف، ومشاهدات الشهود.' },
        capability: { en: 'Runs fire dynamics models for each origin and ventilation scenario and compares them with the observed detector sequence.', ar: 'يشغّل نماذج ديناميكيات الحريق لكل سيناريو منشأ وتهوية، ويقارنها بتسلسل الكواشف المرصود.' },
        decision: { en: 'The investigator judges whether the inputs are sound and what the comparison means for each hypothesis.', ar: 'يحكم المحقق على سلامة المدخلات، وعلى دلالة المقارنة لكل فرضية.' },
        outcome: { en: 'Origin hypotheses tested against the physics of the fire, with uncertainty shown.', ar: 'اختبار فرضيات المنشأ في ضوء فيزياء الحريق، مع إظهار عدم اليقين.' }
      },
      limits: { en: 'Model runs depend on their inputs and carry uncertainty. A good fit does not establish an origin: different inputs can produce similar sequences.', ar: 'تعتمد تشغيلات النموذج على مدخلاتها وتنطوي على عدم يقين. والتطابق الجيد لا يثبت المنشأ، إذ قد تُنتج مدخلات مختلفة تسلسلات متشابهة.' } }
  ];

  /* ================================================================ 4. DECISION-SUPPORT SCENARIO (flow.js, 1000 × 560) */
  const SCENARIO = {
    id: 'unit-3b', kind: 'synthetic',
    title: { en: 'Unit 3B: from scene to determination', ar: 'الوحدة 3B: من المسرح إلى القرار' },
    scenario: { en: 'The synthetic case end to end: what the analytics flag at each step, and the decisions only the investigator takes.', ar: 'الحالة الافتراضية من البداية إلى النهاية: ما تنبّه إليه التحليلات في كل خطوة، والقرارات التي يتخذها المحقق وحده.' },
    zones: [
      { label: { en: 'Scene and records', ar: 'المسرح والسجلات' }, tone: 'source', x: 30, y: 40, w: 180, h: 480 },
      { label: { en: 'Analytics and AI', ar: 'التحليلات والذكاء الاصطناعي' }, tone: 'ai', x: 240, y: 40, w: 370, h: 360 },
      { label: { en: 'Investigator', ar: 'المحقق' }, tone: 'human', x: 640, y: 40, w: 330, h: 440 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 240, y: 430, w: 370, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'camera', x: 120, y: 110, name: { en: 'Scene capture', ar: 'توثيق المسرح' }, sub: { en: 'Images · 360° · scan', ar: 'صور · 360° · مسح' },
        role: { en: 'Images, 360° captures and the scan of Unit 3B, hashed at capture.', ar: 'صور الوحدة 3B ولقطات 360° والمسح، مع بصمة رقمية عند الالتقاط.' } },
      { id: 's2', kind: 'source', icon: 'siren', x: 120, y: 250, name: { en: 'Logs and CCTV', ar: 'السجلات والكاميرات' }, sub: { en: 'Panel · door · camera', ar: 'اللوحة · الباب · الكاميرا' },
        role: { en: 'The alarm panel log, the door contact and the building corridor camera.', ar: 'سجل لوحة الإنذار وحسّاس الباب وكاميرا ممر المبنى.' } },
      { id: 's3', kind: 'source', icon: 'users', x: 120, y: 390, name: { en: 'Statements and lab', ar: 'الإفادات والمختبر' }, sub: { en: 'Witnesses · results', ar: 'الشهود · النتائج' },
        role: { en: 'Witness and responder accounts, and validated laboratory results.', ar: 'إفادات الشهود والمستجيبين، ونتائج المختبر التي جرى التحقق منها.' } },
      { id: 'an1', kind: 'analytics', icon: 'cpu', x: 322, y: 110, name: { en: 'Coverage check', ar: 'التحقق من التغطية' }, sub: { en: 'Against the plan', ar: 'مقارنةً بالمخطط' },
        role: { en: 'Measures capture coverage and image quality room by room.', ar: 'يقيس شمول التوثيق وجودة الصور غرفةً غرفة.' } },
      { id: 'an2', kind: 'analytics', icon: 'clock', x: 322, y: 250, name: { en: 'Timeline correlation', ar: 'ربط الخط الزمني' }, sub: { en: 'One clock, one plan', ar: 'توقيت واحد ومخطط واحد' },
        role: { en: 'Places every record on one timeline and plan; runs the reconstruction models.', ar: 'يضع كل السجلات على خط زمني ومخطط موحّدين، ويشغّل نماذج إعادة البناء.' } },
      { id: 'ai1', kind: 'ai', icon: 'aispark', x: 528, y: 110, name: { en: 'Gaps and suggestions', ar: 'الثغرات والاقتراحات' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'Three capture gaps and three suggested pattern annotations, each needing the investigator’s response.', ar: 'ثلاث ثغرات في التوثيق وثلاثة تعليقات مقترحة على الأنماط، يتطلب كل منها رد المحقق.' } },
      { id: 'ai2', kind: 'ai', icon: 'aispark', x: 528, y: 330, name: { en: 'Flags for review', ar: 'تنبيهات للمراجعة' }, sub: { en: 'Offsets · conflicts · gaps', ar: 'فروق التوقيت · التناقضات · الثغرات' },
        role: { en: 'A clock offset, a timing conflict, and hypotheses or evidence not yet assessed.', ar: 'فرق في التوقيت، وتناقض زمني، وفرضيات أو أدلة لم تُقيَّم بعد.' } },
      { id: 'h1', kind: 'human', icon: 'badge', x: 805, y: 110, name: { en: 'Documentation confirmed', ar: 'تأكيد اكتمال التوثيق' }, sub: { en: 'Before release', ar: 'قبل التسليم' },
        role: { en: 'The investigator closes the gaps and confirms the documentation before the scene is altered.', ar: 'يسد المحقق الثغرات ويؤكد اكتمال التوثيق قبل أي تغيير في المسرح.' } },
      { id: 'h2', kind: 'human', icon: 'scale', x: 805, y: 250, name: { en: 'Hypotheses tested', ar: 'اختبار الفرضيات' }, sub: { en: 'Developed and assessed', ar: 'وضعها وتقييمها' },
        role: { en: 'The investigator develops four hypotheses and tests each against the evidence.', ar: 'يضع المحقق أربع فرضيات ويختبر كلاً منها في ضوء الأدلة.' } },
      { id: 'h3', kind: 'human', icon: 'badge', x: 805, y: 400, name: { en: 'Origin and cause', ar: 'المنشأ والسبب' }, sub: { en: 'Or undetermined', ar: 'أو غير محدد' },
        role: { en: 'The investigator selects the final hypothesis, or classifies the cause as undetermined, with the rationale.', ar: 'يختار المحقق الفرضية النهائية، أو يصنّف السبب غير محدد، مع ذكر المبررات.' } },
      { id: 'r1', kind: 'record', icon: 'list', x: 425, y: 485, name: { en: 'Case file and audit trail', ar: 'ملف القضية وسجل التدقيق' }, sub: { en: 'Disclosable', ar: 'قابل للإفصاح' },
        role: { en: 'Every flag, the investigator’s response, the decision and its rationale.', ar: 'كل تنبيه، ورد المحقق عليه، والقرار ومبرراته.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an1', label: { en: 'Working copies', ar: 'نسخ عمل' } },
      { id: 'e2', from: 'an1', to: 'ai1', label: { en: 'Three gaps found', ar: 'ثلاث ثغرات' } },
      { id: 'e3', from: 'ai1', to: 'h1', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e4', from: 's2', to: 'an2', label: { en: 'Time-stamped records', ar: 'سجلات مؤرَّخة' } },
      { id: 'e5', from: 's3', to: 'an2' },
      { id: 'e6', from: 'an2', to: 'ai2', label: { en: 'Conflicts flagged', ar: 'التنبيه إلى التناقضات' } },
      { id: 'e7', from: 'ai2', to: 'h2', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e8', from: 'h1', to: 'h2', label: { en: 'Documented scene', ar: 'مسرح موثَّق' } },
      { id: 'e9', from: 'h2', to: 'an2', label: { en: 'Further tests requested', ar: 'طلب اختبارات إضافية' } },
      { id: 'e10', from: 'h2', to: 'h3', label: { en: 'Final hypothesis or undetermined', ar: 'الفرضية النهائية أو غير محدد' } },
      { id: 'e11', from: 'h3', to: 'r1', label: { en: 'Decision and rationale', ar: 'القرار ومبرراته' } },
      { id: 'e12', from: 'ai2', to: 'r1', label: { en: 'Logged', ar: 'تسجيل' } }
    ],
    steps: [
      { title: { en: 'The scene is handed over', ar: 'تسليم المسرح' },
        text: { en: 'At 04:30 the incident commander hands Unit 3B to the investigator. Capture starts at once.', ar: 'عند 04:30 يسلّم قائد الحادث الوحدة 3B للمحقق، ويبدأ التوثيق فوراً.' },
        nodes: ['s1', 'an1'], edges: ['e1'] },
      { title: { en: 'Capture gaps are flagged', ar: 'التنبيه إلى ثغرات التوثيق' },
        text: { en: 'The check finds three gaps, including the balcony door. The investigator completes the capture and confirms the documentation before anything is moved.', ar: 'يكشف التحقق ثلاث ثغرات، منها باب الشرفة. فيستكمل المحقق التوثيق ويؤكد اكتماله قبل تحريك أي شيء.' },
        nodes: ['an1', 'ai1', 'h1'], edges: ['e2', 'e3'] },
      { title: { en: 'Records go onto one timeline', ar: 'وضع السجلات على خط زمني واحد' },
        text: { en: 'The alarm log, door contact, CCTV, the emergency call and statements are placed on one clock and one plan.', ar: 'يوضع سجل الإنذار وحسّاس الباب والكاميرا وبلاغ الطوارئ والإفادات على توقيت واحد ومخطط واحد.' },
        nodes: ['s2', 's3', 'an2'], edges: ['e4', 'e5'] },
      { title: { en: 'Offsets and conflicts are flagged', ar: 'التنبيه إلى فروق التوقيت والتناقضات' },
        text: { en: 'The CCTV clock appears 3 min 10 s ahead, and a witness reports a glow four minutes before the first detector. The investigator decides what follows up each.', ar: 'تبدو ساعة الكاميرا متقدمة 3 دقائق و10 ثوانٍ، ويبلّغ شاهد عن وهج قبل أول كاشف بأربع دقائق. ويقرر المحقق كيفية متابعة كل منهما.' },
        nodes: ['an2', 'ai2', 'h2'], edges: ['e6', 'e7'] },
      { title: { en: 'Hypotheses are developed and tested', ar: 'وضع الفرضيات واختبارها' },
        text: { en: 'Four hypotheses: an electrical failure, smoking materials, deliberate ignition and an e-scooter battery. The investigator requests a fire debris analysis and reconstruction runs to test them.', ar: 'أربع فرضيات: عطل كهربائي، ومخلفات تدخين، وإشعال متعمَّد، وبطارية سكوتر. ويطلب المحقق تحليل مخلفات الحريق وتشغيلات إعادة البناء لاختبارها.' },
        nodes: ['h1', 'h2', 'an2'], edges: ['e8', 'e9'] },
      { title: { en: 'The investigator determines', ar: 'المحقق يتخذ القرار' },
        text: { en: 'The investigator selects the final hypothesis, or classifies the cause as undetermined if no hypothesis is sufficiently supported. The system makes no determination.', ar: 'يختار المحقق الفرضية النهائية، أو يصنّف السبب غير محدد إذا لم تحظَ أي فرضية بدعم كافٍ. ولا يتخذ النظام أي قرار.' },
        nodes: ['h2', 'h3'], edges: ['e10'] },
      { title: { en: 'Everything is recorded', ar: 'تسجيل كل شيء' },
        text: { en: 'Each flag, the investigator’s response, the decision and its rationale are logged for the supervisor, disclosure and court.', ar: 'يُسجَّل كل تنبيه، ورد المحقق عليه، والقرار ومبرراته، للمشرف وللإفصاح وللمحكمة.' },
        nodes: ['ai2', 'h3', 'r1'], edges: ['e11', 'e12'] }
    ],
    limitations: { en: 'An illustrative scenario on a synthetic case. Actual procedures, approvals and timings follow each service’s own standard operating procedures.', ar: 'سيناريو توضيحي على حالة افتراضية. وتتبع الإجراءات والاعتمادات والتوقيتات الفعلية إجراءات التشغيل القياسية لكل جهة.' }
  };

  /* ================================================================ 5. OUTCOMES (shifts and measures, no promised figures) */
  const OUTCOMES = {
    lead: { en: 'The change in practice the domain aims for, and how a service could measure it.', ar: 'التغيير المستهدف في الممارسة، وكيف يمكن للجهة قياسه.' },
    items: [
      { id: 'complete', icon: 'camera',
        from: { en: 'Gaps found after the scene is released', ar: 'اكتشاف الثغرات بعد تسليم المسرح' },
        to: { en: 'Gaps flagged and closed while the scene is still held', ar: 'التنبيه إلى الثغرات وسدّها والمسرح ما زال تحت السيطرة' },
        measure: { en: 'Share of cases with documentation confirmed complete before release', ar: 'نسبة القضايا التي أُكّد اكتمال توثيقها قبل التسليم' } },
      { id: 'timeline', icon: 'clock',
        from: { en: 'Records reconciled by hand, late in the investigation', ar: 'مطابقة السجلات يدوياً في مرحلة متأخرة من التحقيق' },
        to: { en: 'One reviewed timeline early, with offsets and conflicts surfaced', ar: 'خط زمني واحد تمت مراجعته مبكراً، مع كشف فروق التوقيت والتناقضات' },
        measure: { en: 'Time from scene release to a reviewed timeline', ar: 'الوقت من تسليم المسرح حتى خط زمني تمت مراجعته' } },
      { id: 'tested', icon: 'scale',
        from: { en: 'Alternatives considered informally', ar: 'النظر في البدائل بصورة غير منهجية' },
        to: { en: 'Every credible hypothesis recorded and tested against the evidence', ar: 'تسجيل كل فرضية معقولة واختبارها في ضوء الأدلة' },
        measure: { en: 'Hypotheses recorded and tested per case; decisions with a recorded rationale', ar: 'عدد الفرضيات المسجلة والمختبرة لكل قضية، والقرارات ذات المبررات المسجلة' } },
      { id: 'defensible', icon: 'doc',
        from: { en: 'Conclusions that are hard to trace to the evidence', ar: 'استنتاجات يصعب تتبّعها إلى الأدلة' },
        to: { en: 'Each conclusion traceable to its evidence and to the investigator’s decision', ar: 'كل استنتاج قابل للتتبّع إلى أدلته وإلى قرار المحقق' },
        measure: { en: 'Share of report statements linked to an evidence item', ar: 'نسبة عبارات التقرير المرتبطة بعنصر من الأدلة' } }
    ],
    note: { en: 'Measures, baselines and targets are agreed with the participating services. None are claimed here.', ar: 'يُتفق على المؤشرات وخطوط الأساس والمستهدفات مع الجهات المشاركة، ولا يُدّعى أي منها هنا.' },
    preconditions: [
      { en: 'Capture standards and plans available at the scene', ar: 'توفر معايير التوثيق والمخططات في موقع الحادث' },
      { en: 'Clock references recorded when logs and video are collected', ar: 'تسجيل المراجع الزمنية عند جمع السجلات والفيديو' },
      { en: 'Staff trained in hypothesis testing and in reading model outputs', ar: 'كوادر مدرَّبة على اختبار الفرضيات وقراءة مخرجات النماذج' }
    ]
  };

  /* ================================================================ 6. RESPONSIBLE AI AND OVERSIGHT (domain-specific) */
  const OVERSIGHT = {
    lead: { en: 'The risks specific to origin and cause work, and the safeguard built into each use case.', ar: 'المخاطر الخاصة بالعمل على المنشأ والسبب، والضمانة المدمجة في كل حالة استخدام.' },
    items: [
      { id: 'bias', icon: 'search', uses: ['documentation', 'hypotheses'],
        risk: { en: 'Suggestions anchor the investigator’s reading', ar: 'الاقتراحات قد تؤثر مسبقاً على قراءة المحقق' },
        safeguard: { en: 'The investigator records their own pattern observations before any suggestion is shown, and confirms or rejects each one.', ar: 'يسجّل المحقق ملاحظاته على الأنماط قبل عرض أي اقتراح، ثم يقبل كل اقتراح أو يرفضه.' } },
      { id: 'elimination', icon: 'alert', uses: ['hypotheses'],
        risk: { en: 'A cause is reached by elimination alone', ar: 'الوصول إلى السبب بالاستبعاد وحده' },
        safeguard: { en: 'An incendiary classification needs evidence that supports it. When it rests on ruling out accidental causes alone, a warning is shown and undetermined is offered (NFPA 921).', ar: 'يتطلب تصنيف الحريق متعمَّداً أدلة تدعمه. وإذا قام على استبعاد الأسباب العرضية وحده، يظهر تحذير ويُعرض خيار غير محدد (NFPA 921).' } },
      { id: 'model', icon: 'twin', uses: ['reconstruction'],
        risk: { en: 'Model output read as fact', ar: 'قراءة مخرجات النموذج كحقائق' },
        safeguard: { en: 'Every run shows its inputs, which are assumed or need checking, and its uncertainty. Runs test hypotheses; they do not determine an origin.', ar: 'يعرض كل تشغيل مدخلاته، وما هو مفترض منها أو يتطلب التحقق، ودرجة عدم اليقين. والتشغيلات تختبر الفرضيات ولا تحدد المنشأ.' } },
      { id: 'integrity', icon: 'lock', uses: ['documentation', 'correlation'],
        risk: { en: 'Scene media altered or its origin lost', ar: 'تعديل وسائط المسرح أو فقدان مصدرها' },
        safeguard: { en: 'Images and scans are hashed at capture, analytics work on copies, and each derived model records its sources.', ar: 'تُبصم الصور وعمليات المسح رقمياً عند الالتقاط، وتعمل التحليلات على نسخ، ويسجّل كل نموذج مشتق مصادره.' } },
      { id: 'clock', icon: 'clock', uses: ['correlation'],
        risk: { en: 'An adjusted time is taken as the record', ar: 'اعتبار الوقت المعدَّل هو السجل الأصلي' },
        safeguard: { en: 'Original timestamps are kept. An offset applies only once the investigator accepts it, and both times stay visible.', ar: 'تُحفظ الأختام الزمنية الأصلية، ولا يُطبَّق فرق التوقيت إلا بعد قبول المحقق، ويبقى الوقتان ظاهرين.' } },
      { id: 'disclosure', icon: 'list', uses: ['documentation', 'correlation', 'hypotheses', 'reconstruction'],
        risk: { en: 'AI involvement not disclosed', ar: 'عدم الإفصاح عن دور الذكاء الاصطناعي' },
        safeguard: { en: 'Every flag and suggestion, and the investigator’s response to it, is logged and can be disclosed.', ar: 'يُسجَّل كل تنبيه واقتراح، ورد المحقق عليه، ويمكن الإفصاح عنه.' } }
    ]
  };

  /* ================================================================ STRINGS FOR THE DEMONSTRATIONS */
  const UI = {
    /* the investigator decides throughout this domain, so the shared labels name the role */
    kindDecision: { en: 'Investigator decision point', ar: 'نقطة قرار المحقق' },
    kindIndication: { en: 'AI indication · requires investigator verification', ar: 'مؤشر من الذكاء الاصطناعي · يتطلب تحقق المحقق' },
    caseLabel: { en: 'Synthetic case', ar: 'حالة افتراضية' },
    plan: { en: 'Plan of Unit 3B', ar: 'مخطط الوحدة 3B' },
    // documentation
    covTitle: { en: 'Capture coverage', ar: 'شمول التوثيق' },
    covOverall: { en: 'Overall coverage', ar: 'التغطية الإجمالية' },
    layerCoverage: { en: 'Coverage', ar: 'التغطية' },
    layerStations: { en: 'Capture points', ar: 'نقاط التصوير' },
    gapsTitle: { en: 'Gaps flagged', ar: 'الثغرات المُنبَّه إليها' },
    capture: { en: 'Add to capture', ar: 'إضافة إلى التوثيق' },
    notNeeded: { en: 'Not needed', ar: 'غير لازم' },
    captured: { en: 'Captured', ar: 'تم التوثيق' },
    setAside: { en: 'Set aside by the investigator', ar: 'استبعده المحقق' },
    ownFirst: { en: 'Your own observations first', ar: 'ملاحظاتك أولاً' },
    ownFirstText: { en: 'Suggested annotations stay hidden until you have recorded your own pattern observations, to guard against anchoring.', ar: 'تبقى التعليقات المقترحة مخفية حتى تسجّل ملاحظاتك على الأنماط، تجنباً للتأثر المسبق.' },
    ownDone: { en: 'I have recorded my observations', ar: 'سجّلت ملاحظاتي' },
    suggestions: { en: 'Suggested annotations', ar: 'تعليقات مقترحة' },
    confirm: { en: 'Confirm', ar: 'قبول' },
    reject: { en: 'Reject', ar: 'رفض' },
    confirmed: { en: 'Confirmed by the investigator', ar: 'قبِله المحقق' },
    rejected: { en: 'Rejected by the investigator', ar: 'رفضه المحقق' },
    docGate: { en: 'Confirm documentation complete', ar: 'تأكيد اكتمال التوثيق' },
    docGateWait: { en: 'Respond to every gap first', ar: 'يجب الرد على كل ثغرة أولاً' },
    docGateDone: { en: 'Documentation confirmed by the investigator. The scene can be released.', ar: 'أكّد المحقق اكتمال التوثيق، ويمكن تسليم المسرح.' },
    // correlation
    tlTitle: { en: 'One timeline', ar: 'خط زمني واحد' },
    tlAt: { en: 'Time on the alarm panel clock', ar: 'الوقت بحسب ساعة لوحة الإنذار' },
    tlPlay: { en: 'Play the sequence', ar: 'تشغيل التسلسل' },
    flagsTitle: { en: 'Flags for review', ar: 'تنبيهات للمراجعة' },
    applyOffset: { en: 'Accept offset', ar: 'قبول فرق التوقيت' },
    keepOriginal: { en: 'Keep original', ar: 'الإبقاء على الأصل' },
    offsetApplied: { en: 'Offset accepted by the investigator. Original CCTV times are kept.', ar: 'قبِل المحقق فرق التوقيت، مع الاحتفاظ بأوقات الكاميرا الأصلية.' },
    offsetKept: { en: 'Original CCTV times kept by the investigator.', ar: 'أبقى المحقق على أوقات الكاميرا الأصلية.' },
    original: { en: 'original', ar: 'الأصلي' },
    approx: { en: 'approximate', ar: 'تقريبي' },
    followUp: { en: 'Follow-up', ar: 'المتابعة' },
    chosen: { en: 'Chosen by the investigator', ar: 'اختيار المحقق' },
    selectEvent: { en: 'Select an event on the timeline to see its source.', ar: 'اختر حدثاً على الخط الزمني لعرض مصدره.' },
    source: { en: 'Source', ar: 'المصدر' },
    // hypotheses
    mxTitle: { en: 'Hypothesis matrix', ar: 'مصفوفة الفرضيات' },
    mxHelp: { en: 'Select a cell to record your assessment. Starting values are the investigator’s assessments so far.', ar: 'اختر خانة لتسجيل تقييمك. القيم الأولية هي تقييمات المحقق حتى الآن.' },
    evidence: { en: 'Evidence', ar: 'الدليل' },
    checks: { en: 'Completeness checks', ar: 'فحوص الاكتمال' },
    noChecks: { en: 'No open checks.', ar: 'لا توجد فحوص مفتوحة.' },
    chkUnassessed: { en: '{h}: not yet assessed against {list}', ar: '{h}: لم تُقيَّم بعدُ مقابل {list}' },
    chkOrphan: { en: '{e} has not been assessed against any hypothesis.', ar: 'لم يُقيَّم {e} في ضوء أي فرضية.' },
    chkBalance: { en: '{a} has {x} assessments and {b} has {y}. Testing each hypothesis as thoroughly guards against expectation bias.', ar: 'لدى {a} عدد {x} تقييمات ولدى {b} عدد {y}. واختبار كل فرضية بالقدر نفسه يحدّ من التحيز المسبق.' },
    decision: { en: 'Investigator decision', ar: 'قرار المحقق' },
    finalHyp: { en: 'Final hypothesis', ar: 'الفرضية النهائية' },
    chooseOne: { en: 'Select…', ar: 'اختر…' },
    undeterminedOpt: { en: 'None sufficiently supported: cause undetermined', ar: 'لا توجد فرضية مدعومة بما يكفي: السبب غير محدد' },
    classification: { en: 'Classification', ar: 'التصنيف' },
    rationale: { en: 'Rationale', ar: 'المبررات' },
    rationaleHint: { en: 'Why this decision, on the evidence', ar: 'لماذا هذا القرار، استناداً إلى الأدلة' },
    record: { en: 'Record decision', ar: 'تسجيل القرار' },
    recordNeed: { en: 'Select an option and write the rationale', ar: 'اختر خياراً واكتب المبررات' },
    recorded: { en: 'Decision recorded: {h}, {c}. Open checks acknowledged: {n}. Showcase session only.', ar: 'تم تسجيل القرار: {h}، {c}. الفحوص المفتوحة المُقرّ بها: {n}. لجلسة العرض فقط.' },
    noHypothesis: { en: 'no hypothesis sufficiently supported', ar: 'لا توجد فرضية مدعومة بما يكفي' },
    warnInconsistent: { en: 'The selected hypothesis has evidence assessed as inconsistent: {list}. Record how each is explained.', ar: 'للفرضية المختارة أدلة قُيّمت بأنها غير متّسقة: {list}. سجّل تفسير كل منها.' },
    warnUnassessed: { en: 'The selected hypothesis still has items not assessed: {list}.', ar: 'ما زالت للفرضية المختارة عناصر لم تُقيَّم: {list}.' },
    warnElimination: { en: 'An incendiary classification needs evidence that supports deliberate ignition. Here it rests on fire patterns and on ruling out other causes. Eliminating accidental causes is not enough (NFPA 921); consider undetermined.', ar: 'يتطلب تصنيف الحريق متعمَّداً أدلة تدعم الإشعال المتعمَّد، بينما يقوم هنا على أنماط الحريق واستبعاد الأسباب الأخرى. واستبعاد الأسباب العرضية لا يكفي (NFPA 921)، فكّر في تصنيفه غير محدد.' },
    noSystemChoice: { en: 'The system does not select or rank hypotheses.', ar: 'لا يختار النظام الفرضيات ولا يرتّبها.' },
    // reconstruction
    mdTitle: { en: 'Model runs against the observed sequence', ar: 'تشغيلات النموذج مقارنةً بالتسلسل المرصود' },
    origin: { en: 'Origin hypothesis', ar: 'فرضية المنشأ' },
    balcony: { en: 'Balcony door', ar: 'باب الشرفة' },
    tAfter: { en: 'Seconds after the first activation', ar: 'الثواني بعد أول تفعيل' },
    predicted: { en: 'Predicted', ar: 'المتوقَّع' },
    observed: { en: 'Observed', ar: 'المرصود' },
    detector: { en: 'Detector', ar: 'الكاشف' },
    within: { en: 'Within the predicted window', ar: 'ضمن النطاق المتوقَّع' },
    outside: { en: 'Outside the predicted window', ar: 'خارج النطاق المتوقَّع' },
    fit: { en: 'Observed activations within the predicted window: {n} of {t}', ar: 'التفعيلات المرصودة ضمن النطاق المتوقَّع: {n} من {t}' },
    firstMismatch: { en: 'First activation predicted in {p}; observed in {o}.', ar: 'أول تفعيل متوقَّع في {p}، والمرصود في {o}.' },
    firstMatch: { en: 'First activation predicted and observed in {o}.', ar: 'أول تفعيل متوقَّع ومرصود في {o}.' },
    inputs: { en: 'Model inputs', ar: 'مدخلات النموذج' },
    modelCaution: { en: 'A good fit does not establish the origin. The investigator judges the inputs and what the comparison means.', ar: 'التطابق الجيد لا يثبت المنشأ، والمحقق هو من يحكم على المدخلات ودلالة المقارنة.' },
    legendSmoke: { en: 'Predicted smoke arrival', ar: 'وصول الدخان المتوقَّع' },
    legendObserved: { en: 'Observed activation', ar: 'تفعيل مرصود' },
    play: { en: 'Play', ar: 'تشغيل' },
    pause: { en: 'Pause', ar: 'إيقاف مؤقت' },
    reset: { en: 'Reset', ar: 'إعادة الضبط' }
  };

  return {
    schema: 'fain.domain/1', id: 'origin-cause', version: 'FAIN_ORIGIN_CAUSE_D1', status: 'draft', reviewed: '2026-12-06',
    case: 'fc-0147', references: ['nfpa-921', 'nfpa-1033', 'astm-e1618'],
    challenges: CHALLENGES, evidence: EVIDENCE, useCases: USE_CASES, scenario: SCENARIO,
    outcomes: OUTCOMES, oversight: OVERSIGHT, ui: UI
  };
});
