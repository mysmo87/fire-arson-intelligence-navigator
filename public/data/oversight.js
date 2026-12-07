'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: RESPONSIBLE AI AND HUMAN OVERSIGHT

   The rules every domain, use case and scenario follows:
     - six principles that apply everywhere
     - what AI may do, and what always remains with people (AI informs. People decide.)
     - the decision-gate pattern: a workflow in the format of the shared engine (flow.js),
       also used as the scenario template on each domain page until the domain's own
       scenario is approved
   The methodological reference is the systematic approach (the scientific method) set out in
   NFPA 921, Guide for Fire and Explosion Investigations.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_OVERSIGHT = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const PRINCIPLES = [
    { id: 'decides', icon: 'badge',
      title: { en: 'People decide', ar: 'القرار للإنسان' },
      text: { en: 'Every decision is made by a named, qualified person. Origin, cause, classification and any question of responsibility are determined by investigators; commanders, analysts, examiners and planners decide within their own roles. AI supports the work; it never makes the determination.', ar: 'يتخذ كل قرار شخص مؤهل ومحدد بالاسم؛ فالمحققون يحددون المنشأ والسبب والتصنيف وأي مسألة تتعلق بالمسؤولية، ويقرر القادة والمحللون والفاحصون والمخططون كلٌّ في نطاق دوره. يدعم الذكاء الاصطناعي العمل، لكنه لا يتخذ القرار أبداً.' } },
    { id: 'indications', icon: 'aispark',
      title: { en: 'Indications, not findings', ar: 'مؤشرات وليست نتائج' },
      text: { en: 'AI outputs are presented as indications, with their confidence, sources and limits. They are not verified forensic findings and never establish criminal responsibility.', ar: 'تُعرض مخرجات الذكاء الاصطناعي بوصفها مؤشرات، مع درجة الثقة والمصادر والقيود. وهي ليست نتائج جنائية جرى التحقق منها، ولا تثبت المسؤولية الجنائية بأي حال.' } },
    { id: 'method', icon: 'lab',
      title: { en: 'Scientific method and bias safeguards', ar: 'المنهج العلمي وضمانات الحد من التحيز' },
      text: { en: 'AI supports data collection and analysis within the systematic approach of NFPA 921. Hypotheses are developed and tested by the investigator, with safeguards against expectation and confirmation bias.', ar: 'يدعم الذكاء الاصطناعي جمع البيانات وتحليلها ضمن المنهج المنظم الوارد في NFPA 921. ويضع المحقق الفرضيات ويختبرها، مع ضمانات تحدّ من التحيز المسبق والتحيز التأكيدي.' } },
    { id: 'custody', icon: 'lock',
      title: { en: 'Evidence integrity and chain of custody', ar: 'سلامة الأدلة وسلسلة الحيازة' },
      text: { en: 'Analytics work on copies. Original evidence is preserved, and every access to it and every transformation of it is recorded in the custody trail.', ar: 'تعمل التحليلات على نسخ من الأدلة، وتُحفظ الأدلة الأصلية، ويُسجَّل كل وصول إليها وكل معالجة لها في سجل الحيازة.' } },
    { id: 'audit', icon: 'list',
      title: { en: 'Transparency and audit trail', ar: 'الشفافية وسجل التدقيق' },
      text: { en: 'Every AI-assisted step records its inputs, model version, output and the responsible person’s decision, so it can be reviewed, disclosed and explained in court.', ar: 'تسجّل كل خطوة يدعمها الذكاء الاصطناعي مدخلاتها وإصدار النموذج والمخرَج وقرار الشخص المسؤول، بحيث يمكن مراجعتها والإفصاح عنها وشرحها أمام المحكمة.' } },
    { id: 'lawful', icon: 'shield',
      title: { en: 'Lawful, proportionate and secure use', ar: 'استخدام مشروع ومتناسب وآمن' },
      text: { en: 'Data is used only under the applicable legal authority and policy, limited to what the case requires, and protected by access controls.', ar: 'تُستخدم البيانات فقط بموجب السند القانوني والسياسات المعمول بها، وفي حدود ما تتطلبه القضية، مع حمايتها بضوابط الوصول.' } }
  ];

  /* what AI may do, and what always remains with people (four each, parallel) */
  const SPLIT = {
    ai: [
      { en: 'Organise and search large volumes of data and media', ar: 'تنظيم كميات كبيرة من البيانات والوسائط والبحث فيها' },
      { en: 'Flag patterns, links and anomalies for review', ar: 'التنبيه إلى الأنماط والروابط والحالات غير المعتادة لمراجعتها' },
      { en: 'Check records for gaps and inconsistencies', ar: 'التحقق من السجلات بحثاً عن الفجوات والتناقضات' },
      { en: 'Prepare text from the approved case record', ar: 'صياغة نصوص من سجل القضية المعتمد' }
    ],
    human: [
      { en: 'Determine origin, cause and any question of responsibility', ar: 'تحديد المنشأ والسبب وأي مسألة تتعلق بالمسؤولية' },
      { en: 'Decide which evidence, links and actions are relevant', ar: 'تقرير أي الأدلة والروابط والإجراءات ذات صلة' },
      { en: 'Form, test and select hypotheses', ar: 'وضع الفرضيات واختبارها واختيار النهائية منها' },
      { en: 'Author, sign and stand behind every report and decision', ar: 'إعداد التقارير والقرارات وتوقيعها وتحمّل مسؤوليتها' }
    ]
  };

  /* the decision-gate pattern, drawn by flow.js in a 1000 × 560 box */
  const DECISION_FLOW = {
    kind: 'template',
    title: { en: 'The decision-gate pattern', ar: 'نمط بوابة القرار' },
    scenario: { en: 'How any AI or analytics output moves through an investigation: from evidence, through an indication, to a person’s decision and the record.', ar: 'كيف يمر أي مخرَج للذكاء الاصطناعي أو التحليلات عبر التحقيق: من الأدلة، إلى المؤشر، ثم إلى القرار البشري والسجل.' },
    zones: [
      { label: { en: 'Data and evidence', ar: 'البيانات والأدلة' }, tone: 'source', x: 30, y: 40, w: 220, h: 480 },
      { label: { en: 'Analytics and AI', ar: 'التحليلات والذكاء الاصطناعي' }, tone: 'ai', x: 290, y: 40, w: 300, h: 340 },
      { label: { en: 'Human decision authority', ar: 'صلاحية القرار البشري' }, tone: 'human', x: 630, y: 40, w: 340, h: 340 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 290, y: 410, w: 680, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'camera', x: 140, y: 130, name: { en: 'Scene and incident data', ar: 'بيانات المسرح والحادث' }, sub: { en: 'Synthetic', ar: 'افتراضية' },
        role: { en: 'Photographs, scene models, incident logs and responder observations.', ar: 'الصور ونماذج المسرح وسجلات الحادث وملاحظات المستجيبين.' } },
      { id: 's2', kind: 'source', icon: 'lab', x: 140, y: 280, name: { en: 'Evidence and lab results', ar: 'الأدلة ونتائج المختبر' }, sub: { en: 'Under chain of custody', ar: 'ضمن سلسلة الحيازة' },
        role: { en: 'Physical and digital evidence, and results validated by examiners.', ar: 'الأدلة المادية والرقمية، والنتائج التي تحقق منها الفاحصون.' } },
      { id: 's3', kind: 'source', icon: 'folder', x: 140, y: 430, name: { en: 'Records and intelligence', ar: 'السجلات والمعلومات' }, sub: { en: 'Lawful access only', ar: 'وصول مشروع فقط' },
        role: { en: 'Previous incidents, inspections, claims and intelligence records, accessed under legal authority.', ar: 'الحوادث السابقة وسجلات التفتيش والمطالبات والمعلومات، بموجب سند قانوني.' } },
      { id: 'an', kind: 'analytics', icon: 'cpu', x: 440, y: 140, name: { en: 'Analytics and AI models', ar: 'التحليلات ونماذج الذكاء الاصطناعي' }, sub: { en: 'Work on copies', ar: 'تعمل على نسخ' },
        role: { en: 'Search, correlate, rank, detect patterns or prepare text for review. Originals are never altered.', ar: 'البحث والربط والترتيب واكتشاف الأنماط أو إعداد النصوص للمراجعة، دون أي تعديل على الأصول.' } },
      { id: 'ind', kind: 'ai', icon: 'aispark', x: 440, y: 300, name: { en: 'AI indication', ar: 'مؤشر الذكاء الاصطناعي' }, sub: { en: 'Confidence · sources · limits', ar: 'الثقة · المصادر · القيود' },
        role: { en: 'A pattern, a link, a ranking or proposed text, labelled as AI-generated and as requiring verification.', ar: 'نمط أو رابط أو ترتيب أو نص مقترح، موسوم بأنه مولَّد بالذكاء الاصطناعي ويتطلب التحقق.' } },
      { id: 'rev', kind: 'human', icon: 'search', x: 800, y: 140, name: { en: 'Human review', ar: 'المراجعة البشرية' }, sub: { en: 'Tests against the evidence', ar: 'يختبره في ضوء الأدلة' },
        role: { en: 'The responsible person (the investigator, commander, analyst or examiner) examines the indication, its sources and its limits, and tests it against the evidence.', ar: 'يفحص الشخص المسؤول (المحقق أو القائد أو المحلل أو الفاحص) المؤشر ومصادره وقيوده، ويختبره في ضوء الأدلة.' } },
      { id: 'dec', kind: 'human', icon: 'badge', x: 800, y: 300, name: { en: 'Human decision', ar: 'القرار البشري' }, sub: { en: 'Accept · reject · ask for more', ar: 'قبول · رفض · طلب المزيد' },
        role: { en: 'Only the responsible person decides what is acted on or enters the case, and why.', ar: 'الشخص المسؤول وحده يقرر ما يُعتمد أو يدخل في القضية، ولماذا.' } },
      { id: 'log', kind: 'record', icon: 'list', x: 630, y: 465, name: { en: 'Audit trail', ar: 'سجل التدقيق' }, sub: { en: 'Inputs · model · output · decision', ar: 'المدخلات · النموذج · المخرَج · القرار' },
        role: { en: 'A permanent record for supervisors, disclosure and court.', ar: 'سجل دائم للمشرفين وللإفصاح وللمحكمة.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an', label: { en: 'Working copies', ar: 'نسخ عمل' } },
      { id: 'e2', from: 's2', to: 'an' },
      { id: 'e3', from: 's3', to: 'an' },
      { id: 'e4', from: 'an', to: 'ind', label: { en: 'Indication generated', ar: 'إنشاء المؤشر' } },
      { id: 'e5', from: 'ind', to: 'rev', label: { en: 'Presented for review', ar: 'عرضه للمراجعة' } },
      { id: 'e6', from: 'rev', to: 'dec', label: { en: 'Evidence-based judgement', ar: 'حكم مبني على الأدلة' } },
      { id: 'e7', from: 'rev', to: 'an', label: { en: 'Further analysis requested', ar: 'طلب تحليل إضافي' } },
      { id: 'e8', from: 'ind', to: 'log', label: { en: 'Logged', ar: 'تسجيل' } },
      { id: 'e9', from: 'dec', to: 'log', label: { en: 'Decision and rationale', ar: 'القرار ومبرراته' } }
    ],
    steps: [
      { title: { en: 'Evidence enters as working copies', ar: 'تدخل الأدلة كنسخ عمل' },
        text: { en: 'Data and evidence reach the analytics as copies. The originals stay preserved under chain of custody.', ar: 'تصل البيانات والأدلة إلى التحليلات كنسخ، وتبقى الأصول محفوظة ضمن سلسلة الحيازة.' },
        nodes: ['s1', 's2', 's3', 'an'], edges: ['e1', 'e2', 'e3'] },
      { title: { en: 'Analytics produce an indication', ar: 'تُنتج التحليلات مؤشراً' },
        text: { en: 'A model or an analysis produces an indication: a pattern, a link, a ranking or proposed text. It is labelled as AI-generated.', ar: 'يُنتج النموذج أو التحليل مؤشراً: نمطاً أو رابطاً أو ترتيباً أو نصاً مقترحاً، ويوسم بأنه مولَّد بالذكاء الاصطناعي.' },
        nodes: ['an', 'ind'], edges: ['e4'] },
      { title: { en: 'The indication is presented with its limits', ar: 'يُعرض المؤشر مع قيوده' },
        text: { en: 'The responsible person sees the indication together with its confidence, the data it used and its known limitations.', ar: 'يطّلع الشخص المسؤول على المؤشر مع درجة الثقة والبيانات التي استند إليها والقيود المعروفة.' },
        nodes: ['ind', 'rev'], edges: ['e5'] },
      { title: { en: 'A person tests it', ar: 'يختبره الشخص المسؤول' },
        text: { en: 'If the indication is not sufficiently supported, the responsible person asks for further analysis or sets it aside.', ar: 'إذا لم يكن المؤشر مدعوماً بما يكفي، يطلب الشخص المسؤول تحليلاً إضافياً أو يستبعده.' },
        nodes: ['rev', 'an'], edges: ['e7'] },
      { title: { en: 'People decide', ar: 'القرار للإنسان' },
        text: { en: 'The responsible person accepts or rejects it on the evidence. The system makes no determination.', ar: 'يقبل الشخص المسؤول المؤشر أو يرفضه بناءً على الأدلة، ولا يتخذ النظام أي قرار.' },
        nodes: ['rev', 'dec'], edges: ['e6'] },
      { title: { en: 'Everything is recorded', ar: 'يُسجَّل كل شيء' },
        text: { en: 'Inputs, model version, output, decision and rationale are recorded for supervisors, disclosure and court.', ar: 'تُسجَّل المدخلات وإصدار النموذج والمخرَج والقرار ومبرراته، للمشرفين وللإفصاح وللمحكمة.' },
        nodes: ['ind', 'dec', 'log'], edges: ['e8', 'e9'] }
    ],
    limitations: { en: 'A pattern for discussion and illustration, not a certified procedure. Each service applies its own legal framework, standard operating procedures and approval levels.', ar: 'نمط للنقاش والتوضيح، وليس إجراءً معتمداً. تطبّق كل جهة إطارها القانوني وإجراءات التشغيل القياسية ومستويات الاعتماد الخاصة بها.' }
  };

  const LAYERS = {
    source: { en: 'Data and evidence', ar: 'البيانات والأدلة' },
    analytics: { en: 'Analytics and AI processing', ar: 'معالجة التحليلات والذكاء الاصطناعي' },
    ai: { en: 'AI-generated indication', ar: 'مؤشر مولَّد بالذكاء الاصطناعي' },
    human: { en: 'Human decision authority', ar: 'صلاحية القرار البشري' },
    record: { en: 'Record and audit', ar: 'السجل والتدقيق' }
  };

  /* what each content label means (the labels themselves are in data/domains.js) */
  const KIND_NOTES = {
    synthetic: { en: 'Invented for illustration. No real case, person, address or record.', ar: 'مُعدّة لأغراض التوضيح، ولا تمثل أي قضية أو شخص أو عنوان أو سجل حقيقي.' },
    indication: { en: 'Output of an AI or analytics model. Not a finding until the responsible person has verified it. In this showcase phase every indication is scripted.', ar: 'مخرَج لنموذج ذكاء اصطناعي أو تحليلات، ولا يُعدّ نتيجة حتى يتحقق منه الشخص المسؤول. وفي مرحلة العرض هذه تُعدّ جميع المؤشرات مسبقاً.' },
    simulation: { en: 'A scripted demonstration on synthetic data. It shows how AI support would behave; no AI model, retrieval or external service runs in this phase.', ar: 'عرض مُعدّ مسبقاً على بيانات افتراضية، يوضح كيف سيعمل دعم الذكاء الاصطناعي، ولا يعمل في هذه المرحلة أي نموذج ذكاء اصطناعي أو استرجاع أو خدمة خارجية.' },
    decision: { en: 'A point where only a named person decides (the investigator, commander, analyst or another responsible role), and the decision is recorded. Each domain names the role.', ar: 'نقطة يقرر فيها شخص محدد وحده (المحقق أو القائد أو المحلل أو أي دور مسؤول آخر)، ويُسجَّل قراره. ويحدد كل مجال صاحب الدور.' },
    illustrative: { en: 'Shows what a capability could do. It does not describe a deployed system.', ar: 'يوضح ما يمكن أن تقدمه القدرة، ولا يصف نظاماً قائماً.' },
    template: { en: 'Shows the structure a section will follow, before its content is approved.', ar: 'يعرض البنية التي سيتبعها القسم قبل اعتماد محتواه.' },
    draft: { en: 'Content awaiting validation by the programme team. An internal state, not shown to visitors.', ar: 'محتوى بانتظار تحقق فريق البرنامج، وهي حالة داخلية لا تظهر للزوار.' }
  };

  const UI = {
    kicker: { en: 'Governance', ar: 'الحوكمة' },
    title: { en: 'Responsible AI & Oversight', ar: 'الذكاء الاصطناعي المسؤول والرقابة' },
    text: { en: 'AI informs. People decide. The rules that every domain, use case and scenario in this environment follows.', ar: 'الذكاء الاصطناعي يُبيّن، والقرار للإنسان. هذه هي القواعد التي يلتزم بها كل مجال وحالة استخدام وسيناريو في هذه البيئة.' },
    synthetic: { en: 'This environment uses synthetic, sanitised data only. No real case, person, address or organisational record appears in any scenario.', ar: 'تستخدم هذه البيئة بيانات افتراضية ومنقّحة فقط، ولا تظهر في أي سيناريو قضية أو شخص أو عنوان أو سجل حقيقي لأي جهة.' },
    principles: { en: 'Six principles', ar: 'ستة مبادئ' },
    splitTitle: { en: 'Who does what', ar: 'توزيع الأدوار' },
    aiMay: { en: 'AI may', ar: 'يمكن للذكاء الاصطناعي' },
    humanAlways: { en: 'People always', ar: 'يتولى الإنسان دائماً' },
    labelsTitle: { en: 'How content is labelled', ar: 'كيف يُوسم المحتوى' },
    labelsText: { en: 'Every item in this environment carries one of these labels, so a visitor always knows what they are looking at.', ar: 'يحمل كل عنصر في هذه البيئة أحد هذه الوسوم، ليعرف الزائر دائماً طبيعة ما يراه.' },
    flowLegend: { en: 'Legend', ar: 'دليل الرموز' },
    selectNode: { en: 'Select any component to see its role.', ar: 'اختر أي مكوّن لمعرفة دوره.' },
    role: { en: 'Role', ar: 'الدور' },
    scenario: { en: 'Scenario', ar: 'السيناريو' },
    limitations: { en: 'Limitations', ar: 'حدود هذا النمط' }
  };

  return { version: 'FAIN_OVERSIGHT_V1', ui: UI, principles: PRINCIPLES, split: SPLIT, flow: DECISION_FLOW, layers: LAYERS, kindNotes: KIND_NOTES };
});
