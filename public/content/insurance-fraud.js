'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN 05, INSURANCE & FINANCIAL FRAUD INVESTIGATION
   Phase 2 content. Internal status: awaiting subject matter expert validation (not shown to visitors).

   Contents (the six sections of every domain page):
     challenges   four operational challenges
     evidence     the data and evidence sources, how each is handled, and which use cases use it
     useCases     one use case per focus area, in the five-part structure, each with a live
                  demonstration (demos/insurance-fraud.js) on the synthetic case
     scenario     the decision-support scenario, a workflow for the shared engine (flow.js)
     outcomes     shifts in practice and the measures a service can track (no promised figures)
     oversight    domain-specific risks and safeguards, on top of the six principles

   The case is entirely synthetic: a property and business interruption claim after a
   fire at a textile trading unit in Sector G of the synthetic district (cases/cl-7730.js). Every
   party is pseudonymous and every amount invented. The picture is deliberately open: each
   indicator has a plausible innocent explanation in the records.

   Three decisions stay apart throughout: the claim decision belongs to the insurer, any criminal
   referral and investigation to the authorities, and the origin and cause determination to the
   fire investigator (NFPA 921, domain 02). An indicator prompts a question; it does not establish
   fraud, intent or deliberate ignition.
   ===================================================================== */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  else { root.FAIN_DOMAIN_CONTENT = root.FAIN_DOMAIN_CONTENT || {}; root.FAIN_DOMAIN_CONTENT[C.id] = C; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================================================================ 1. OPERATIONAL CHALLENGES */
  const CHALLENGES = {
    lead: { en: 'Fraud work after a fire has to be fair to genuine customers and rigorous with the few claims that need a closer look.', ar: 'التحقيق في الاحتيال بعد الحريق يجب أن يكون منصفاً للعملاء الصادقين، ودقيقاً مع المطالبات القليلة التي تستدعي التدقيق.' },
    items: [
      { id: 'volume', icon: 'clock',
        title: { en: 'Claim volumes and speed expectations', ar: 'حجم المطالبات وتوقعات سرعة المعالجة' },
        text: { en: 'Most fire claims are genuine and must be settled quickly. Handlers have little time per claim, so the few that need a closer look can be missed, and genuine customers can be delayed by unexplained checks.', ar: 'معظم مطالبات الحريق صادقة ويجب تسويتها بسرعة. ولدى مسؤولي المطالبات وقت محدود لكل مطالبة، فقد تفوتهم القلة التي تستدعي التدقيق، وقد يتأخر العملاء الصادقون بسبب فحوص غير مبررة.' },
        stake: { en: 'Missed fraud costs every policyholder; unfair delay harms genuine customers.', ar: 'الاحتيال الذي يمر دون كشف يتحمله جميع حاملي الوثائق، والتأخير غير المنصف يضر العملاء الصادقين.' } },
      { id: 'spread', icon: 'ledger',
        title: { en: 'Financial information spread across parties', ar: 'المعلومات المالية موزعة بين أطراف عدة' },
        text: { en: 'Accounts sit with the accountant, borrowing with the bank, rent with the landlord, cover with the broker and the insurer. Each is obtained at a different time, under a different power, and read in isolation.', ar: 'الحسابات لدى المحاسب، والقروض لدى البنك، والإيجار لدى المالك، والتغطية لدى الوسيط وشركة التأمين. ويُحصل على كل منها في وقت مختلف وبصلاحية مختلفة، ويُقرأ بمعزل عن غيره.' },
        stake: { en: 'A partial picture can suggest a motive that the full picture explains.', ar: 'الصورة الجزئية قد توحي بدافع تفسّره الصورة الكاملة.' } },
      { id: 'innocent', icon: 'scale',
        title: { en: 'Indicators that have innocent explanations', ar: 'مؤشرات لها تفسيرات مشروعة' },
        text: { en: 'A higher sum insured, a new broker, a seasonal dip or rent arrears are common in honest businesses. Indicators prompt questions; read as conclusions, they lead to unfair outcomes and weak cases.', ar: 'رفع مبلغ التأمين أو تغيير الوسيط أو التراجع الموسمي أو متأخرات الإيجار أمور شائعة في الأعمال النزيهة. فالمؤشرات تطرح أسئلة، وقراءتها كاستنتاجات تقود إلى نتائج غير منصفة وقضايا ضعيفة.' },
        stake: { en: 'Treating an indicator as proof risks injustice and undermines the case.', ar: 'معاملة المؤشر كدليل تنطوي على خطر الظلم وتُضعف القضية.' } },
      { id: 'links', icon: 'network',
        title: { en: 'Links across insurers and agencies', ar: 'الروابط بين شركات التأمين والجهات المختلفة' },
        text: { en: 'Previous claims sit with other insurers, company records with the registry and earlier fires with the fire service. Bringing them together depends on legal gateways, and record matching can join people who are not connected.', ar: 'المطالبات السابقة لدى شركات تأمين أخرى، وسجلات الشركات لدى جهة التسجيل، والحرائق السابقة لدى الدفاع المدني. وجمعها يعتمد على المسارات القانونية، ومطابقة السجلات قد تربط بين أشخاص لا صلة بينهم.' },
        stake: { en: 'Without lawful sharing patterns stay hidden; with careless matching the wrong people are drawn in.', ar: 'دون تبادل قانوني تبقى الأنماط خفية، ومع المطابقة غير الدقيقة يُزجّ بأشخاص لا علاقة لهم.' } }
    ]
  };

  /* ================================================================ 2. DATA AND EVIDENCE SOURCES */
  const EVIDENCE = {
    lead: { en: 'What the investigation draws on, how each source is handled, and which use cases use it. In the demonstrations every source is synthetic.', ar: 'ما يعتمد عليه التحقيق، وكيفية التعامل مع كل مصدر، وحالات الاستخدام التي تستفيد منه. وجميع المصادر في العروض التوضيحية افتراضية.' },
    rows: [
      { id: 'claim', source: 'insurance-claims', icon: 'doc', uses: ['claims', 'indicators', 'entities'],
        name: { en: 'Claim file and policy history', ar: 'ملف المطالبة وسجل الوثيقة' },
        gives: { en: 'Claim form, policy schedule, endorsements, broker of record, documents received', ar: 'نموذج المطالبة، وجدول الوثيقة، والملاحق، والوسيط المعتمد، والمستندات المستلمة' },
        handling: { en: 'Held by the insurer; shared with the authorities only through the applicable legal gateway', ar: 'تحتفظ بها شركة التأمين، ولا تُشارَك مع الجهات المختصة إلا عبر المسار القانوني المعتمد' } },
      { id: 'register', source: 'insurance-claims', icon: 'search', uses: ['claims', 'entities'],
        name: { en: 'Cross-insurer claims register', ar: 'سجل المطالبات المشترك بين شركات التأمين' },
        gives: { en: 'Previous claims by the policyholder and by linked parties, with outcomes', ar: 'المطالبات السابقة لحامل الوثيقة والأطراف المرتبطة به، ونتائجها' },
        handling: { en: 'Searched for a stated purpose; every match verified before it is used', ar: 'يُبحث فيه لغرض محدد، ويُتحقق من كل تطابق قبل استخدامه' } },
      { id: 'finance', source: 'financial-records', icon: 'ledger', uses: ['motive', 'indicators'],
        name: { en: 'Financial records', ar: 'السجلات المالية' },
        gives: { en: 'Management accounts, bank and loan statements, landlord ledger, supplier invoices', ar: 'حسابات الإدارة، وكشوف البنك والقروض، ودفتر حسابات المالك، وفواتير الموردين' },
        handling: { en: 'Obtained with consent or under legal authority; access restricted to the case', ar: 'يُحصل عليها بالموافقة أو بسند قانوني، ويُقصر الوصول إليها على القضية' } },
      { id: 'registry', source: 'corporate-registry', icon: 'list', uses: ['entities'],
        name: { en: 'Company and ownership records', ar: 'سجلات الشركات والملكية' },
        gives: { en: 'Directors, shareholders, registered addresses, dissolutions', ar: 'المديرون والمساهمون والعناوين المسجّلة وحالات الشطب' },
        handling: { en: 'Official register extracts, with the extract date recorded', ar: 'مستخرجات رسمية من السجل، مع تسجيل تاريخ الاستخراج' } },
      { id: 'incidents', source: 'incident-records', icon: 'flame', uses: ['claims', 'indicators', 'entities'],
        name: { en: 'Fire incident records', ar: 'سجلات حوادث الحريق' },
        gives: { en: 'Previous fires, cause classifications and the status of the current origin and cause investigation', ar: 'الحرائق السابقة وتصنيفات أسبابها، وحالة التحقيق الحالي في المنشأ والسبب' },
        handling: { en: 'Used in line with retention and access rules; classifications come from the fire investigator', ar: 'تُستخدم وفق قواعد الحفظ والوصول، والتصنيفات صادرة عن المحقق في الحريق' } },
      { id: 'premises', source: 'building-records', icon: 'building', uses: ['motive', 'indicators'],
        name: { en: 'Premises and lease records', ar: 'سجلات المنشأة وعقود الإيجار' },
        gives: { en: 'Lease, unit size, landlord correspondence, the expansion request for Unit G-15', ar: 'عقد الإيجار، ومساحة الوحدة، ومراسلات المالك، وطلب التوسعة لضم الوحدة G-15' },
        handling: { en: 'Shared under the service’s data-sharing arrangements', ar: 'تُشارَك وفق ترتيبات تبادل البيانات المعتمدة لدى الجهة' } },
      { id: 'statements', source: 'statements', icon: 'users', uses: ['motive', 'indicators'],
        name: { en: 'Policyholder and staff statements', ar: 'إفادات حامل الوثيقة والعاملين' },
        gives: { en: 'The account of the loss, stock and records, business plans and disputes', ar: 'رواية الخسارة، والمخزون والسجلات، وخطط العمل والخلافات' },
        handling: { en: 'Personal data; the policyholder is given a fair chance to explain', ar: 'بيانات شخصية، ويُمنح حامل الوثيقة فرصة عادلة للتوضيح' } },
      { id: 'notes', source: 'investigator-notes', icon: 'doc', uses: ['motive', 'indicators', 'entities'],
        name: { en: 'Investigator and analyst assessments', ar: 'تقييمات المحقق والمحلل' },
        gives: { en: 'Event marks, indicator statuses, innocent explanations considered, link decisions', ar: 'تصنيف الأحداث، وحالات المؤشرات، والتفسيرات المشروعة التي نُظر فيها، وقرارات الروابط' },
        handling: { en: 'Their own record, kept apart from analytics output and disclosable', ar: 'سجلهم الخاص، منفصل عن مخرجات التحليلات وقابل للإفصاح' } },
      { id: 'intel', source: 'intelligence', icon: 'shield', uses: ['entities'],
        name: { en: 'Intelligence held by the authorities', ar: 'المعلومات الاستخبارية لدى الجهات المختصة' },
        gives: { en: 'Graded information on linked entities, where lawfully shared', ar: 'معلومات مصنّفة عن الجهات المرتبطة، حيثما يُسمح بتبادلها قانوناً' },
        handling: { en: 'Graded, need-to-know; flows only through the authorised referral channel', ar: 'مصنّفة وبحسب الحاجة، ولا تُتبادل إلا عبر قناة الإحالة المعتمدة' } }
    ]
  };

  /* ================================================================ 3. USE CASES (one per focus area) */
  const USE_CASES = [
    { id: 'claims', demo: 'triage', icon: 'list',
      summary: { en: 'A queue of fire claims with explainable flags; the handler decides how each one proceeds.', ar: 'قائمة بمطالبات الحريق مع تنبيهات قابلة للتفسير، ويقرر مسؤول المطالبات كيفية متابعة كل منها.' },
      parts: {
        challenge: { en: 'Handlers must settle genuine claims quickly while spotting the few that need a closer look.', ar: 'على مسؤولي المطالبات تسوية المطالبات الصادقة بسرعة، مع رصد القلة التي تستدعي التدقيق.' },
        data: { en: 'Claim forms, policy history, previous claims on the claims register, documents received.', ar: 'نماذج المطالبات، وسجل الوثيقة، والمطالبات السابقة في السجل المشترك، والمستندات المستلمة.' },
        capability: { en: 'Raises flags from a fixed set of rules on policy and claim facts, each showing why it was raised and from which data.', ar: 'يُطلق تنبيهات وفق مجموعة ثابتة من القواعد المبنية على وقائع الوثيقة والمطالبة، ويبيّن لكل تنبيه سبب إطلاقه والبيانات التي استند إليها.' },
        decision: { en: 'The claims handler or investigator decides for each claim: proceed normally, request information or refer for investigation.', ar: 'يقرر مسؤول المطالبات أو المحقق لكل مطالبة: متابعة المعالجة المعتادة، أو طلب معلومات إضافية، أو الإحالة إلى التحقيق.' },
        outcome: { en: 'Genuine claims move without delay, and every referral is explained.', ar: 'تمضي المطالبات الصادقة دون تأخير، ولكل إحالة تفسير واضح.' }
      },
      limits: { en: 'Flags follow fixed rules on policy and claim facts. The flag count is an indication only: it is not a fraud score, and it never declines, delays or refers a claim.', ar: 'تتبع التنبيهات قواعد ثابتة مبنية على وقائع الوثيقة والمطالبة. وعدد التنبيهات مؤشر فقط، وليس درجة احتيال، ولا يرفض مطالبة أو يؤخرها أو يحيلها.' } },
    { id: 'motive', demo: 'motive', icon: 'ledger',
      summary: { en: 'Twenty-four months of finances and events on one timeline, each with its source, for the investigator to assess.', ar: 'أربعة وعشرون شهراً من البيانات المالية والأحداث على خط زمني واحد، مع مصدر كل منها، ليقيّمها المحقق.' },
      parts: {
        challenge: { en: 'Financial information sits with several parties and is easy to read selectively.', ar: 'المعلومات المالية موزعة بين أطراف عدة، ومن السهل قراءتها بانتقائية.' },
        data: { en: 'Management accounts, bank and loan records, the landlord ledger, policy and broker records.', ar: 'حسابات الإدارة، وسجلات البنك والقروض، ودفتر حسابات المالك، وسجلات الوثيقة والوسيط.' },
        capability: { en: 'Places revenue, borrowing, arrears and dated events on one timeline, and suggests which events may be relevant, with their source.', ar: 'يضع الإيرادات والقروض والمتأخرات والأحداث المؤرّخة على خط زمني واحد، ويقترح الأحداث التي قد تكون ذات صلة، مع مصادرها.' },
        decision: { en: 'The investigator marks each event as relevant, explained or not relevant, and records the innocent explanation considered.', ar: 'يصنّف المحقق كل حدث بأنه ذو صلة أو له تفسير أو غير ذي صلة، ويسجّل التفسير المشروع الذي نظر فيه.' },
        outcome: { en: 'A balanced, sourced picture of the financial context, with innocent explanations on the record.', ar: 'صورة متوازنة وموثّقة المصادر للسياق المالي، مع تسجيل التفسيرات المشروعة.' }
      },
      limits: { en: 'Financial pressure is context. It is not evidence of fraud or of deliberate ignition, and many businesses face it without any fire.', ar: 'الضغط المالي سياق، وليس دليلاً على الاحتيال أو الإشعال المتعمَّد، وكثير من المنشآت تمر به دون أي حريق.' } },
    { id: 'indicators', demo: 'indicators', icon: 'target',
      summary: { en: 'A scorecard of fraud risk indicators in four groups, with an illustrative total and a gated referral decision.', ar: 'بطاقة لمؤشرات مخاطر الاحتيال في أربع مجموعات، مع مجموع توضيحي وقرار إحالة مشروط باكتمال التقييم.' },
      parts: {
        challenge: { en: 'Indicators are often weighed informally, and innocent explanations go unrecorded.', ar: 'كثيراً ما تُوزن المؤشرات بصورة غير منهجية، ولا تُسجَّل التفسيرات المشروعة.' },
        data: { en: 'Policy, financial, claim and incident information, and the status of the origin and cause investigation.', ar: 'معلومات الوثيقة والبيانات المالية والمطالبة والحادث، وحالة التحقيق في المنشأ والسبب.' },
        capability: { en: 'Lists each indicator with what the records show, applies illustrative weights to an indicative total, and flags unrecorded explanations.', ar: 'يعرض كل مؤشر وما تُظهره السجلات بشأنه، ويطبّق أوزاناً توضيحية للوصول إلى مجموع استرشادي، وينبّه إلى التفسيرات غير المسجّلة.' },
        decision: { en: 'The investigator sets each indicator’s evidence status, records the innocent explanations considered, and decides on referral with a rationale.', ar: 'يحدد المحقق حالة كل مؤشر بناءً على الأدلة، ويسجّل التفسيرات المشروعة التي نظر فيها، ويتخذ قرار الإحالة مع ذكر المبررات.' },
        outcome: { en: 'Referral decisions that are consistent, explained and open to review.', ar: 'قرارات إحالة متّسقة ومعلّلة وقابلة للمراجعة.' }
      },
      limits: { en: 'Weights are illustrative and the total is an indication for the referral decision only. No threshold triggers a referral, and the total does not measure intent or responsibility.', ar: 'الأوزان توضيحية، والمجموع مؤشر يسترشد به قرار الإحالة فقط. ولا تؤدي أي عتبة إلى إحالة تلقائية، ولا يقيس المجموع القصد أو المسؤولية.' } },
    { id: 'entities', demo: 'entities', icon: 'network',
      summary: { en: 'The network around the policyholder, with proposed links to confirm and the incidents and claims they connect.', ar: 'الشبكة المحيطة بحامل الوثيقة، مع روابط مقترحة تنتظر التأكيد، والحوادث والمطالبات التي تصل إليها.' },
      parts: {
        challenge: { en: 'Previous claims and incidents sit with other insurers, registries and the fire service.', ar: 'المطالبات والحوادث السابقة موزعة لدى شركات تأمين أخرى وجهات التسجيل والدفاع المدني.' },
        data: { en: 'Company and ownership records, policy and claims records, the claims register and fire incident records.', ar: 'سجلات الشركات والملكية، وسجلات الوثائق والمطالبات، والسجل المشترك، وسجلات حوادث الحريق.' },
        capability: { en: 'Proposes links from matching records, shows the basis and match quality of each, and lists the historical incidents and claims they would connect.', ar: 'يقترح روابط من السجلات المتطابقة، ويبيّن أساس كل رابط ومستوى التطابق فيه، ويعرض الحوادث والمطالبات السابقة التي يصل إليها.' },
        decision: { en: 'The analyst confirms or rejects each proposed link; only confirmed links connect history to the case.', ar: 'يؤكد المحلل كل رابط مقترح أو يرفضه، ولا تصل الوقائع السابقة بالقضية إلا عبر الروابط المؤكدة.' },
        outcome: { en: 'A verified picture of associations, with weak matches set aside.', ar: 'صورة للصلات جرى التحقق منها، مع استبعاد المطابقات الضعيفة.' }
      },
      limits: { en: 'A link records an association, not involvement. Shared directors, addresses and phones are common in small businesses, and partial matches can join unrelated people.', ar: 'الرابط يسجّل صلة وليس تورطاً. والمديرون والعناوين والهواتف المشتركة شائعة في المنشآت الصغيرة، وقد تربط المطابقات الجزئية بين أشخاص لا علاقة بينهم.' } }
  ];

  /* ================================================================ 4. DECISION-SUPPORT SCENARIO (flow.js, 1000 × 560) */
  const SCENARIO = {
    id: 'cl-7730', kind: 'synthetic',
    title: { en: 'CL-7730: from a flagged claim to a referral decision', ar: 'CL-7730: من مطالبة عليها تنبيهات إلى قرار الإحالة' },
    scenario: { en: 'The synthetic case end to end: what the analytics flag at each step, and the decisions only the handler, the investigator and the analyst take.', ar: 'الحالة الافتراضية من البداية إلى النهاية: ما تنبّه إليه التحليلات في كل خطوة، والقرارات التي يتخذها مسؤول المطالبات والمحقق والمحلل وحدهم.' },
    zones: [
      { label: { en: 'Claim and records', ar: 'المطالبة والسجلات' }, tone: 'source', x: 30, y: 40, w: 180, h: 480 },
      { label: { en: 'Analytics and AI', ar: 'التحليلات والذكاء الاصطناعي' }, tone: 'ai', x: 240, y: 40, w: 370, h: 360 },
      { label: { en: 'Handler, investigator and analyst', ar: 'مسؤول المطالبات والمحقق والمحلل' }, tone: 'human', x: 640, y: 40, w: 330, h: 440 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 240, y: 430, w: 370, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'doc', x: 120, y: 110, name: { en: 'Claim and policy', ar: 'المطالبة والوثيقة' }, sub: { en: 'Claim · history · documents', ar: 'المطالبة · السجل · المستندات' },
        role: { en: 'Claim CL-7730 for AED 3,000,000, the policy history and the documents received.', ar: 'المطالبة CL-7730 بقيمة 3,000,000 درهم، وسجل الوثيقة، والمستندات المستلمة.' } },
      { id: 's2', kind: 'source', icon: 'ledger', x: 120, y: 250, name: { en: 'Financial records', ar: 'السجلات المالية' }, sub: { en: 'Accounts · bank · landlord', ar: 'الحسابات · البنك · المالك' },
        role: { en: 'Twenty-four months of accounts, loan and rent records, obtained with consent or under legal authority.', ar: 'أربعة وعشرون شهراً من الحسابات وسجلات القرض والإيجار، يُحصل عليها بالموافقة أو بسند قانوني.' } },
      { id: 's3', kind: 'source', icon: 'list', x: 120, y: 390, name: { en: 'Registers and incidents', ar: 'السجلات الرسمية والحوادث' }, sub: { en: 'Company · claims · fires', ar: 'الشركات · المطالبات · الحرائق' },
        role: { en: 'Company register extracts, the cross-insurer claims register and fire incident records, through the applicable gateways.', ar: 'مستخرجات سجل الشركات، وسجل المطالبات المشترك، وسجلات حوادث الحريق، عبر المسارات المعتمدة.' } },
      { id: 'an1', kind: 'analytics', icon: 'cpu', x: 322, y: 110, name: { en: 'Claims triage', ar: 'فرز المطالبات' }, sub: { en: 'Explainable rules', ar: 'قواعد قابلة للتفسير' },
        role: { en: 'Applies a fixed set of flag rules to policy and claim facts. Nationality, area and business type are not inputs.', ar: 'يطبّق مجموعة ثابتة من قواعد التنبيه على وقائع الوثيقة والمطالبة، ولا تدخل الجنسية أو المنطقة أو نوع النشاط ضمن المدخلات.' } },
      { id: 'an2', kind: 'analytics', icon: 'network', x: 322, y: 250, name: { en: 'Timeline and link analysis', ar: 'الخط الزمني وتحليل الروابط' }, sub: { en: '24 months · network', ar: '24 شهراً · الشبكة' },
        role: { en: 'Places finances and events on one timeline, lists the indicators, and proposes links from matching records.', ar: 'يضع البيانات المالية والأحداث على خط زمني واحد، ويعرض المؤشرات، ويقترح روابط من السجلات المتطابقة.' } },
      { id: 'ai1', kind: 'ai', icon: 'aispark', x: 528, y: 110, name: { en: 'Flags for the handler', ar: 'تنبيهات لمسؤول المطالبات' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'Four flags on CL-7730, each with the reason it was raised and the data used.', ar: 'أربعة تنبيهات على المطالبة CL-7730، لكل منها سبب إطلاقه والبيانات التي استند إليها.' } },
      { id: 'ai2', kind: 'ai', icon: 'aispark', x: 528, y: 330, name: { en: 'Events, indicators and links', ar: 'الأحداث والمؤشرات والروابط' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'Eight dated events, eleven indicators with innocent explanations, and nine proposed links to confirm.', ar: 'ثمانية أحداث مؤرّخة، وأحد عشر مؤشراً مع تفسيراتها المشروعة، وتسعة روابط مقترحة تنتظر التأكيد.' } },
      { id: 'h1', kind: 'human', icon: 'user', x: 805, y: 110, name: { en: 'Handler decides', ar: 'قرار مسؤول المطالبات' }, sub: { en: 'Proceed · request · refer', ar: 'متابعة · طلب · إحالة' },
        role: { en: 'The claims handler reviews each flag and decides how the claim proceeds. Nothing is declined automatically.', ar: 'يراجع مسؤول المطالبات كل تنبيه ويقرر كيفية متابعة المطالبة، ولا يُرفض شيء تلقائياً.' } },
      { id: 'h2', kind: 'human', icon: 'scale', x: 805, y: 250, name: { en: 'Investigator and analyst assess', ar: 'تقييم المحقق والمحلل' }, sub: { en: 'Events · indicators · links', ar: 'الأحداث · المؤشرات · الروابط' },
        role: { en: 'The investigator marks events and sets indicator statuses with the innocent explanations considered; the analyst confirms or rejects each link.', ar: 'يصنّف المحقق الأحداث ويحدد حالات المؤشرات مع التفسيرات المشروعة التي نظر فيها، ويؤكد المحلل كل رابط أو يرفضه.' } },
      { id: 'h3', kind: 'human', icon: 'badge', x: 805, y: 400, name: { en: 'Referral decision', ar: 'قرار الإحالة' }, sub: { en: 'With the rationale', ar: 'مع المبررات' },
        role: { en: 'The investigator decides: no referral, further enquiries, or referral to the fire investigation team and the authorities.', ar: 'يقرر المحقق: لا إحالة، أو استفسارات إضافية، أو الإحالة إلى فريق التحقيق في الحرائق والجهات المختصة.' } },
      { id: 'r1', kind: 'record', icon: 'list', x: 425, y: 485, name: { en: 'Claim file and audit trail', ar: 'ملف المطالبة وسجل التدقيق' }, sub: { en: 'Disclosable', ar: 'قابل للإفصاح' },
        role: { en: 'Every flag, the responses to it, the decisions and their rationale, kept apart from the claim decision.', ar: 'كل تنبيه، والردود عليه، والقرارات ومبرراتها، بمعزل عن قرار المطالبة.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an1', label: { en: 'Claim facts', ar: 'وقائع المطالبة' } },
      { id: 'e2', from: 'an1', to: 'ai1', label: { en: 'Four flags', ar: 'أربعة تنبيهات' } },
      { id: 'e3', from: 'ai1', to: 'h1', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e4', from: 's2', to: 'an2', label: { en: 'Under legal authority', ar: 'بسند قانوني' } },
      { id: 'e5', from: 's3', to: 'an2', label: { en: 'Through the gateways', ar: 'عبر المسارات المعتمدة' } },
      { id: 'e6', from: 'an2', to: 'ai2', label: { en: 'Events and links', ar: 'الأحداث والروابط' } },
      { id: 'e7', from: 'ai2', to: 'h2', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e8', from: 'h1', to: 'h2', label: { en: 'Referred for investigation', ar: 'إحالة إلى التحقيق' } },
      { id: 'e9', from: 'h2', to: 'an2', label: { en: 'Further enquiries', ar: 'استفسارات إضافية' } },
      { id: 'e10', from: 'h2', to: 'h3', label: { en: 'Assessment complete', ar: 'اكتمال التقييم' } },
      { id: 'e11', from: 'h3', to: 'r1', label: { en: 'Decision and rationale', ar: 'القرار ومبرراته' } },
      { id: 'e12', from: 'ai2', to: 'r1', label: { en: 'Logged', ar: 'تسجيل' } }
    ],
    steps: [
      { title: { en: 'The claim arrives', ar: 'ورود المطالبة' },
        text: { en: 'Company K-1 notifies a claim of AED 3,000,000 the day after the fire at Unit G-14. Triage applies the flag rules to the policy and claim facts.', ar: 'تُبلغ الشركة K-1 عن مطالبة بقيمة 3,000,000 درهم في اليوم التالي للحريق في الوحدة G-14، ويطبّق الفرز قواعد التنبيه على وقائع الوثيقة والمطالبة.' },
        nodes: ['s1', 'an1'], edges: ['e1'] },
      { title: { en: 'Four flags, each explained', ar: 'أربعة تنبيهات، لكل منها تفسير' },
        text: { en: 'Cover increased, broker changed, stock above records, previous claims linked through a director. The handler reads why each was raised and refers the claim for investigation. Nothing is declined.', ar: 'زيادة التغطية، وتغيير الوسيط، ومخزون يفوق السجلات، ومطالبات سابقة مرتبطة عبر أحد المديرين. يطّلع مسؤول المطالبات على سبب كل تنبيه ويحيل المطالبة إلى التحقيق، ولا يُرفض شيء.' },
        nodes: ['an1', 'ai1', 'h1'], edges: ['e2', 'e3'] },
      { title: { en: 'Records come together lawfully', ar: 'جمع السجلات بصورة قانونية' },
        text: { en: 'Accounts, loan and rent records, register extracts, the claims register and fire incident records are brought onto one timeline and one network, each through its gateway.', ar: 'تُجمع الحسابات وسجلات القرض والإيجار ومستخرجات السجل وسجل المطالبات وسجلات حوادث الحريق على خط زمني واحد وشبكة واحدة، كل منها عبر مساره المعتمد.' },
        nodes: ['s2', 's3', 'an2'], edges: ['e4', 'e5'] },
      { title: { en: 'Events, indicators and links for review', ar: 'أحداث ومؤشرات وروابط للمراجعة' },
        text: { en: 'Eight events, eleven indicators and nine proposed links reach the investigator and the analyst, each with its source and a possible innocent explanation.', ar: 'تصل ثمانية أحداث وأحد عشر مؤشراً وتسعة روابط مقترحة إلى المحقق والمحلل، مع مصدر كل منها وتفسير مشروع محتمل.' },
        nodes: ['an2', 'ai2', 'h1', 'h2'], edges: ['e6', 'e7', 'e8'] },
      { title: { en: 'Innocent explanations are tested', ar: 'اختبار التفسيرات المشروعة' },
        text: { en: 'The investigator asks for the expansion plan, August delivery notes and the accountant’s backups. The analyst rejects a partial name match. Nothing is assumed either way.', ar: 'يطلب المحقق خطة التوسعة وإشعارات تسليم أغسطس والنسخ الاحتياطية لدى المحاسب، ويرفض المحلل مطابقة جزئية في الاسم. ولا يُفترض شيء في أي اتجاه.' },
        nodes: ['h2', 'an2'], edges: ['e9'] },
      { title: { en: 'The investigator decides on referral', ar: 'المحقق يقرر الإحالة' },
        text: { en: 'No referral, further enquiries, or referral to the fire investigation team and the authorities, with the rationale. The claim decision stays with the insurer, and the origin and cause with the fire investigator.', ar: 'لا إحالة، أو استفسارات إضافية، أو الإحالة إلى فريق التحقيق في الحرائق والجهات المختصة، مع ذكر المبررات. ويبقى قرار المطالبة لشركة التأمين، والمنشأ والسبب للمحقق في الحريق.' },
        nodes: ['h2', 'h3'], edges: ['e10'] },
      { title: { en: 'Everything is recorded', ar: 'تسجيل كل شيء' },
        text: { en: 'Each flag, event mark, indicator status, link decision and the referral rationale are logged for review and disclosure.', ar: 'يُسجَّل كل تنبيه، وتصنيف كل حدث، وحالة كل مؤشر، وقرار كل رابط، ومبررات الإحالة، للمراجعة والإفصاح.' },
        nodes: ['ai2', 'h3', 'r1'], edges: ['e11', 'e12'] }
    ],
    limitations: { en: 'An illustrative scenario on a synthetic case. Actual procedures, legal gateways and approvals follow each insurer’s and each authority’s own procedures and the applicable law.', ar: 'سيناريو توضيحي على حالة افتراضية. وتتبع الإجراءات والمسارات القانونية والاعتمادات الفعلية الإجراءات الخاصة بكل شركة تأمين وكل جهة مختصة والقانون المعمول به.' }
  };

  /* ================================================================ 5. OUTCOMES (shifts and measures, no promised figures) */
  const OUTCOMES = {
    lead: { en: 'The change in practice the domain aims for, and how a service could measure it.', ar: 'التغيير المستهدف في الممارسة، وكيف يمكن للجهة قياسه.' },
    items: [
      { id: 'fair', icon: 'clock',
        from: { en: 'Flagged claims delayed without a stated reason', ar: 'تأخير المطالبات المُنبَّه إليها دون سبب معلن' },
        to: { en: 'Every flag explained, and genuine claims proceeding without delay', ar: 'لكل تنبيه تفسير، والمطالبات الصادقة تمضي دون تأخير' },
        measure: { en: 'Time to decision for flagged and unflagged claims; share of flags with a recorded reason and source', ar: 'الوقت حتى القرار للمطالبات المُنبَّه إليها وغيرها، ونسبة التنبيهات ذات السبب والمصدر المسجّلين' } },
      { id: 'balanced', icon: 'ledger',
        from: { en: 'Financial pressure read as motive', ar: 'قراءة الضغط المالي على أنه دافع' },
        to: { en: 'Financial context recorded with the innocent explanations considered', ar: 'تسجيل السياق المالي مع التفسيرات المشروعة التي نُظر فيها' },
        measure: { en: 'Share of assessed events and present indicators with an innocent explanation recorded', ar: 'نسبة الأحداث المقيّمة والمؤشرات القائمة التي سُجّل لها تفسير مشروع' } },
      { id: 'consistent', icon: 'scale',
        from: { en: 'Referrals based on individual instinct', ar: 'إحالات قائمة على الحدس الفردي' },
        to: { en: 'Referral decisions with every indicator assessed and a recorded rationale', ar: 'قرارات إحالة بعد تقييم كل مؤشر ومع مبررات مسجّلة' },
        measure: { en: 'Share of referral decisions with all indicators assessed and a rationale; outcomes of referrals', ar: 'نسبة قرارات الإحالة المكتملة التقييم والمعلّلة، ونتائج الإحالات' } },
      { id: 'verified', icon: 'network',
        from: { en: 'Unverified record matches treated as connections', ar: 'معاملة مطابقات السجلات غير المؤكدة كصلات قائمة' },
        to: { en: 'Only links confirmed by the analyst connect history to the case', ar: 'لا تصل الوقائع السابقة بالقضية إلا الروابط التي أكدها المحلل' },
        measure: { en: 'Proposed links reviewed before use; share rejected, by match type', ar: 'نسبة الروابط المقترحة التي رُوجعت قبل استخدامها، ونسبة المرفوض منها بحسب نوع التطابق' } }
    ],
    note: { en: 'Measures, baselines and targets are agreed with the participating insurers and services. None are claimed here.', ar: 'يُتفق على المؤشرات وخطوط الأساس والمستهدفات مع شركات التأمين والجهات المشاركة، ولا يُدّعى أي منها هنا.' },
    preconditions: [
      { en: 'An agreed indicator set, reviewed for fairness and bias before use and at intervals', ar: 'مجموعة مؤشرات متفق عليها، تُراجع من حيث الإنصاف والتحيز قبل الاستخدام وعلى فترات دورية' },
      { en: 'Legal gateways and data-sharing agreements between insurers, registries and authorities', ar: 'مسارات قانونية واتفاقيات لتبادل البيانات بين شركات التأمين وجهات التسجيل والجهات المختصة' },
      { en: 'Handlers and investigators trained in explainable indicators and fair treatment of customers', ar: 'مسؤولو مطالبات ومحققون مدرَّبون على المؤشرات القابلة للتفسير والمعاملة المنصفة للعملاء' }
    ]
  };

  /* ================================================================ 6. RESPONSIBLE AI AND OVERSIGHT (domain-specific) */
  const OVERSIGHT = {
    lead: { en: 'The risks specific to fraud work after a fire, and the safeguard built into each use case.', ar: 'المخاطر الخاصة بالتحقيق في الاحتيال بعد الحريق، والضمانة المدمجة في كل حالة استخدام.' },
    items: [
      { id: 'bias', icon: 'users', uses: ['claims', 'indicators'],
        risk: { en: 'Indicators act as proxies for protected characteristics', ar: 'المؤشرات تعمل كبدائل للخصائص المحمية' },
        safeguard: { en: 'Nationality, area and business type are not inputs. The indicator set is tested for disparate impact before use and at intervals, and flag rates are monitored across groups.', ar: 'لا تدخل الجنسية أو المنطقة أو نوع النشاط ضمن المدخلات. وتُختبر مجموعة المؤشرات للتحقق من عدم وجود أثر متفاوت قبل الاستخدام وعلى فترات دورية، وتُرصد معدلات التنبيه عبر الفئات.' } },
      { id: 'explain', icon: 'search', uses: ['claims', 'motive', 'indicators'],
        risk: { en: 'A flag that cannot be explained', ar: 'تنبيه لا يمكن تفسيره' },
        safeguard: { en: 'Every flag, event and indicator shows why it was raised and from which data. A flag without a reason and a source is not shown.', ar: 'يبيّن كل تنبيه وحدث ومؤشر سبب إطلاقه والبيانات التي استند إليها، ولا يُعرض أي تنبيه يفتقر إلى سبب ومصدر.' } },
      { id: 'automated', icon: 'lock', uses: ['claims', 'indicators'],
        risk: { en: 'Automated adverse decisions', ar: 'قرارات سلبية تلقائية' },
        safeguard: { en: 'No claim is declined, delayed or referred automatically. The flag count and the indicative total are indications; the handler or investigator decides and records why. A recorded decision is locked: only a supervising role can reopen it, with a reason, and every change is kept in the change record.', ar: 'لا تُرفض أي مطالبة أو تُؤخَّر أو تُحال تلقائياً. فعدد التنبيهات والمجموع الاسترشادي مؤشرات، والقرار لمسؤول المطالبات أو المحقق مع تسجيل مبرراته. ويُقفَل القرار بعد تسجيله، فلا يعيد فتحه إلا من يشغل دوراً إشرافياً مع ذكر السبب، ويُحفظ كل تعديل في سجل التغييرات.' } },
      { id: 'innocence', icon: 'scale', uses: ['motive', 'indicators', 'entities'],
        risk: { en: 'Indicators and links read as proof', ar: 'قراءة المؤشرات والروابط على أنها أدلة' },
        safeguard: { en: 'The presumption of innocence applies. Innocent explanations are recorded beside every event and indicator, and the policyholder is treated fairly, kept informed and given the chance to explain.', ar: 'تسري قرينة البراءة. وتُسجَّل التفسيرات المشروعة إلى جانب كل حدث ومؤشر، ويُعامَل حامل الوثيقة بإنصاف ويُطلَع على المستجدات ويُمنح فرصة التوضيح.' } },
      { id: 'gateways', icon: 'shield', uses: ['entities', 'motive'],
        risk: { en: 'Data shared beyond its lawful purpose', ar: 'تبادل البيانات خارج غرضها القانوني' },
        safeguard: { en: 'Records move between insurers and authorities only through the applicable legal gateways, for a stated purpose, minimised to the request, with every access logged.', ar: 'لا تنتقل السجلات بين شركات التأمين والجهات المختصة إلا عبر المسارات القانونية المعتمدة، ولغرض محدد، وفي حدود الطلب، مع تسجيل كل وصول.' } },
      { id: 'separation', icon: 'badge', uses: ['claims', 'indicators'],
        risk: { en: 'The claim decision and the criminal investigation blur', ar: 'الخلط بين قرار المطالبة والتحقيق الجنائي' },
        safeguard: { en: 'The claim decision belongs to the insurer, any criminal referral and investigation to the authorities, and the origin and cause to the fire investigator. Each is recorded separately.', ar: 'قرار المطالبة لشركة التأمين، وأي إحالة أو تحقيق جنائي للجهات المختصة، وتحديد المنشأ والسبب للمحقق في الحريق، ويُسجَّل كل منها على حدة.' } },
      { id: 'linkage', icon: 'link', uses: ['entities'],
        risk: { en: 'A wrong match joins unrelated people', ar: 'مطابقة خاطئة تربط بين أشخاص لا صلة بينهم' },
        safeguard: { en: 'Proposed links show their basis and match quality, partial matches are marked as such, and history connects to the case only through links the analyst confirms.', ar: 'تُظهر الروابط المقترحة أساسها ومستوى تطابقها، وتُميَّز المطابقات الجزئية، ولا تتصل الوقائع السابقة بالقضية إلا عبر روابط يؤكدها المحلل.' } }
    ]
  };

  /* ================================================================ STRINGS FOR THE DEMONSTRATIONS */
  const UI = {
    /* content labels naming who decides in this domain (the claims handler, the investigator or the analyst decides here) */
    kindDecision: { en: 'Human decision point', ar: 'نقطة قرار بشري' },
    kindIndication: { en: 'AI indication · requires human verification', ar: 'مؤشر من الذكاء الاصطناعي · يتطلب تحققاً بشرياً' },
    caseLabel: { en: 'Synthetic case', ar: 'حالة افتراضية' },
    chooseOne: { en: 'Select…', ar: 'اختر…' },
    // claims triage
    triTitle: { en: 'Fire claims queue', ar: 'قائمة مطالبات الحريق' },
    fAll: { en: 'All claims', ar: 'جميع المطالبات' },
    fFlagged: { en: 'With flags', ar: 'عليها تنبيهات' },
    fOpen: { en: 'Awaiting decision', ar: 'بانتظار القرار' },
    filterLabel: { en: 'Filter the queue', ar: 'تصفية القائمة' },
    statClaims: { en: 'Claims', ar: 'المطالبات' },
    statFlagged: { en: 'With flags', ar: 'عليها تنبيهات' },
    statDecided: { en: 'Decided', ar: 'تم البت فيها' },
    colClaim: { en: 'Claim', ar: 'المطالبة' },
    colLoss: { en: 'Loss', ar: 'الخسارة' },
    colAmount: { en: 'Amount', ar: 'المبلغ' },
    colFlags: { en: 'Flags', ar: 'التنبيهات' },
    colDecision: { en: 'Decision', ar: 'القرار' },
    awaiting: { en: 'Awaiting decision', ar: 'بانتظار القرار' },
    queueOrder: { en: 'The queue is in order of notification. It is not ranked by flags, and the flag count is an indication only.', ar: 'القائمة مرتبة بحسب تاريخ الإبلاغ، وليست مرتبة بحسب التنبيهات، وعدد التنبيهات مؤشر فقط.' },
    flagRules: { en: 'Flag rules', ar: 'قواعد التنبيه' },
    holderL: { en: 'Policyholder', ar: 'حامل الوثيقة' },
    lossL: { en: 'Loss', ar: 'تاريخ الخسارة' },
    notifiedL: { en: 'Notified', ar: 'تاريخ الإبلاغ' },
    amountL: { en: 'Amount claimed', ar: 'المبلغ المُطالَب به' },
    locationL: { en: 'Location', ar: 'الموقع' },
    tradeL: { en: 'Trade', ar: 'النشاط' },
    sectorL: { en: 'Sector {id}', ar: 'القطاع {id}' },
    notInput: { en: 'not an input', ar: 'ليس من المدخلات' },
    notUsed: { en: 'Never used by the flags', ar: 'لا تستخدمها التنبيهات مطلقاً' },
    flagsTitle: { en: 'Flags for review', ar: 'تنبيهات للمراجعة' },
    whyRaised: { en: 'Why raised', ar: 'سبب التنبيه' },
    dataUsed: { en: 'Data used', ar: 'البيانات المستخدمة' },
    noFlags: { en: 'No flags raised. The claim still needs the handler’s decision.', ar: 'لا توجد تنبيهات، وما زالت المطالبة تحتاج إلى قرار مسؤول المطالبات.' },
    handlerDecision: { en: 'Handler decision', ar: 'قرار مسؤول المطالبات' },
    triChosen: { en: 'Recorded by the claims handler: {d}.', ar: 'سجّله مسؤول المطالبات: {d}.' },
    referNote: { en: 'A referral passes the claim to the investigation team. It is not a decline: the claim decision stays with the insurer, and the customer is kept informed.', ar: 'الإحالة تنقل المطالبة إلى فريق التحقيق، وليست رفضاً لها، إذ يبقى قرار المطالبة لشركة التأمين ويُطلَع العميل على المستجدات.' },
    infoNote: { en: 'Ask for specific documents, in neutral terms, within the service timeline.', ar: 'اطلب مستندات محددة بصياغة محايدة وضمن المدة المعتمدة للخدمة.' },
    proceedNote: { en: 'The claim continues on the normal settlement path.', ar: 'تستمر المطالبة في مسار التسوية المعتاد.' },
    fairness: { en: 'Flags use policy and claim facts only. Nationality, area and business type are not inputs, and the rules are reviewed so that none acts as a proxy for them.', ar: 'تعتمد التنبيهات على وقائع الوثيقة والمطالبة فقط، ولا تدخل الجنسية أو المنطقة أو نوع النشاط ضمن المدخلات، وتُراجع القواعد كي لا تعمل أي منها بديلاً عنها.' },
    customer: { en: 'Most flagged claims are genuine. A flag is not an accusation: requests go out in neutral terms and within service timelines.', ar: 'معظم المطالبات المُنبَّه إليها صادقة. والتنبيه ليس اتهاماً، فالطلبات تُرسل بصياغة محايدة وضمن المدد المعتمدة للخدمة.' },
    triGate: { en: 'Close the triage session', ar: 'إنهاء جلسة الفرز' },
    triGateWait: { en: 'Claims still needing a decision: {n}', ar: 'المطالبات التي ما زالت بحاجة إلى قرار: {n}' },
    triGateDone: { en: 'Triage recorded by the claims handler: proceed\u00a0{p}, request information\u00a0{i}, refer\u00a0{r}. No claim was declined, delayed or referred automatically.', ar: 'سجّل مسؤول المطالبات نتيجة الفرز: المتابعة\u00a0{p}، وطلب المعلومات\u00a0{i}، والإحالة\u00a0{r}. ولم تُرفض أي مطالبة أو تُؤخَّر أو تُحال تلقائياً.' },
    // financial motive
    motTitle: { en: 'Financial timeline, 24 months', ar: 'الخط الزمني المالي، 24 شهراً' },
    motCaution: { en: 'Financial pressure is context, not evidence of fraud or of deliberate ignition. Many businesses face the same pressures without any fire or claim.', ar: 'الضغط المالي سياق، وليس دليلاً على الاحتيال أو الإشعال المتعمَّد. وكثير من المنشآت تواجه الضغوط نفسها دون أي حريق أو مطالبة.' },
    seriesLabel: { en: 'Series shown', ar: 'السلاسل المعروضة' },
    unitK: { en: 'AED thousands', ar: 'بآلاف الدراهم' },
    fireMark: { en: 'Fire', ar: 'الحريق' },
    eventsTitle: { en: 'Events on the timeline', ar: 'الأحداث على الخط الزمني' },
    sourceL: { en: 'Source', ar: 'المصدر' },
    recordL: { en: 'Record', ar: 'السجل' },
    suggested: { en: 'Suggested relevance', ar: 'الصلة المقترحة' },
    innocentCheck: { en: 'Innocent explanations to check', ar: 'تفسيرات مشروعة يلزم التحقق منها' },
    assessTitle: { en: 'Investigator assessment', ar: 'تقييم المحقق' },
    explainL: { en: 'Innocent explanation considered', ar: 'التفسير المشروع الذي نُظر فيه' },
    explainHint: { en: 'Which innocent explanation did you consider, and what does it leave unexplained?', ar: 'ما التفسير المشروع الذي نظرت فيه، وما الذي يبقى دون تفسير؟' },
    markedAs: { en: 'Marked by the investigator: {m}.', ar: 'صنّفه المحقق: {m}.' },
    needExplain: { en: 'Record the innocent explanation considered for this event.', ar: 'سجّل التفسير المشروع الذي نظرت فيه لهذا الحدث.' },
    toAssess: { en: 'To assess', ar: 'بانتظار التقييم' },
    unmarked: { en: 'Not yet assessed', ar: 'لم يُقيَّم بعد' },
    anchorNote: { en: 'The fire and the claim are the reference point, not an event to assess.', ar: 'الحريق والمطالبة نقطة مرجعية، وليسا حدثاً للتقييم.' },
    motGate: { en: 'Record the financial context', ar: 'تسجيل السياق المالي' },
    motGateWaitMark: { en: 'Events still to mark: {n}', ar: 'الأحداث التي لم تُصنَّف بعد: {n}' },
    motGateWaitWhy: { en: 'Marked events still needing the innocent explanation recorded: {m}', ar: 'أحداث مصنَّفة ما زالت تحتاج إلى تسجيل التفسير المشروع: {m}' },
    motGateDone: { en: 'Financial context recorded by the investigator: relevant\u00a0{r}, explained\u00a0{e}, not relevant\u00a0{x}. It is context for the investigation, not evidence of fraud or of deliberate ignition.', ar: 'سجّل المحقق السياق المالي: ذات صلة\u00a0{r}، ولها تفسير\u00a0{e}، وغير ذات صلة\u00a0{x}. وهو سياق للتحقيق، وليس دليلاً على الاحتيال أو الإشعال المتعمَّد.' },
    // fraud risk indicators
    indTitle: { en: 'Fraud risk indicators', ar: 'مؤشرات مخاطر الاحتيال' },
    indHelp: { en: 'Set the evidence status of each indicator from the records, and tick it once you have considered the innocent explanation. Select an indicator to see what the records show.', ar: 'حدد حالة كل مؤشر بناءً على السجلات، وضع علامة عند النظر في التفسير المشروع. واختر مؤشراً لعرض ما تُظهره السجلات.' },
    illustrative: { en: 'Illustrative weights', ar: 'أوزان توضيحية' },
    colIndicator: { en: 'Indicator', ar: 'المؤشر' },
    colWeight: { en: 'Weight', ar: 'الوزن' },
    colStatus: { en: 'Evidence status', ar: 'الحالة بحسب الأدلة' },
    colInnocent: { en: 'Innocent explanation', ar: 'التفسير المشروع' },
    considered: { en: 'Considered', ar: 'نُظر فيه' },
    recordsShow: { en: 'What the records show', ar: 'ما تُظهره السجلات' },
    possibleInnocent: { en: 'Possible innocent explanation', ar: 'تفسير مشروع محتمل' },
    notSet: { en: 'Not set', ar: 'لم تُحدَّد' },
    totalTitle: { en: 'Indicative total', ar: 'المجموع الاسترشادي' },
    totalOf: { en: 'of {t} illustrative points present', ar: 'من {t} نقطة توضيحية قائمة' },
    unknownPts: { en: 'Points unknown: {u} · indicators not yet set: {n}', ar: 'النقاط غير المعروفة: {u} · المؤشرات التي لم تُحدَّد بعد: {n}' },
    byGroup: { en: 'Present weight by group (the tick marks the group maximum)', ar: 'الوزن القائم بحسب المجموعة (تشير العلامة إلى الحد الأقصى للمجموعة)' },
    totalNote: { en: 'An indication for the referral decision only. No threshold triggers a referral, and the total does not measure intent or responsibility.', ar: 'مؤشر يسترشد به قرار الإحالة فقط. ولا تؤدي أي عتبة إلى إحالة تلقائية، ولا يقيس المجموع القصد أو المسؤولية.' },
    refTitle: { en: 'Referral decision', ar: 'قرار الإحالة' },
    refWait: { en: 'Set an evidence status for every indicator first ({n} left).', ar: 'حدد حالة كل مؤشر أولاً (المتبقي {n}).' },
    refOption: { en: 'Decision', ar: 'القرار' },
    rationale: { en: 'Rationale', ar: 'المبررات' },
    rationaleHint: { en: 'Why this decision, on the indicators and the innocent explanations considered', ar: 'لماذا هذا القرار، استناداً إلى المؤشرات والتفسيرات المشروعة التي نُظر فيها' },
    record: { en: 'Record decision', ar: 'تسجيل القرار' },
    recordNeed: { en: 'Choose an option and write the rationale', ar: 'اختر خياراً واكتب المبررات' },
    recorded: { en: 'Decision recorded by the investigator: {d}. Indicators present: {p}; unknown: {u}. Showcase session only.', ar: 'سجّل المحقق القرار: {d}. المؤشرات القائمة: {p}، وغير المعروفة: {u}. لجلسة العرض فقط.' },
    warnUnconsidered: { en: 'Present, with no innocent explanation recorded as considered: {list}.', ar: 'مؤشرات قائمة لم يُسجَّل النظر في تفسيرها المشروع: {list}.' },
    warnCause: { en: 'The origin and cause is not classified. A referral passes indicators for investigation; it does not state that the fire was deliberate.', ar: 'لم يُصنَّف المنشأ والسبب بعد. والإحالة تنقل المؤشرات للتحقيق، ولا تعني أن الحريق متعمَّد.' },
    warnUnknown: { en: 'Unknown: {list}. Note which enquiries would resolve them.', ar: 'غير معروفة: {list}. دوّن الاستفسارات التي من شأنها حسمها.' },
    refSeparate: { en: 'The claim decision stays with the insurer, the origin and cause with the fire investigator, and any criminal investigation with the authorities.', ar: 'يبقى قرار المطالبة لشركة التأمين، والمنشأ والسبب للمحقق في الحريق، وأي تحقيق جنائي للجهات المختصة.' },
    noSystemRef: { en: 'The scorecard does not recommend an option.', ar: 'لا توصي البطاقة بأي خيار.' },
    // entities and historical incidents
    entTitle: { en: 'Entities and historical incidents', ar: 'الجهات والحوادث السابقة' },
    viewAll: { en: 'All links', ar: 'جميع الروابط' },
    viewConfirmed: { en: 'Confirmed only', ar: 'المؤكدة فقط' },
    viewLabel: { en: 'Links shown', ar: 'الروابط المعروضة' },
    reviewed: { en: 'Proposed links reviewed', ar: 'الروابط المقترحة التي رُوجعت' },
    linksTitle: { en: 'Proposed links', ar: 'الروابط المقترحة' },
    selectedTitle: { en: 'Selected', ar: 'العنصر المحدد' },
    relL: { en: 'Relationship', ar: 'العلاقة' },
    basisL: { en: 'Basis', ar: 'الأساس' },
    matchL: { en: 'Match', ar: 'التطابق' },
    exact: { en: 'Exact', ar: 'تام' },
    partial: { en: 'Partial', ar: 'جزئي' },
    confirm: { en: 'Confirm', ar: 'تأكيد' },
    reject: { en: 'Reject', ar: 'رفض' },
    confirmedBy: { en: 'Confirmed by the analyst', ar: 'أكده المحلل' },
    rejectedBy: { en: 'Rejected by the analyst', ar: 'رفضه المحلل' },
    pending: { en: 'Pending', ar: 'قيد الانتظار' },
    fromFile: { en: 'From the case file', ar: 'من ملف القضية' },
    linkMeaning: { en: 'A confirmed link records an association in the records, not involvement in the fire or in any wrongdoing.', ar: 'الرابط المؤكد يسجّل صلة في السجلات، وليس تورطاً في الحريق أو في أي مخالفة.' },
    connectedVia: { en: 'Links', ar: 'الروابط' },
    historyTitle: { en: 'Linked incidents and claims', ar: 'الحوادث والمطالبات المرتبطة' },
    hConnected: { en: 'Connected', ar: 'متصل' },
    hPending: { en: 'Pending confirmation', ar: 'بانتظار التأكيد' },
    hNot: { en: 'Not connected: link rejected', ar: 'غير متصل: رُفض الرابط' },
    viaL: { en: 'Through', ar: 'عبر' },
    sharedNote: { en: 'A shared director, address or phone is common in small businesses and is not evidence of wrongdoing.', ar: 'المدير أو العنوان أو الهاتف المشترك أمر شائع في المنشآت الصغيرة، وليس دليلاً على أي مخالفة.' },
    gatewayNote: { en: 'Records move between insurers and the authorities only through the applicable legal gateways, for a stated purpose.', ar: 'لا تنتقل السجلات بين شركات التأمين والجهات المختصة إلا عبر المسارات القانونية المعتمدة ولغرض محدد.' },
    entGate: { en: 'Record the network review', ar: 'تسجيل مراجعة الشبكة' },
    entGateWait: { en: 'Proposed links still needing a decision: {n}', ar: 'الروابط المقترحة التي ما زالت بحاجة إلى قرار: {n}' },
    entGateDone: { en: 'Network review recorded by the analyst: links confirmed\u00a0{c}, rejected\u00a0{r}. Associations in records are not evidence of wrongdoing.', ar: 'سجّل المحلل مراجعة الشبكة: الروابط المؤكدة\u00a0{c}، والمرفوضة\u00a0{r}. والصلات في السجلات ليست دليلاً على أي مخالفة.' },
    legendFile: { en: 'Case file', ar: 'ملف القضية' },
    legendProposed: { en: 'Proposed', ar: 'مقترح' },
    legendConfirmed: { en: 'Confirmed', ar: 'مؤكد' },
    legendRejected: { en: 'Rejected', ar: 'مرفوض' },
    netLabel: { en: 'Network around Company K-1', ar: 'الشبكة المحيطة بالشركة K-1' },
    timeLabel: { en: 'History, 2022 to 2026', ar: 'الوقائع السابقة، 2022 إلى 2026' },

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
    lkByHandler: { en: 'Claims handler', ar: 'مسؤول المطالبات' },
    lkByInvestigator: { en: 'Investigator', ar: 'المحقق' },
    lkByAnalyst: { en: 'Analyst', ar: 'المحلل' },
    lkNotConsidered: { en: 'Not considered', ar: 'لم يُنظر فيه' },
    triSum: { en: 'Proceed {p} · request information {i} · refer {r}', ar: 'المتابعة {p} · طلب معلومات {i} · الإحالة {r}' },
    motSum: { en: 'Relevant {r} · explained {e} · not relevant {x}', ar: 'ذات صلة {r} · لها تفسير {e} · غير ذات صلة {x}' },
    indSum: { en: '{d} · indicators present {p} · unknown {u}', ar: '{d} · المؤشرات القائمة {p} · غير المعروفة {u}' },
    entSum: { en: 'Links confirmed {c} · rejected {r}', ar: 'الروابط المؤكدة {c} · المرفوضة {r}' }
  };

  /* ================================================================ REOPENING A RECORDED DECISION (scripted options) */
  /* A recorded decision is locked. Only a supervising role can reopen it, for one of these reasons;
     demos lists the demonstrations in which each role supervises. */
  const REOPEN = {
    roles: [
      { id: 'team-leader', demos: ['triage'], name: { en: 'Claims team leader', ar: 'قائد فريق المطالبات' } },
      { id: 'senior-investigator', demos: ['triage', 'motive', 'indicators', 'entities'], name: { en: 'Senior investigator', ar: 'كبير المحققين' } },
      { id: 'unit-head', demos: ['motive', 'indicators', 'entities'], name: { en: 'Head of the fraud investigation unit', ar: 'رئيس وحدة التحقيق في الاحتيال' } }
    ],
    reasons: [
      { id: 'new-info', name: { en: 'New information received', ar: 'ورود معلومات جديدة' } },
      { id: 'explanation', name: { en: 'Policyholder’s explanation received', ar: 'ورود توضيح من حامل الوثيقة' } },
      { id: 'error', name: { en: 'Recording error to correct', ar: 'تصحيح خطأ في التسجيل' } },
      { id: 'review', name: { en: 'Supervisory review', ar: 'مراجعة إشرافية' } }
    ]
  };

  return {
    schema: 'fain.domain/1', id: 'insurance-fraud', version: 'FAIN_INSURANCE_FRAUD_D1', status: 'draft', reviewed: '2026-12-06',
    case: 'cl-7730', references: ['nfpa-921'],
    challenges: CHALLENGES, evidence: EVIDENCE, useCases: USE_CASES, scenario: SCENARIO,
    outcomes: OUTCOMES, oversight: OVERSIGHT, ui: UI, reopen: REOPEN
  };
});
