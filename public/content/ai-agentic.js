'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN 07, AI & AGENTIC INVESTIGATION
   Phase 2 content. Status: DRAFT FOR REVIEW.

   Contents (the six sections of every domain page):
     challenges   four operational challenges
     evidence     the records an assistant would work across, how each is handled, and which
                  use cases use it
     useCases     one use case per focus area, in the five-part structure, each with a live
                  demonstration (demos/ai-agentic.js) on the training case file
     scenario     the decision-support scenario, a workflow for the shared engine (flow.js)
     outcomes     shifts in practice and the measures a service can track (no promised figures)
     oversight    domain-specific risks and safeguards, on top of the six principles

   Scope of this phase: no model, no retrieval, no conversational interface and no external
   service. The domain shows the controls an assistant would sit inside: proposed plans that
   need approval, deterministic checks, registers, fixed templates and audit logs. Anything that
   illustrates assistant behaviour is scripted for training and labelled as such.

   The training case file is entirely synthetic: the file of the Unit 3B fire (cases/fc-0147-file.js,
   ref CF-0147), consistent with domain 02's training case FC-0147 (cases/fc-0147.js).

   Method references: NFPA 921 and NFPA 1033 for the investigation and the investigator's
   competence, ISO/IEC 27037 for digital evidence, ISO/IEC 17025 for laboratory results.
   ===================================================================== */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  else { root.FAIN_DOMAIN_CONTENT = root.FAIN_DOMAIN_CONTENT || {}; root.FAIN_DOMAIN_CONTENT[C.id] = C; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================================================================ 1. OPERATIONAL CHALLENGES */
  const CHALLENGES = {
    lead: { en: 'Investigators spend a growing share of their time keeping the file in order rather than investigating.', ar: 'يقضي المحققون جزءاً متزايداً من وقتهم في تنظيم ملف القضية بدلاً من التحقيق نفسه.' },
    items: [
      { id: 'volume', icon: 'folder',
        title: { en: 'Case files grow faster than they can be checked', ar: 'ملفات القضايا تتضخم أسرع من القدرة على تدقيقها' },
        text: { en: 'Statements, exports, photo logs, laboratory reports and decisions accumulate across teams. Each is checked by hand against the procedure, so gaps and inconsistencies surface late, at supervisor review or in court.', ar: 'تتراكم الإفادات والمستخرجات وسجلات الصور وتقارير المختبر والقرارات لدى فرق متعددة، ويُدقَّق كل منها يدوياً مقابل الإجراء، فتظهر الثغرات والتناقضات متأخرة، عند مراجعة المشرف أو أمام المحكمة.' },
        stake: { en: 'A gap found at disclosure is far harder to close than one found today.', ar: 'الثغرة التي تُكتشف عند الإفصاح أصعب بكثير في معالجتها من ثغرة تُكتشف اليوم.' } },
      { id: 'custody', icon: 'lock',
        title: { en: 'Custody errors undermine evidence', ar: 'أخطاء سلسلة الحيازة تُضعف الأدلة' },
        text: { en: 'A transposed seal number, an unsigned transfer or a copy with the wrong hash can call an exhibit into question. Such errors are easy to make and hard to spot in a long log.', ar: 'رقم ختم مقلوب الأرقام، أو عملية نقل غير موقّعة، أو نسخة ببصمة رقمية مختلفة، قد يثير الشك في حرز كامل. وهذه الأخطاء سهلة الوقوع وصعبة الاكتشاف في سجل طويل.' },
        stake: { en: 'An unexplained break in custody can exclude an exhibit.', ar: 'انقطاع غير مفسَّر في سلسلة الحيازة قد يؤدي إلى استبعاد الحرز.' } },
      { id: 'knowledge', icon: 'openbook',
        title: { en: 'Knowledge is scattered and versioned', ar: 'المعرفة متفرقة ومتعددة الإصدارات' },
        text: { en: 'Standards, procedures, bulletins and forms sit in folders and inboxes, in several versions. It is not always clear which version is approved, who owns it, or when it is due for review.', ar: 'المعايير والإجراءات والنشرات والنماذج موزعة بين المجلدات والبريد، وبإصدارات متعددة. ولا يتضح دائماً أي إصدار هو المعتمد، ومن يملكه، ومتى موعد مراجعته.' },
        stake: { en: 'Work done to an outdated procedure is open to challenge.', ar: 'العمل وفق إجراء منتهي الصلاحية عرضة للطعن.' } },
      { id: 'reporting', icon: 'doc',
        title: { en: 'Report writing takes time away from investigation', ar: 'كتابة التقارير تستقطع وقتاً من التحقيق' },
        text: { en: 'Much of a report restates what is already recorded: times, exhibits, decisions and results. Written from scratch at the end, it is slow, and a statement can drift from its source.', ar: 'يعيد جزء كبير من التقرير صياغة ما سُجّل أصلاً: الأوقات والأحراز والقرارات والنتائج. وكتابته من البداية في آخر التحقيق بطيئة، وقد تبتعد العبارة عن مصدرها.' },
        stake: { en: 'A sentence that cannot be traced to a record weakens the report.', ar: 'العبارة التي لا يمكن تتبّعها إلى سجل تُضعف التقرير.' } }
    ]
  };

  /* ================================================================ 2. DATA AND EVIDENCE SOURCES */
  const EVIDENCE = {
    lead: { en: 'The records an assistant would work across, how each is handled, and which use cases use it. In the demonstrations every record is synthetic.', ar: 'السجلات التي يعمل عليها المساعد، وكيفية التعامل مع كل منها، وحالات الاستخدام التي تستفيد منها. وجميع السجلات في العروض التوضيحية افتراضية.' },
    rows: [
      { id: 'file', source: 'incident-records', icon: 'folder', uses: ['assistant', 'review', 'reporting'],
        name: { en: 'Case file and document index', ar: 'ملف القضية وفهرس المستندات' },
        gives: { en: 'What the file holds, who made each document, and when', ar: 'محتويات الملف، ومُعدّ كل مستند، وتاريخه' },
        handling: { en: 'Read through the case permissions; the assistant writes nothing to it', ar: 'يُقرأ وفق صلاحيات القضية، ولا يكتب المساعد فيه شيئاً' } },
      { id: 'notes', source: 'investigator-notes', icon: 'doc', uses: ['assistant', 'review', 'reporting'],
        name: { en: 'Investigator’s notes, matrix and decision log', ar: 'ملاحظات المحقق ومصفوفة الفرضيات وسجل القرارات' },
        gives: { en: 'Recorded decisions with their rationale, and hypothesis assessments', ar: 'القرارات المسجّلة ومبرراتها، وتقييمات الفرضيات' },
        handling: { en: 'The investigator’s own record; templates quote it, never rewrite it', ar: 'سجل المحقق الخاص، تقتبس منه القوالب ولا تعيد صياغته' } },
      { id: 'custody', source: 'custody-records', icon: 'lock', uses: ['custody', 'review'],
        name: { en: 'Exhibit register and custody log', ar: 'سجل الأحراز وسجل سلسلة الحيازة' },
        gives: { en: 'Every exhibit, its seal or hash, and every transfer', ar: 'كل حرز، ورقم ختمه أو بصمته، وكل عملية نقل' },
        handling: { en: 'Append-only: checks read it; notes are added, entries never changed', ar: 'سجل إضافي فقط: تقرأه الفحوص، وتُضاف الملاحظات، ولا تُعدَّل القيود' } },
      { id: 'statements', source: 'statements', icon: 'users', uses: ['review', 'reporting'],
        name: { en: 'Occupant, witness and responder accounts', ar: 'إفادات الساكن والشهود والمستجيبين' },
        gives: { en: 'Times, observations and items handed over', ar: 'الأوقات والمشاهدات والأشياء المسلَّمة' },
        handling: { en: 'Personal data: lawful basis, minimal scope, access limited to the case', ar: 'بيانات شخصية: بسند قانوني، وبالحد الأدنى من النطاق، والوصول مقصور على القضية' } },
      { id: 'logs', source: 'building-systems', icon: 'siren', uses: ['assistant', 'review'],
        name: { en: 'Alarm panel export', ar: 'مستخرج لوحة الإنذار' },
        gives: { en: 'The time-stamped detector sequence and the panel clock', ar: 'تسلسل الكواشف المؤرَّخ وساعة اللوحة' },
        handling: { en: 'Hashed at export; compared read-only', ar: 'يُبصم رقمياً عند الاستخراج، ويُقارَن للقراءة فقط' } },
      { id: 'cctv', source: 'cctv', icon: 'video', uses: ['assistant', 'custody'],
        name: { en: 'CCTV export and working copies', ar: 'مستخرج الكاميرا ونسخ العمل' },
        gives: { en: 'Movements at the unit door; viewing index', ar: 'الحركة عند باب الوحدة، وفهرس المشاهدة' },
        handling: { en: 'Master kept; analytics on working copies, each hash checked', ar: 'يُحفظ الأصل، وتعمل التحليلات على نسخ عمل مع التحقق من بصمة كل منها' } },
      { id: 'lab', source: 'lab-results', icon: 'lab', uses: ['review', 'custody', 'reporting'],
        name: { en: 'Laboratory requests and results', ar: 'طلبات المختبر ونتائجه' },
        gives: { en: 'What was submitted, what was reported, and by whom', ar: 'ما أُرسل، وما أُبلغ عنه، ومن قام بذلك' },
        handling: { en: 'Validated by a qualified examiner (ISO/IEC 17025)', ar: 'يتحقق منها فاحص مؤهل (ISO/IEC 17025)' } },
      { id: 'photo', source: 'scene-imagery', icon: 'camera', uses: ['custody', 'reporting'],
        name: { en: 'Photo log and hash manifest', ar: 'سجل الصور وبيان البصمات' },
        gives: { en: 'The set of scene images and the hash of each', ar: 'مجموعة صور المسرح وبصمة كل صورة' },
        handling: { en: 'Hashed at capture (ISO/IEC 27037); originals never edited', ar: 'تُبصم عند الالتقاط (ISO/IEC 27037)، ولا تُعدَّل الأصول' } },
      { id: 'reference', source: 'reference', icon: 'openbook', uses: ['knowledge', 'assistant'],
        name: { en: 'Standards, procedures and guidance', ar: 'المعايير والإجراءات والأدلة الإرشادية' },
        gives: { en: 'Approved sources with version, owner and review date', ar: 'مصادر معتمدة مع الإصدار والمالك وتاريخ المراجعة' },
        handling: { en: 'Controlled register; only approved, in-date sources are eligible', ar: 'سجل مضبوط، ولا يؤهَّل إلا المعتمد الساري منها' } }
    ]
  };

  /* ================================================================ 3. USE CASES (one per focus area) */
  const USE_CASES = [
    { id: 'assistant', demo: 'planner', icon: 'agent',
      summary: { en: 'A proposed task plan for the next phase, each step approved, narrowed or declined by the investigator.', ar: 'خطة مهام مقترحة للمرحلة التالية، يعتمد المحقق كل خطوة فيها أو يضيّق نطاقها أو يرفضها.' },
      parts: {
        challenge: { en: 'Routine follow-up tasks crowd out investigative work, and delegating them must not mean losing control.', ar: 'المهام الروتينية للمتابعة تزاحم العمل التحقيقي، وتفويضها يجب ألا يعني فقدان السيطرة.' },
        data: { en: 'The case file, the alarm export, the CCTV working copy, statements and the exhibit register, each within a declared scope.', ar: 'ملف القضية ومستخرج الإنذار ونسخة عمل الكاميرا والإفادات وسجل الأحراز، كل منها ضمن نطاق مُعلَن.' },
        capability: { en: 'Proposes a sequenced plan in which every step names its tool, its data scope and its risk, and runs only the steps approved.', ar: 'يقترح خطة متسلسلة تحدد كل خطوة فيها أداتها ونطاق بياناتها ومستوى مخاطرها، ولا يُنفَّذ منها إلا ما اعتُمد.' },
        decision: { en: 'The investigator approves, narrows or declines each step, can stop everything at any time, and records or sets aside each result.', ar: 'يعتمد المحقق كل خطوة أو يضيّق نطاقها أو يرفضها، ويمكنه إيقاف كل شيء في أي وقت، ويسجّل كل نتيجة أو يستبعدها.' },
        outcome: { en: 'Follow-up done sooner, with every action approved, scoped and logged.', ar: 'إنجاز المتابعة أسرع، مع اعتماد كل إجراء وتحديد نطاقه وتسجيله.' }
      },
      limits: { en: 'In this training environment the plan and its results are scripted; no model runs. A future assistant would propose; it would never act without approval or contact anyone outside the service.', ar: 'في هذه البيئة التدريبية، الخطة ونتائجها مُعدّة مسبقاً ولا يعمل أي نموذج. والمساعد المستقبلي يقترح فقط، ولا يتصرف دون اعتماد، ولا يتواصل مع أي جهة خارج الجهة المختصة.' } },
    { id: 'review', demo: 'review', icon: 'search',
      summary: { en: 'The file checked against the case file standard, with inconsistencies between documents flagged.', ar: 'تدقيق الملف مقابل معيار ملف القضية، مع التنبيه إلى التناقضات بين المستندات.' },
      parts: {
        challenge: { en: 'Missing documents and contradictions between them are found late, often at supervisor review.', ar: 'تُكتشف المستندات الناقصة والتناقضات بينها متأخرة، وغالباً عند مراجعة المشرف.' },
        data: { en: 'The document index, statements, exports, laboratory requests and results, and the exhibit register.', ar: 'فهرس المستندات والإفادات والمستخرجات وطلبات المختبر ونتائجه وسجل الأحراز.' },
        capability: { en: 'Checks each requirement of the procedure as present, incomplete or missing, and flags where two documents disagree, quoting both.', ar: 'يتحقق من كل متطلب في الإجراء: موجود أو ناقص أو غير موجود، وينبّه إلى مواضع اختلاف مستندين مع اقتباس كليهما.' },
        decision: { en: 'The investigator accepts each flag and raises a task, explains it with a reason, or dismisses it, then confirms the file is ready for supervisor review.', ar: 'يقبل المحقق كل تنبيه ويُنشئ مهمة، أو يفسّره بسبب مكتوب، أو يستبعده، ثم يؤكد جاهزية الملف لمراجعة المشرف.' },
        outcome: { en: 'Files reach the supervisor with gaps known and every flag answered.', ar: 'تصل الملفات إلى المشرف والثغرات معروفة وكل تنبيه مُجاب عليه.' }
      },
      limits: { en: 'The checks test presence and agreement between records. They cannot tell whether a document is correct, and a clean result is not a complete review.', ar: 'تتحقق الفحوص من وجود السجلات واتساقها فيما بينها، ولا يمكنها الحكم على صحة المستند، والنتيجة الخالية من التنبيهات لا تعني مراجعة مكتملة.' } },
    { id: 'custody', demo: 'custody', icon: 'lock',
      summary: { en: 'Every exhibit’s chain of custody on one timeline, with deterministic checks flagged for decision.', ar: 'سلسلة حيازة كل حرز على خط زمني واحد، مع فحوص محددة القواعد تُعرض نتائجها للقرار.' },
      parts: {
        challenge: { en: 'Breaks, gaps and mismatches in custody records are easy to miss and costly when found in court.', ar: 'الانقطاعات والفجوات وعدم التطابق في سجلات الحيازة يسهل إغفالها، وكلفتها عالية إذا اكتُشفت أمام المحكمة.' },
        data: { en: 'The exhibit register and the custody log: holders, times, seal numbers, hashes and signatures.', ar: 'سجل الأحراز وسجل الحيازة: الحائزون والأوقات وأرقام الأختام والبصمات الرقمية والتوقيعات.' },
        capability: { en: 'Runs fixed checks for continuity of holder, time with a person or courier, seal and hash agreement, and missing signatures.', ar: 'يُجري فحوصاً ثابتة لاستمرارية الحائز، ومدة البقاء لدى شخص أو ناقل، وتطابق الأختام والبصمات، والتوقيعات الناقصة.' },
        decision: { en: 'The investigator decides each flag: resolved with a note, escalated to the evidence officer, or recorded as a limitation for disclosure.', ar: 'يقرر المحقق بشأن كل تنبيه: معالجته مع ملاحظة، أو إحالته إلى مسؤول الأدلة، أو تسجيله قيداً للإفصاح.' },
        outcome: { en: 'Custody issues found while they can still be explained, with the original log intact.', ar: 'اكتشاف مسائل الحيازة وما زال تفسيرها ممكناً، مع بقاء السجل الأصلي كما هو.' }
      },
      limits: { en: 'The checks follow the records as written. They never change the log, and they cannot detect an error that the records agree on.', ar: 'تتبع الفحوص السجلات كما كُتبت، ولا تغيّر السجل أبداً، ولا تكشف خطأً تتفق عليه السجلات.' } },
    { id: 'knowledge', demo: 'knowledge', icon: 'openbook',
      summary: { en: 'The governed register of sources a future assistant would be bound to, with eligibility shown.', ar: 'السجل المضبوط للمصادر التي يلتزم بها أي مساعد مستقبلي، مع بيان المؤهَّل منها.' },
      parts: {
        challenge: { en: 'Guidance exists in several versions, and nothing marks which version may be relied on.', ar: 'الإرشادات موجودة بإصدارات متعددة، ولا شيء يحدد الإصدار الذي يمكن الاعتماد عليه.' },
        data: { en: 'Published standards by name and title, and illustrative internal procedures, bulletins, forms and templates, each with owner and review date; the internal documents also carry a version.', ar: 'المعايير المنشورة بأسمائها وعناوينها، وإجراءات ونشرات ونماذج وقوالب داخلية توضيحية، لكل منها مالك وتاريخ مراجعة، وللوثائق الداخلية إصدار أيضاً.' },
        capability: { en: 'Flags expired, draft and unreviewed sources as not eligible, and shows which sources could be cited under the current decisions.', ar: 'ينبّه إلى المصادر منتهية الصلاحية والمسودات وغير المراجعة بأنها غير مؤهلة، ويبيّن المصادر التي يمكن الاستشهاد بها وفق القرارات الحالية.' },
        decision: { en: 'The knowledge manager approves, suspends or sends each source for review; the investigator relies only on eligible sources.', ar: 'يعتمد مدير المعرفة كل مصدر أو يعلّقه أو يحيله للمراجعة، ولا يعتمد المحقق إلا على المصادر المؤهلة.' },
        outcome: { en: 'One controlled body of knowledge, ready before any assistant uses it.', ar: 'مرجع معرفي واحد مضبوط، جاهز قبل أن يستخدمه أي مساعد.' }
      },
      limits: { en: 'This phase shows the register only. It answers no questions and retrieves nothing; any future answer would have to cite an eligible source and show its version. Published standards are cited by name and title only, with no section numbers, and the edition held is to be confirmed. The internal procedures, forms and templates are illustrative, with invented codes, pending validation against the service’s own documents.', ar: 'تعرض هذه المرحلة السجل فقط، فلا تجيب عن أسئلة ولا تسترجع شيئاً. وأي إجابة مستقبلية يجب أن تستشهد بمصدر مؤهل وتبيّن إصداره. ويُستشهد بالمعايير المنشورة بأسمائها وعناوينها فقط دون أرقام بنود، والطبعة المعتمدة قيد التأكيد. أما الإجراءات والنماذج والقوالب الداخلية فهي توضيحية برموز مُفترضة، بانتظار التحقق منها مقابل الوثائق المعتمدة لدى الجهة.' } },
    { id: 'reporting', demo: 'report', icon: 'doc',
      summary: { en: 'Report sections filled by a fixed template from recorded decisions, approved section by section.', ar: 'أقسام التقرير تُعبّأ بقالب ثابت من القرارات المسجّلة، وتُعتمد قسماً قسماً.' },
      parts: {
        challenge: { en: 'Reports restate recorded facts by hand, late in the investigation, and sentences lose their link to the record.', ar: 'تعيد التقارير كتابة الوقائع المسجّلة يدوياً في مرحلة متأخرة، فتفقد العبارات صلتها بالسجل.' },
        data: { en: 'Recorded decisions, the exhibit register, the document index, laboratory results and approved procedures.', ar: 'القرارات المسجّلة وسجل الأحراز وفهرس المستندات ونتائج المختبر والإجراءات المعتمدة.' },
        capability: { en: 'Fills fixed template sentences with values from the records and links every sentence to its source. No text is generated.', ar: 'يعبّئ عبارات قالب ثابتة بقيم من السجلات، ويربط كل عبارة بمصدرها، ولا يُنشئ أي نص.' },
        decision: { en: 'The investigator records the determination, approves each section or returns it for rework, and signs off the report.', ar: 'يسجّل المحقق القرار بشأن السبب، ويعتمد كل قسم أو يعيده للتعديل، ثم يوقّع التقرير.' },
        outcome: { en: 'Reports finished sooner, every sentence traceable, the determination always the investigator’s.', ar: 'إنجاز التقارير أسرع، وكل عبارة قابلة للتتبّع، والقرار بشأن السبب دائماً للمحقق.' }
      },
      limits: { en: 'The template restates what is recorded; it adds no analysis. The determination section stays blank until the investigator records a decision.', ar: 'يعيد القالب عرض ما هو مسجّل دون إضافة أي تحليل، ويبقى قسم القرار فارغاً حتى يسجّل المحقق قراره.' } }
  ];

  /* ================================================================ 4. DECISION-SUPPORT SCENARIO (flow.js, 1000 × 560) */
  const SCENARIO = {
    id: 'cf-0147', kind: 'synthetic',
    title: { en: 'CF-0147: an assistant inside the investigator’s controls', ar: 'CF-0147: مساعد يعمل ضمن ضوابط المحقق' },
    scenario: { en: 'The case file of the Unit 3B fire end to end: what the checks and the scripted assistant flag, and the approvals only the investigator gives.', ar: 'ملف قضية حريق الوحدة 3B من البداية إلى النهاية: ما تنبّه إليه الفحوص والمساعد المُعدّ مسبقاً، والاعتمادات التي يمنحها المحقق وحده.' },
    zones: [
      { label: { en: 'Case file and register', ar: 'ملف القضية والسجل' }, tone: 'source', x: 30, y: 40, w: 180, h: 480 },
      { label: { en: 'Checks and assistant', ar: 'الفحوص والمساعد' }, tone: 'ai', x: 240, y: 40, w: 370, h: 360 },
      { label: { en: 'Investigator', ar: 'المحقق' }, tone: 'human', x: 640, y: 40, w: 330, h: 440 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 240, y: 430, w: 370, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'folder', x: 120, y: 110, name: { en: 'Case file', ar: 'ملف القضية' }, sub: { en: '16 documents', ar: '16 مستنداً' },
        role: { en: 'The document index of CF-0147: reports, statements, exports, laboratory records and the decision log.', ar: 'فهرس مستندات الملف CF-0147: التقارير والإفادات والمستخرجات وسجلات المختبر وسجل القرارات.' } },
      { id: 's2', kind: 'source', icon: 'lock', x: 120, y: 250, name: { en: 'Exhibits and custody', ar: 'الأحراز والحيازة' }, sub: { en: '7 exhibits · 21 transfers', ar: '7 أحراز · 21 عملية نقل' },
        role: { en: 'The exhibit register and the append-only custody log, with seals, hashes and signatures.', ar: 'سجل الأحراز وسجل الحيازة الإضافي فقط، مع الأختام والبصمات والتوقيعات.' } },
      { id: 's3', kind: 'source', icon: 'openbook', x: 120, y: 390, name: { en: 'Knowledge register', ar: 'سجل المعرفة' }, sub: { en: 'Approved, in date', ar: 'معتمد وساري' },
        role: { en: 'Published standards and illustrative internal documents, with owner and review date; only eligible sources may be cited.', ar: 'المعايير المنشورة والوثائق الداخلية التوضيحية، مع المالك وتاريخ المراجعة، ولا يُستشهد إلا بالمؤهَّل منها.' } },
      { id: 'an1', kind: 'analytics', icon: 'cpu', x: 322, y: 110, name: { en: 'File checks', ar: 'فحوص الملف' }, sub: { en: 'Against the case file standard', ar: 'مقابل معيار ملف القضية' },
        role: { en: 'Deterministic checks of each requirement and of agreement between documents.', ar: 'فحوص محددة القواعد لكل متطلب ولاتساق المستندات فيما بينها.' } },
      { id: 'an2', kind: 'analytics', icon: 'lock', x: 322, y: 250, name: { en: 'Custody checks', ar: 'فحوص الحيازة' }, sub: { en: 'Continuity · seals · hashes', ar: 'الاستمرارية · الأختام · البصمات' },
        role: { en: 'Fixed rules on holders, time with a person or courier, seals, hashes and signatures.', ar: 'قواعد ثابتة للحائزين، ومدة البقاء لدى شخص أو ناقل، والأختام والبصمات والتوقيعات.' } },
      { id: 'ai1', kind: 'ai', icon: 'agent', x: 528, y: 110, name: { en: 'Proposed plan', ar: 'الخطة المقترحة' }, sub: { en: 'Illustrative · scripted', ar: 'توضيحي · مُعدّ مسبقاً' },
        role: { en: 'Six proposed steps, each with tool, scope and risk. Nothing runs without the investigator’s approval.', ar: 'ست خطوات مقترحة، لكل منها أداة ونطاق ومستوى مخاطر، ولا يُنفَّذ شيء دون اعتماد المحقق.' } },
      { id: 'ai2', kind: 'ai', icon: 'aispark', x: 528, y: 330, name: { en: 'Flags and template draft', ar: 'التنبيهات ومسودة القالب' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'File and custody flags for decision, and report sections filled from recorded decisions.', ar: 'تنبيهات الملف والحيازة للقرار، وأقسام التقرير المعبّأة من القرارات المسجّلة.' } },
      { id: 'h1', kind: 'human', icon: 'badge', x: 805, y: 110, name: { en: 'Steps approved', ar: 'اعتماد الخطوات' }, sub: { en: 'Approve · narrow · decline', ar: 'اعتماد · تضييق · رفض' },
        role: { en: 'The investigator decides each step and its scope, and can stop everything at any time.', ar: 'يقرر المحقق بشأن كل خطوة ونطاقها، ويمكنه إيقاف كل شيء في أي وقت.' } },
      { id: 'h2', kind: 'human', icon: 'scale', x: 805, y: 250, name: { en: 'Flags decided', ar: 'البت في التنبيهات' }, sub: { en: 'Task · explain · escalate', ar: 'مهمة · تفسير · إحالة' },
        role: { en: 'The investigator answers every file and custody flag, with a reason where needed.', ar: 'يجيب المحقق عن كل تنبيه في الملف والحيازة، مع ذكر السبب عند الحاجة.' } },
      { id: 'h3', kind: 'human', icon: 'badge', x: 805, y: 400, name: { en: 'Report signed off', ar: 'توقيع التقرير' }, sub: { en: 'Determination recorded', ar: 'تسجيل القرار بشأن السبب' },
        role: { en: 'The investigator records the determination, approves every section and signs off the report.', ar: 'يسجّل المحقق القرار بشأن السبب، ويعتمد كل قسم، ويوقّع التقرير.' } },
      { id: 'r1', kind: 'record', icon: 'list', x: 425, y: 485, name: { en: 'Audit log and case file', ar: 'سجل التدقيق وملف القضية' }, sub: { en: 'Disclosable', ar: 'قابل للإفصاح' },
        role: { en: 'Every proposal, approval, run, flag, note and sign-off, with actor and time.', ar: 'كل اقتراح واعتماد وتنفيذ وتنبيه وملاحظة وتوقيع، مع الفاعل والوقت.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an1', label: { en: 'Document index', ar: 'فهرس المستندات' } },
      { id: 'e2', from: 'an1', to: 'ai1', label: { en: 'Gaps found', ar: 'ثغرات مكتشفة' } },
      { id: 'e3', from: 'ai1', to: 'h1', label: { en: 'For approval', ar: 'للاعتماد' } },
      { id: 'e4', from: 's2', to: 'an2', label: { en: 'Transfers', ar: 'عمليات النقل' } },
      { id: 'e5', from: 's3', to: 'ai2', label: { en: 'Eligible sources only', ar: 'المصادر المؤهلة فقط' } },
      { id: 'e6', from: 'an2', to: 'ai2', label: { en: 'Checks flagged', ar: 'نتائج الفحوص' } },
      { id: 'e7', from: 'ai2', to: 'h2', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e8', from: 'h1', to: 'h2', label: { en: 'Results recorded', ar: 'تسجيل النتائج' } },
      { id: 'e9', from: 'h2', to: 'an1', label: { en: 'Tasks raised', ar: 'إنشاء مهام' } },
      { id: 'e10', from: 'h2', to: 'h3', label: { en: 'File ready', ar: 'جاهزية الملف' } },
      { id: 'e11', from: 'h3', to: 'r1', label: { en: 'Sign-off', ar: 'التوقيع' } },
      { id: 'e12', from: 'ai2', to: 'r1', label: { en: 'Logged', ar: 'تسجيل' } },
      { id: 'e13', from: 'ai1', to: 'r1', label: { en: 'Proposals logged', ar: 'تسجيل المقترحات' } }
    ],
    steps: [
      { title: { en: 'The file is checked', ar: 'تدقيق الملف' },
        text: { en: 'The 16 documents of CF-0147 are checked against the case file standard, an illustrative internal procedure: three are incomplete and the building maintenance records are missing.', ar: 'تُدقَّق مستندات الملف CF-0147 الستة عشر مقابل معيار ملف القضية، وهو إجراء داخلي توضيحي: ثلاثة منها ناقصة، وسجلات صيانة المبنى غير موجودة.' },
        nodes: ['s1', 'an1'], edges: ['e1'] },
      { title: { en: 'A plan is proposed', ar: 'اقتراح خطة' },
        text: { en: 'Six steps for the next phase, each with tool, scope and risk. The investigator approves, narrows or declines each; the request to the building manager is drafted, never sent.', ar: 'ست خطوات للمرحلة التالية، لكل منها أداة ونطاق ومستوى مخاطر. يعتمد المحقق كل خطوة أو يضيّق نطاقها أو يرفضها، ويُعدّ خطاب الطلب لإدارة المبنى مسودةً دون إرسال.' },
        nodes: ['an1', 'ai1', 'h1'], edges: ['e2', 'e3', 'e13'] },
      { title: { en: 'Custody is checked', ar: 'فحص سلسلة الحيازة' },
        text: { en: 'Fixed rules run over 21 transfers: continuity of holder, time with a person or courier, seals, hashes and signatures.', ar: 'تُطبَّق قواعد ثابتة على 21 عملية نقل: استمرارية الحائز، ومدة البقاء لدى شخص أو ناقل، والأختام والبصمات والتوقيعات.' },
        nodes: ['s2', 'an2'], edges: ['e4'] },
      { title: { en: 'Flags go to the investigator', ar: 'عرض التنبيهات على المحقق' },
        text: { en: 'A 29-hour courier transit, a seal recorded as SB-204817, a copy whose hash differs, an unsigned transfer, a statement time before the first alarm, and a phone video missing from the register. The investigator decides each; the records are never changed.', ar: 'نقل استغرق 29 ساعة لدى الناقل، وختم مسجَّل بالرقم SB-204817، ونسخة ببصمة مختلفة، وعملية نقل غير موقّعة، ووقت في إفادة يسبق أول إنذار، ومقطع فيديو غير مقيَّد في السجل. يقرر المحقق بشأن كل منها، ولا تُعدَّل السجلات.' },
        nodes: ['an2', 'ai2', 'h2'], edges: ['e6', 'e7', 'e8'] },
      { title: { en: 'Only eligible knowledge', ar: 'المعرفة المؤهلة فقط' },
        text: { en: 'Only approved, in-date sources are eligible. Two expired procedures, a draft and a guidance note under review are excluded until the knowledge manager decides.', ar: 'لا يؤهَّل إلا المصدر المعتمد الساري. ويُستبعد إجراءان منتهيا الصلاحية ومسودة ومذكرة إرشادية قيد المراجعة إلى أن يقرر مدير المعرفة.' },
        nodes: ['s3', 'ai2'], edges: ['e5'] },
      { title: { en: 'The investigator signs off', ar: 'المحقق يوقّع' },
        text: { en: 'Tasks go back to the file. The report is filled from recorded decisions; its determination stays blank until the investigator records one, and sign-off needs every section approved.', ar: 'تعود المهام إلى الملف. ويُعبّأ التقرير من القرارات المسجّلة، ويبقى قسم القرار فارغاً حتى يسجّله المحقق، ولا يتم التوقيع إلا بعد اعتماد كل قسم.' },
        nodes: ['h2', 'an1', 'h3'], edges: ['e9', 'e10'] },
      { title: { en: 'Everything is recorded', ar: 'تسجيل كل شيء' },
        text: { en: 'Each proposal, flag, approval, note and the sign-off are logged with actor and time, for the supervisor, disclosure and court.', ar: 'يُسجَّل كل اقتراح وتنبيه واعتماد وملاحظة، والتوقيع، مع الفاعل والوقت، للمشرف وللإفصاح وللمحكمة.' },
        nodes: ['ai2', 'h3', 'r1'], edges: ['e11', 'e12'] }
    ],
    limitations: { en: 'A training scenario on a synthetic case file. No AI model runs: the plan and its results are scripted. Actual procedures, approvals and timings follow each service’s own standard operating procedures.', ar: 'سيناريو تدريبي على ملف قضية افتراضي، ولا يعمل فيه أي نموذج للذكاء الاصطناعي: الخطة ونتائجها مُعدّة مسبقاً. وتتبع الإجراءات والاعتمادات والتوقيتات الفعلية إجراءات التشغيل القياسية لكل جهة.' }
  };

  /* ================================================================ 5. OUTCOMES (shifts and measures, no promised figures) */
  const OUTCOMES = {
    lead: { en: 'The change in practice the domain aims for, and how a service could measure it.', ar: 'التغيير المستهدف في الممارسة، وكيف يمكن للجهة قياسه.' },
    items: [
      { id: 'reviewed', icon: 'search',
        from: { en: 'Files checked by hand just before supervisor review', ar: 'تدقيق الملفات يدوياً قبيل مراجعة المشرف' },
        to: { en: 'Files checked as they grow, every flag answered by the investigator', ar: 'تدقيق الملفات أولاً بأول، مع إجابة المحقق عن كل تنبيه' },
        measure: { en: 'Share of files reaching supervisor review with no unanswered flag', ar: 'نسبة الملفات التي تصل إلى مراجعة المشرف دون تنبيه بلا إجابة' } },
      { id: 'custody', icon: 'lock',
        from: { en: 'Custody issues found at disclosure or in court', ar: 'اكتشاف مسائل الحيازة عند الإفصاح أو أمام المحكمة' },
        to: { en: 'Custody issues flagged soon after the transfer, decided and disclosed', ar: 'التنبيه إلى مسائل الحيازة بعد النقل بوقت قصير، والبت فيها والإفصاح عنها' },
        measure: { en: 'Time from transfer to custody check; share of exhibits with a complete, signed chain', ar: 'الوقت من النقل حتى فحص الحيازة، ونسبة الأحراز ذات السلسلة المكتملة والموقّعة' } },
      { id: 'knowledge', icon: 'openbook',
        from: { en: 'Guidance found in folders and inboxes, versions unclear', ar: 'إرشادات في المجلدات والبريد بإصدارات غير واضحة' },
        to: { en: 'One register of approved, in-date sources with owners and versions', ar: 'سجل واحد لمصادر معتمدة سارية لها مالكون وإصدارات' },
        measure: { en: 'Share of register sources in date; reviews overdue', ar: 'نسبة المصادر السارية في السجل، والمراجعات المتأخرة' } },
      { id: 'reporting', icon: 'doc',
        from: { en: 'Reports written from scratch at the end', ar: 'كتابة التقارير من البداية في نهاية التحقيق' },
        to: { en: 'Sections filled from recorded decisions, each sentence traceable, approved section by section', ar: 'أقسام تُعبّأ من القرارات المسجّلة، وكل عبارة قابلة للتتبّع، وتُعتمد قسماً قسماً' },
        measure: { en: 'Time from determination to signed report; share of sentences linked to a record', ar: 'الوقت من تسجيل القرار حتى توقيع التقرير، ونسبة العبارات المرتبطة بسجل' } }
    ],
    note: { en: 'Measures, baselines and targets are agreed with the participating services. None are claimed here.', ar: 'يُتفق على المؤشرات وخطوط الأساس والمستهدفات مع الجهات المشاركة، ولا يُدّعى أي منها هنا.' },
    preconditions: [
      { en: 'A case file standard and controlled procedures with named owners', ar: 'معيار لملف القضية وإجراءات مضبوطة لها مالكون محددون' },
      { en: 'Structured exhibit, custody and decision records, not free text alone', ar: 'سجلات منظمة للأحراز والحيازة والقرارات، لا نصوص حرة فقط' },
      { en: 'Approved governance for assistive tools, with training on automation bias', ar: 'حوكمة معتمدة للأدوات المساعدة، مع التدريب على التحيز للأتمتة' }
    ]
  };

  /* ================================================================ 6. RESPONSIBLE AI AND OVERSIGHT (domain-specific) */
  const OVERSIGHT = {
    lead: { en: 'The risks of placing an assistant inside an investigation, and the control each use case builds in.', ar: 'مخاطر إدخال مساعد في عمل التحقيق، والضابط المدمج في كل حالة استخدام.' },
    items: [
      { id: 'approval', icon: 'badge', uses: ['assistant', 'reporting'],
        risk: { en: 'An assistant acts without the investigator’s approval', ar: 'تصرّف المساعد دون اعتماد المحقق' },
        safeguard: { en: 'Every proposed step needs the investigator’s approval. A stop control halts everything, and stopping withdraws approvals not yet used.', ar: 'تحتاج كل خطوة مقترحة إلى اعتماد المحقق. ويوقف زر الإيقاف كل شيء، ويسحب الإيقاف الاعتمادات التي لم تُستخدم بعد.' } },
      { id: 'scope', icon: 'shield', uses: ['assistant', 'review'],
        risk: { en: 'Access beyond what the task needs', ar: 'الوصول إلى بيانات تتجاوز حاجة المهمة' },
        safeguard: { en: 'Each step declares its data scope, a narrower scope is always offered, and the investigator chooses. Personal data stays within the case.', ar: 'تُعلن كل خطوة نطاق بياناتها، ويُعرض دائماً نطاق أضيق، والمحقق هو من يختار. وتبقى البيانات الشخصية داخل نطاق القضية.' } },
      { id: 'contact', icon: 'users', uses: ['assistant'],
        risk: { en: 'Autonomous contact with third parties', ar: 'التواصل الذاتي مع أطراف خارجية' },
        safeguard: { en: 'No step contacts anyone outside the service. Requests to third parties are drafted for the investigator to check, sign and send.', ar: 'لا تتواصل أي خطوة مع جهة خارج الجهة المختصة، وتُعدّ الطلبات الموجهة إلى أطراف خارجية مسودةً يراجعها المحقق ويوقّعها ويرسلها.' } },
      { id: 'audit', icon: 'list', uses: ['assistant', 'review', 'custody', 'knowledge', 'reporting'],
        risk: { en: 'Records changed, or assistant involvement hidden', ar: 'تعديل السجلات، أو إخفاء دور المساعد' },
        safeguard: { en: 'Every proposal, approval, run, note and sign-off is logged with actor and time and can be disclosed. Original records, the custody log included, are never edited: notes are appended.', ar: 'يُسجَّل كل اقتراح واعتماد وتنفيذ وملاحظة وتوقيع مع الفاعل والوقت، ويمكن الإفصاح عنه. ولا تُعدَّل السجلات الأصلية، ومنها سجل الحيازة، بل تُضاف الملاحظات إليها.' } },
      { id: 'sources', icon: 'openbook', uses: ['knowledge', 'assistant'],
        risk: { en: 'Reliance on outdated or unapproved guidance', ar: 'الاعتماد على إرشادات منتهية الصلاحية أو غير معتمدة' },
        safeguard: { en: 'Only approved, in-date sources are eligible, and any future answer must cite one and show its version. Expired and draft sources are excluded.', ar: 'لا يؤهَّل إلا المصدر المعتمد الساري، وأي إجابة مستقبلية يجب أن تستشهد بأحدها وتبيّن إصداره. وتُستبعد المصادر منتهية الصلاحية والمسودات.' } },
      { id: 'provenance', icon: 'doc', uses: ['reporting'],
        risk: { en: 'Filled text taken as the investigator’s own finding', ar: 'اعتبار النص المعبّأ استنتاجاً للمحقق' },
        safeguard: { en: 'Report sentences come from a fixed template, each linked to its source record. The determination stays blank until the investigator records it, and nothing is signed until every section is approved.', ar: 'عبارات التقرير مأخوذة من قالب ثابت، وكل منها مرتبطة بسجلها المصدر. ويبقى قسم القرار فارغاً حتى يسجّله المحقق، ولا يُوقَّع شيء قبل اعتماد كل قسم.' } },
      { id: 'bias', icon: 'search', uses: ['review', 'custody', 'reporting'],
        risk: { en: 'Over-reliance and automation bias', ar: 'الإفراط في الاعتماد والتحيز للأتمتة' },
        safeguard: { en: 'Flags are questions, not answers: explanations need a written reason, dismissals are logged, and a clean set of checks is never presented as a complete review.', ar: 'التنبيهات أسئلة وليست أجوبة: التفسير يتطلب سبباً مكتوباً، والاستبعاد يُسجَّل، ولا تُقدَّم الفحوص الخالية من التنبيهات على أنها مراجعة مكتملة.' } }
    ]
  };

  /* ================================================================ STRINGS FOR THE DEMONSTRATIONS */
  const UI = {
    caseLabel: { en: 'Training case file', ar: 'ملف قضية تدريبي' },
    actAssistant: { en: 'Assistant (scripted)', ar: 'المساعد (مُعدّ مسبقاً)' },
    actInvestigator: { en: 'Investigator I-01', ar: 'المحقق I-01' },
    actKM: { en: 'Knowledge manager KM-1', ar: 'مدير المعرفة KM-1' },
    hoursMin: { en: '{h} h {m} min', ar: '{h} س {m} د' },
    hoursN: { en: '{h} h', ar: '{h} س' },
    listSep: { en: ', ', ar: '، ' },

    // 01 investigation assistant: the proposed plan
    plTitle: { en: 'Proposed task plan', ar: 'خطة المهام المقترحة' },
    plRun: { en: 'Run approved steps', ar: 'تنفيذ الخطوات المعتمدة' },
    plRunWait: { en: 'Decide every step to run the plan', ar: 'قرّر بشأن كل خطوة لتنفيذ الخطة' },
    plStop: { en: 'Stop all', ar: 'إيقاف الكل' },
    plReset: { en: 'Reset the plan', ar: 'إعادة ضبط الخطة' },
    plDecided: { en: '{n} of {t} steps decided', ar: 'تقرّر بشأن {n} من {t} خطوات' },
    plTool: { en: 'Tool', ar: 'الأداة' },
    plScope: { en: 'Data scope', ar: 'نطاق البيانات' },
    plScopePick: { en: 'Choose a scope: high-risk steps have no default.', ar: 'اختر النطاق: الخطوات عالية المخاطر ليس لها نطاق افتراضي.' },
    plProposedScope: { en: 'proposed', ar: 'مقترح' },
    plApprove: { en: 'Approve', ar: 'اعتماد' },
    plDecline: { en: 'Decline', ar: 'رفض' },
    plApproved: { en: 'Approved by the investigator. Scope: {s}', ar: 'اعتمدها المحقق. النطاق: {s}' },
    plDeclined: { en: 'Declined by the investigator. The step will be skipped.', ar: 'رفضها المحقق، وستُتجاوز الخطوة.' },
    plHighWhy: { en: 'Why approval is required', ar: 'لماذا يلزم الاعتماد' },
    plHighText: { en: 'This step contacts a party outside the service and discloses case information. It cannot run without the investigator’s approval, its scope has no default, and the letter is drafted, never sent.', ar: 'تتواصل هذه الخطوة مع جهة خارج الجهة المختصة وتكشف معلومات عن القضية. لذا لا تُنفَّذ دون اعتماد المحقق، وليس لنطاقها قيمة افتراضية، ويُعدّ الخطاب مسودةً دون إرسال.' },
    stProposed: { en: 'Proposed', ar: 'مقترحة' },
    stApproved: { en: 'Approved', ar: 'معتمدة' },
    stDeclined: { en: 'Declined', ar: 'مرفوضة' },
    stRunning: { en: 'Running', ar: 'قيد التنفيذ' },
    stDone: { en: 'Ran', ar: 'نُفّذت' },
    stSkipped: { en: 'Skipped', ar: 'تُجووزت' },
    stHalted: { en: 'Halted', ar: 'أُوقفت' },
    plResult: { en: 'Scripted result', ar: 'نتيجة مُعدّة مسبقاً' },
    plRecord: { en: 'Record in the case file', ar: 'تسجيل في ملف القضية' },
    plAside: { en: 'Set aside', ar: 'استبعاد' },
    plRecorded: { en: 'Recorded in the case file by the investigator', ar: 'سجّلها المحقق في ملف القضية' },
    plSetAside: { en: 'Set aside by the investigator', ar: 'استبعدها المحقق' },
    plStopped: { en: 'Stopped by the investigator. Approvals for steps that had not run are withdrawn; they would need fresh approval.', ar: 'أوقف المحقق الخطة، وسُحبت اعتمادات الخطوات التي لم تُنفَّذ، وتحتاج إلى اعتماد جديد.' },
    plWithdrawn: { en: 'Approval withdrawn by the stop', ar: 'سُحب الاعتماد بسبب الإيقاف' },
    plScopeBox: { en: 'Data the approved steps use', ar: 'البيانات التي تستخدمها الخطوات المعتمدة' },
    plScopeNone: { en: 'No step is approved yet: no data is in use.', ar: 'لم تُعتمد أي خطوة بعد، فلا تُستخدم أي بيانات.' },
    plLeast: { en: 'A narrower scope is offered for every step. Choose the least the task needs.', ar: 'يُعرض نطاق أضيق لكل خطوة، فاختر أقل ما تحتاجه المهمة.' },
    plLog: { en: 'Audit log', ar: 'سجل التدقيق' },
    plLogClock: { en: 'session clock', ar: 'ساعة الجلسة' },
    lgPlan: { en: 'Plan of {n} steps proposed for the next phase', ar: 'اقتراح خطة من {n} خطوات للمرحلة التالية' },
    lgProposed: { en: '{id} proposed: {t}', ar: 'اقتراح {id}: {t}' },
    lgScope: { en: '{id}: scope set to {s}', ar: '{id}: تحديد النطاق إلى {s}' },
    lgApprove: { en: '{id} approved, scope {s}', ar: 'اعتماد {id}، النطاق {s}' },
    lgDecline: { en: '{id} declined', ar: 'رفض {id}' },
    lgUndo: { en: '{id}: decision withdrawn', ar: '{id}: سحب القرار' },
    lgRunStart: { en: 'Run started: {n} approved steps', ar: 'بدء التنفيذ: {n} خطوات معتمدة' },
    lgRan: { en: '{id} ran; scripted result shown for review', ar: 'تنفيذ {id}، وعرض النتيجة المُعدّة مسبقاً للمراجعة' },
    lgSkip: { en: '{id} skipped (declined)', ar: 'تجاوز {id} (مرفوضة)' },
    lgRunEnd: { en: 'Run complete', ar: 'اكتمال التنفيذ' },
    lgStop: { en: 'Stop pressed; {n} approvals withdrawn', ar: 'الضغط على الإيقاف، وسحب {n} اعتمادات' },
    lgRecord: { en: '{id} result recorded in the case file', ar: 'تسجيل نتيجة {id} في ملف القضية' },
    lgAside: { en: '{id} result set aside', ar: 'استبعاد نتيجة {id}' },
    lgClose: { en: 'Plan closed', ar: 'إغلاق الخطة' },
    plGate: { en: 'Close the plan', ar: 'إغلاق الخطة' },
    plGateWait: { en: 'Run or stop the plan, then record or set aside every result', ar: 'نفّذ الخطة أو أوقفها، ثم سجّل كل نتيجة أو استبعدها' },
    plGateDone: { en: 'Plan closed by the investigator: {ran} steps ran, {rec} results recorded, {dec} declined. The audit log can be disclosed.', ar: 'أغلق المحقق الخطة: نُفّذت {ran} خطوات، وسُجّلت {rec} نتائج، ورُفضت {dec}. ويمكن الإفصاح عن سجل التدقيق.' },

    // 02 case file review
    rvTitle: { en: 'File review against {sop}', ar: 'مراجعة الملف مقابل {sop}' },
    rvMeter: { en: 'Requirements met', ar: 'المتطلبات المستوفاة' },
    rvItem: { en: 'Requirement', ar: 'المتطلب' },
    rvDocs: { en: 'Documents', ar: 'المستندات' },
    rvStatus: { en: 'Status', ar: 'الحالة' },
    rvPresent: { en: 'Present', ar: 'موجود' },
    rvIncomplete: { en: 'Incomplete', ar: 'ناقص' },
    rvMissing: { en: 'Missing', ar: 'غير موجود' },
    rvNoDoc: { en: 'No document in the file', ar: 'لا يوجد مستند في الملف' },
    rvTask: { en: 'Raise a task', ar: 'إنشاء مهمة' },
    rvOutstanding: { en: 'Note as outstanding', ar: 'تسجيله معلّقاً' },
    rvTasked: { en: 'Task raised by the investigator', ar: 'أنشأ المحقق مهمة' },
    rvNoted: { en: 'Noted as outstanding for the supervisor', ar: 'سُجّل معلّقاً لعلم المشرف' },
    rvFlags: { en: 'Inconsistencies between documents', ar: 'التناقضات بين المستندات' },
    rvCompares: { en: 'Compares', ar: 'يقارن' },
    rvAccept: { en: 'Accept and task', ar: 'قبول وإنشاء مهمة' },
    rvExplain: { en: 'Explained', ar: 'له تفسير' },
    rvDismiss: { en: 'Dismiss', ar: 'استبعاد' },
    rvReason: { en: 'Reason', ar: 'السبب' },
    rvReasonHint: { en: 'Why it is explained, and the record that shows it', ar: 'لماذا له تفسير، والسجل الذي يبيّن ذلك' },
    rvRecordReason: { en: 'Record explanation', ar: 'تسجيل التفسير' },
    rvReasonNeed: { en: 'Write a reason of at least 10 characters', ar: 'اكتب سبباً لا يقل عن 10 أحرف' },
    rvAccepted: { en: 'Accepted by the investigator; task raised', ar: 'قبِله المحقق وأنشأ مهمة' },
    rvExplained: { en: 'Explained by the investigator: {why}', ar: 'فسّره المحقق: {why}' },
    rvDismissed: { en: 'Dismissed by the investigator. The dismissal is logged.', ar: 'استبعده المحقق، وسُجّل الاستبعاد.' },
    rvTasks: { en: 'Tasks raised', ar: 'المهام المُنشأة' },
    rvNoTasks: { en: 'No tasks raised yet.', ar: 'لم تُنشأ أي مهام بعد.' },
    rvCheckNote: { en: 'The checks test presence and agreement. They cannot judge whether a document is right; a clean result is not a complete review.', ar: 'تتحقق الفحوص من الوجود والاتساق فقط، ولا تحكم على صحة المستند، والنتيجة الخالية من التنبيهات ليست مراجعة مكتملة.' },
    rvGate: { en: 'Confirm ready for supervisor review', ar: 'تأكيد الجاهزية لمراجعة المشرف' },
    rvGateWait: { en: 'Respond to every gap and every inconsistency first', ar: 'يجب الرد على كل ثغرة وكل تناقض أولاً' },
    rvGateDone: { en: 'Confirmed by the investigator for supervisor review: {t} tasks raised, {o} gaps noted as outstanding, {x} explained, {d} dismissed.', ar: 'أكّد المحقق جاهزية الملف لمراجعة المشرف: {t} مهام مُنشأة، و{o} ثغرات مسجّلة معلّقة، و{x} لها تفسير، و{d} مستبعدة.' },

    // 03 chain of custody
    cuTitle: { en: 'Chain of custody by exhibit', ar: 'سلسلة الحيازة لكل حرز' },
    cuThreshold: { en: 'Gap threshold', ar: 'حد المدة' },
    cuSop: { en: '{sop} sets {h} h; other values are for training only.', ar: 'يحدد {sop} مدة {h} ساعة، والقيم الأخرى للتدريب فقط.' },
    cuChecks: { en: 'Checks run', ar: 'الفحوص المُجراة' },
    cuPass: { en: 'No issue', ar: 'لا ملاحظات' },
    cuFlagN: { en: '{n} flagged', ar: '{n} تنبيه' },
    cuFlags: { en: 'Flags for the investigator', ar: 'تنبيهات للمحقق' },
    cuNoFlags: { en: 'No flags at this threshold.', ar: 'لا توجد تنبيهات عند هذا الحد.' },
    cuResolve: { en: 'Resolved, with a note', ar: 'معالجة مع ملاحظة' },
    cuEscalate: { en: 'Escalate to the evidence officer', ar: 'إحالة إلى مسؤول الأدلة' },
    cuLimit: { en: 'Record as a limitation', ar: 'تسجيله قيداً' },
    cuNoteHint: { en: 'What resolves it, and the record that shows it', ar: 'ما الذي يعالجه، والسجل الذي يبيّن ذلك' },
    cuAppend: { en: 'Append note', ar: 'إضافة الملاحظة' },
    cuNoteNeed: { en: 'Write a note of at least 10 characters', ar: 'اكتب ملاحظة لا تقل عن 10 أحرف' },
    cuResolved: { en: 'Resolved by the investigator; note appended', ar: 'عالجه المحقق وأُضيفت ملاحظة' },
    cuEscalated: { en: 'Escalated to Evidence officer EO-1 by the investigator', ar: 'أحاله المحقق إلى مسؤول الأدلة EO-1' },
    cuLimited: { en: 'Recorded as a limitation for disclosure by the investigator', ar: 'سجّله المحقق قيداً للإفصاح' },
    noteEscalate: { en: 'Escalated to Evidence officer EO-1 for review.', ar: 'أُحيل إلى مسؤول الأدلة EO-1 للمراجعة.' },
    noteLimit: { en: 'Recorded as a limitation, to be disclosed with the evidence.', ar: 'سُجّل قيداً يُفصح عنه مع الأدلة.' },
    cuNotes: { en: 'Appended notes', ar: 'الملاحظات المضافة' },
    cuNoNotes: { en: 'No notes appended yet.', ar: 'لم تُضف أي ملاحظات بعد.' },
    cuIntegrity: { en: '{n} original entries, unchanged · {m} notes appended', ar: '{n} قيداً أصلياً دون تغيير · {m} ملاحظات مضافة' },
    cuNeverFix: { en: 'The checks never change the custody log. Entries stay as recorded; every note is appended with its author and time.', ar: 'لا تغيّر الفحوص سجل الحيازة أبداً، فتبقى القيود كما سُجّلت، وتُضاف كل ملاحظة مع كاتبها ووقتها.' },
    cuLog: { en: 'Custody log: {ex}', ar: 'سجل الحيازة: {ex}' },
    cuWhen: { en: 'Time', ar: 'الوقت' },
    cuFromTo: { en: 'From, to', ar: 'من، إلى' },
    cuSealHash: { en: 'Seal or hash', ar: 'الختم أو البصمة' },
    cuSigned: { en: 'Signature', ar: 'التوقيع' },
    cuSignedYes: { en: 'Signed', ar: 'موقّع' },
    cuSignedNo: { en: 'Not recorded', ar: 'غير مسجَّل' },
    cuCopy: { en: 'working copy {c}', ar: 'نسخة العمل {c}' },
    cuSelect: { en: 'Select an exhibit on the timeline to see its log.', ar: 'اختر حرزاً على الخط الزمني لعرض سجله.' },
    cuTimeline: { en: 'Custody timeline, 14 to 18 November', ar: 'الخط الزمني للحيازة، من 14 إلى 18 نوفمبر' },
    flagGap: { en: '{ex} held by {who} for {dur}, over the {h} h threshold ({a} to {b}).', ar: 'بقي {ex} لدى {who} مدة {dur}، متجاوزاً الحد البالغ {h} س ({a} إلى {b}).' },
    flagSeal: { en: '{ex}: seal recorded as {got} at {id}; applied at collection as {want}.', ar: '{ex}: سُجّل الختم بالرقم {got} في {id}، بينما وُضع عند الجمع بالرقم {want}.' },
    flagHash: { en: '{ex}, working copy {copy}: hash {got} differs from the acquisition hash {want}.', ar: '{ex}، نسخة العمل {copy}: البصمة {got} تختلف عن بصمة الاستخراج {want}.' },
    flagSign: { en: '{id}: the transfer of {ex} from {from} to {to} has no recorded signature.', ar: '{id}: نقل {ex} من {from} إلى {to} بلا توقيع مسجَّل.' },
    flagCont: { en: '{id}: {ex} is recorded as leaving {from}, but the previous record left it with {prev}.', ar: '{id}: سُجّل خروج {ex} من {from}، بينما انتهى السجل السابق به لدى {prev}.' },
    whyGap: { en: 'It may be a missing intermediate record or a delay in transit. The check does not choose.', ar: 'قد يكون السبب سجلاً وسيطاً مفقوداً أو تأخيراً أثناء النقل، ولا يرجّح الفحص أياً منهما.' },
    whySeal: { en: 'It may be a transcription error or a resealing that was not recorded. The check does not choose.', ar: 'قد يكون خطأً في النسخ أو إعادة ختم لم تُسجَّل، ولا يرجّح الفحص أياً منهما.' },
    whyHash: { en: 'The master keeps its hash; the copy may be incomplete or made from another file. The check does not choose.', ar: 'يحتفظ الأصل ببصمته، وقد تكون النسخة غير مكتملة أو مأخوذة من ملف آخر، ولا يرجّح الفحص أياً منهما.' },
    whySign: { en: 'The transfer may have been signed on paper only. The check does not choose.', ar: 'ربما وُقّع النقل ورقياً فقط، ولا يرجّح الفحص ذلك أو غيره.' },
    whyCont: { en: 'A transfer may be missing from the log. The check does not choose.', ar: 'قد تكون عملية نقل ناقصة من السجل، ولا يرجّح الفحص ذلك أو غيره.' },
    lgPerson: { en: 'With a person', ar: 'لدى شخص' },
    lgCourier: { en: 'With a courier', ar: 'لدى ناقل' },
    lgStore: { en: 'Evidence store', ar: 'مخزن الأدلة' },
    lgLab: { en: 'Laboratory', ar: 'مختبر' },
    lgFlag: { en: 'Flagged transfer', ar: 'نقل عليه تنبيه' },
    cuGate: { en: 'Confirm custody review', ar: 'تأكيد مراجعة الحيازة' },
    cuGateWait: { en: 'Decide every flag first', ar: 'يجب البت في كل تنبيه أولاً' },
    cuGateDone: { en: 'Custody review recorded by the investigator: {r} resolved, {e} escalated, {l} recorded as limitations for disclosure. The log itself is unchanged.', ar: 'سجّل المحقق مراجعة الحيازة: {r} معالجة، و{e} محالة، و{l} مسجّلة قيوداً للإفصاح. ويبقى السجل نفسه دون تغيير.' },

    // 04 knowledge sources
    knTitle: { en: 'Knowledge source register', ar: 'سجل المصادر المعرفية' },
    knAll: { en: 'All', ar: 'الكل' },
    knEligible: { en: 'Eligible', ar: 'مؤهل' },
    knNot: { en: 'Not eligible', ar: 'غير مؤهل' },
    knSource: { en: 'Source', ar: 'المصدر' },
    knVersion: { en: 'Version', ar: 'الإصدار' },
    knOwner: { en: 'Owner', ar: 'المالك' },
    knReview: { en: 'Review by', ar: 'المراجعة قبل' },
    knStatus: { en: 'Status', ar: 'الحالة' },
    knDue: { en: 'Review due within {d} days', ar: 'موعد المراجعة خلال {d} يوماً' },
    knApprove: { en: 'Approve', ar: 'اعتماد' },
    knSuspend: { en: 'Suspend', ar: 'تعليق' },
    knSendReview: { en: 'Send for review', ar: 'إحالة للمراجعة' },
    knApproveBlocked: { en: 'Review date passed: send it for review before it can be approved.', ar: 'انقضى تاريخ المراجعة: يجب إحالته للمراجعة قبل اعتماده.' },
    knDecApproved: { en: 'Approved by the knowledge manager', ar: 'اعتمده مدير المعرفة' },
    knDecSuspended: { en: 'Suspended by the knowledge manager', ar: 'علّقه مدير المعرفة' },
    knDecReview: { en: 'Sent for review by the knowledge manager', ar: 'أحاله مدير المعرفة للمراجعة' },
    knWhyExpired: { en: 'review date passed', ar: 'انقضى تاريخ المراجعة' },
    knWhyDraft: { en: 'draft, not approved', ar: 'مسودة غير معتمدة' },
    knWhyReview: { en: 'under review', ar: 'قيد المراجعة' },
    knWhySuspended: { en: 'suspended', ar: 'معلّق' },
    knEligibleBox: { en: 'Eligible for citation', ar: 'المؤهَّل للاستشهاد' },
    knEligibleN: { en: '{n} of {t} sources', ar: '{n} من {t} مصدراً' },
    knRuleTitle: { en: 'The citation rule', ar: 'قاعدة الاستشهاد' },
    knRule: { en: 'Any future answer must cite an eligible source and show its version. A source that is not eligible may not be cited.', ar: 'يجب أن تستشهد أي إجابة مستقبلية بمصدر مؤهل وأن تبيّن إصداره، ولا يجوز الاستشهاد بمصدر غير مؤهل.' },
    knNoAnswers: { en: 'No answers are produced or retrieved in this training environment. The register is the control a future assistant would be bound to.', ar: 'لا تُنتَج أي إجابات ولا يُسترجع شيء في هذه البيئة التدريبية، والسجل هو الضابط الذي سيلتزم به أي مساعد مستقبلي.' },
    knCiteFmt: { en: 'Citation format', ar: 'صيغة الاستشهاد' },
    knEdition: { en: 'Published standards are cited by name and title only; the edition held is for the programme team to confirm. Internal documents are illustrative, with invented ILL- codes, pending validation.', ar: 'يُستشهد بالمعايير المنشورة بأسمائها وعناوينها فقط، ويؤكد فريق البرنامج الطبعة المعتمدة. أما الوثائق الداخلية فتوضيحية برموز ILL- مُفترضة، بانتظار التحقق منها.' },
    knEditionTbc: { en: 'Edition to be confirmed', ar: 'الطبعة قيد التأكيد' },
    illLabel: { en: 'Illustrative reference · pending validation', ar: 'مرجع توضيحي · بانتظار التحقق' },
    knKM: { en: 'In this register the decision-maker is the knowledge manager.', ar: 'صاحب القرار في هذا السجل هو مدير المعرفة.' },
    knStatDue: { en: 'Review due soon', ar: 'مراجعة قريبة' },
    knGate: { en: 'Record register decisions', ar: 'تسجيل قرارات السجل' },
    knGateWait: { en: 'Decide every source that is not eligible first', ar: 'يجب البت في كل مصدر غير مؤهل أولاً' },
    knGateDone: { en: 'Register decisions recorded by the knowledge manager: {e} sources eligible for citation, {n} not eligible.', ar: 'سجّل مدير المعرفة قرارات السجل: {e} مصدراً مؤهلاً للاستشهاد، و{n} غير مؤهلة.' },

    // 05 report drafting with human approval
    rpTitle: { en: 'Report draft from template {tpl}', ar: 'مسودة تقرير من القالب {tpl}' },
    rpTemplateNote: { en: 'Template-filled from recorded decisions and records. No text is generated: every sentence is fixed, and every value comes from the record on its chip.', ar: 'معبّأ بالقالب من القرارات والسجلات المسجّلة، ولا يُنشأ أي نص: كل عبارة ثابتة، وكل قيمة مأخوذة من السجل المبيّن على رمزها.' },
    rpSlots: { en: 'Template slots', ar: 'حقول القالب' },
    rpSlotsOn: { en: 'Show', ar: 'إظهار' },
    rpSlotsOff: { en: 'Hide', ar: 'إخفاء' },
    rpProgress: { en: '{n} of {t} sections approved', ar: 'اعتُمد {n} من {t} أقسام' },
    rpApprove: { en: 'Approve section', ar: 'اعتماد القسم' },
    rpRework: { en: 'Return for rework', ar: 'إعادة للتعديل' },
    rpReopen: { en: 'Rework done, review again', ar: 'اكتمل التعديل، مراجعة مجددة' },
    rpStPending: { en: 'For review', ar: 'للمراجعة' },
    rpStApproved: { en: 'Approved', ar: 'معتمد' },
    rpStRework: { en: 'Rework', ar: 'للتعديل' },
    rpApproved: { en: 'Approved by the investigator', ar: 'اعتمده المحقق' },
    rpReturned: { en: 'Returned for rework by the investigator: the investigator rewrites it.', ar: 'أعاده المحقق للتعديل، ويتولى إعادة كتابته بنفسه.' },
    rpDetBlank: { en: 'Blank until the investigator records a determination. The template does not suggest one.', ar: 'يبقى فارغاً حتى يسجّل المحقق قراره، ولا يقترح القالب أي قرار.' },
    rpDetWait: { en: 'Record the determination first', ar: 'سجّل القرار أولاً' },
    rpDet: { en: 'Investigator’s determination', ar: 'قرار المحقق بشأن السبب' },
    rpDetSel: { en: 'Final hypothesis', ar: 'الفرضية النهائية' },
    rpChoose: { en: 'Select…', ar: 'اختر…' },
    rpUndet: { en: 'None sufficiently supported: cause undetermined', ar: 'لا توجد فرضية مدعومة بما يكفي: السبب غير محدد' },
    rpRationale: { en: 'Rationale', ar: 'المبررات' },
    rpRationaleHint: { en: 'Why this determination, on the evidence', ar: 'لماذا هذا القرار، استناداً إلى الأدلة' },
    rpRecordDet: { en: 'Record determination', ar: 'تسجيل القرار' },
    rpRecordNeed: { en: 'Select an option and write the rationale', ar: 'اختر خياراً واكتب المبررات' },
    rpDetRecorded: { en: 'Recorded by the investigator as D-07. Training session only.', ar: 'سجّله المحقق برقم D-07، للجلسة التدريبية فقط.' },
    rpDetLine1: { en: 'The investigator’s determination: {h}.', ar: 'قرار المحقق: {h}.' },
    rpDetLine2: { en: 'Classification: {c}.', ar: 'التصنيف: {c}.' },
    rpDetLine3: { en: 'Rationale recorded by the investigator: {why}', ar: 'المبررات التي سجّلها المحقق: {why}' },
    rpNoHyp: { en: 'no hypothesis sufficiently supported', ar: 'لا توجد فرضية مدعومة بما يكفي' },
    rpNoSuggest: { en: 'The template does not select, rank or suggest a hypothesis.', ar: 'لا يختار القالب أي فرضية ولا يرتّبها ولا يقترحها.' },
    rpSource: { en: 'Source record', ar: 'السجل المصدر' },
    rpPick: { en: 'Select a chip under a sentence to see the record it rests on.', ar: 'اختر رمزاً تحت أي عبارة لعرض السجل الذي تستند إليه.' },
    recDoc: { en: 'Document', ar: 'مستند' },
    recEx: { en: 'Exhibit', ar: 'حرز' },
    recDec: { en: 'Recorded decision', ar: 'قرار مسجّل' },
    recKs: { en: 'Knowledge source', ar: 'مصدر معرفي' },
    recSession: { en: 'Recorded in this session', ar: 'مسجّل في هذه الجلسة' },
    recBy: { en: 'By', ar: 'بواسطة' },
    recWhen: { en: 'Date', ar: 'التاريخ' },
    recWhy: { en: 'Rationale', ar: 'المبررات' },
    rpWatermark: { en: 'Draft', ar: 'مسودة' },
    rpSign: { en: 'Sign off the report', ar: 'توقيع التقرير' },
    rpSignWait: { en: 'Approve every section first', ar: 'يجب اعتماد كل الأقسام أولاً' },
    rpSignDone: { en: 'Report signed off by Investigator I-01. Training session only: nothing is kept.', ar: 'وقّع المحقق I-01 التقرير، للجلسة التدريبية فقط ولا يُحفظ شيء.' }
  };

  return {
    schema: 'fain.domain/1', id: 'ai-agentic', version: 'FAIN_AI_AGENTIC_D1', status: 'draft', reviewed: '2026-12-06',
    case: 'fc-0147-file', references: ['nfpa-921', 'nfpa-1033', 'iso-27037', 'iso-17025'],
    challenges: CHALLENGES, evidence: EVIDENCE, useCases: USE_CASES, scenario: SCENARIO,
    outcomes: OUTCOMES, oversight: OVERSIGHT, ui: UI
  };
});
