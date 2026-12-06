'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: THE INVESTIGATION LIFECYCLE

   One connected journey across the fire incident lifecycle, in the agreed seven stages.
   For each stage: its purpose, what AI and analytics may support, what remains a human
   decision, the decision gate that closes the stage and the role that holds it (`decider`).

   `useCases` links the stage to the developed use cases practised in it:
     { domain, uc, role }  uc is the use case id in content/<domain>.js;
                           role is 'primary' (the stage is where it is practised) or
                           'supporting' (it contributes to the stage).
   `domains` follows from that mapping: a domain leads a stage when at least one of its use
   cases is primary there, and supports it otherwise (kept in agreement by lifecycle.test.js).

   Status: draft for review. Stage texts describe general practice at framework level; the
   mapping to the use cases is proposed for review with the programme team and subject matter
   experts.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_LIFECYCLE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const P = 'primary', S = 'supporting';
  const uc = (domain, id, role) => ({ domain, uc: id, role });

  const STAGES = [
    { id: 'response', num: '01', icon: 'siren',
      title: { en: 'Incident Response', ar: 'الاستجابة للحادث' },
      purpose: { en: 'Protect life, bring the fire under control and secure the scene, while recording the early observations investigators will later depend on.', ar: 'حماية الأرواح والسيطرة على الحريق وتأمين الموقع، مع تسجيل الملاحظات الأولى التي سيعتمد عليها المحققون لاحقاً.' },
      ai: { en: 'A shared situational picture, resource recommendations and pre-incident building information.', ar: 'صورة موحّدة للموقف، وتوصيات بالموارد، ومعلومات مسبقة عن المبنى.' },
      human: { en: 'Tactics, crew safety and the decision to hand over the scene.', ar: 'الأساليب الميدانية، وسلامة الفرق، وقرار تسليم الموقع.' },
      gate: { en: 'The incident commander confirms the scene is safe and secured, and hands it over to investigators.', ar: 'يتأكد قائد الحادث من أن الموقع آمن ومؤمَّن، ثم يسلّمه للمحققين.' },
      decider: { en: 'Incident commander', ar: 'قائد الحادث' },
      // Rationale: the live picture, district cover, fireground readings and the aerial and robotic reconnaissance serve the commander during the incident; response-time analytics review it afterwards and the building profile is the pre-incident information.
      useCases: [uc('emergency-response', 'command', P), uc('emergency-response', 'resources', P), uc('emergency-response', 'monitoring', P),
        uc('emergency-response', 'recon', P), uc('emergency-response', 'response', S), uc('prevention-risk', 'profile', S)],
      domains: { primary: ['emergency-response'], supporting: ['prevention-risk'] } },
    { id: 'documentation', num: '02', icon: 'camera',
      title: { en: 'Scene Documentation', ar: 'توثيق المسرح' },
      purpose: { en: 'Record the scene systematically before it changes: photographs, sketches, measurements and fire patterns.', ar: 'توثيق المسرح بصورة منهجية قبل أن يتغير: الصور والرسومات والقياسات وأنماط الحريق.' },
      ai: { en: 'Checks on capture quality and coverage, assembly of 3D scene models, suggested annotations.', ar: 'التحقق من جودة التصوير وشموله، وبناء نماذج ثلاثية الأبعاد للمسرح، واقتراح التعليقات التوضيحية.' },
      human: { en: 'What is documented, and how the scene and its patterns are interpreted.', ar: 'ما يجري توثيقه، وكيفية تفسير المسرح وأنماطه.' },
      gate: { en: 'The investigator confirms the documentation is complete before the scene is altered.', ar: 'يتأكد المحقق من اكتمال التوثيق قبل إجراء أي تغيير في المسرح.' },
      decider: { en: 'Investigator', ar: 'المحقق' },
      // Rationale: the capture coverage check is this stage's own use case; the commander's timed log records fire development and firefighting actions before the scene changes, and the unedited aerial imagery, handed over with its flight log, records the scene from above before it is altered. The assistant's follow-up plan belongs after file review, so it moves to correlation and review.
      useCases: [uc('origin-cause', 'documentation', P), uc('emergency-response', 'command', S), uc('emergency-response', 'recon', S)],
      domains: { primary: ['origin-cause'], supporting: ['emergency-response'] } },
    { id: 'collection', num: '03', icon: 'evidence',
      title: { en: 'Evidence Collection', ar: 'جمع الأدلة' },
      purpose: { en: 'Collect, label and preserve physical and digital evidence, with an unbroken chain of custody.', ar: 'جمع الأدلة المادية والرقمية وترقيمها وحفظها، مع سلسلة حيازة غير منقطعة.' },
      ai: { en: 'Consistency checks on labels and custody records, alerts on gaps in the custody trail.', ar: 'التحقق من اتساق الترقيم وسجلات الحيازة، والتنبيه إلى أي فجوات في سلسلة الحيازة.' },
      human: { en: 'What is collected, how it is collected and how it is preserved.', ar: 'ما يُجمع من الأدلة، وكيفية جمعها وحفظها.' },
      gate: { en: 'The investigator authorises each item’s collection and signs its custody record.', ar: 'يأذن المحقق بجمع كل دليل ويوقّع سجل حيازته.' },
      decider: { en: 'Investigator', ar: 'المحقق' },
      // Rationale: custody checks are the AI support this gate relies on, and the phone is acquired and verified against its hash within its legal authority here; witness interviews are taken and their summaries reviewed and signed against the transcript; comparison and control samples and the documented scene support collection.
      useCases: [uc('digital-forensics', 'device', P), uc('ai-agentic', 'custody', P), uc('ai-agentic', 'statements', P), uc('digital-forensics', 'lab', S), uc('origin-cause', 'documentation', S)],
      domains: { primary: ['digital-forensics', 'ai-agentic'], supporting: ['origin-cause'] } },
    { id: 'analysis', num: '04', icon: 'lab',
      title: { en: 'Forensic Analysis', ar: 'التحليل الجنائي' },
      purpose: { en: 'Laboratory and digital examinations test the evidence: fire debris analysis, device examination, CCTV and multimedia review.', ar: 'تختبر الفحوص المخبرية والرقمية الأدلة: تحليل مخلفات الحريق، وفحص الأجهزة، ومراجعة تسجيلات المراقبة والوسائط المتعددة.' },
      ai: { en: 'Triage of large volumes such as video and device extractions, flags on anomalies for examiners.', ar: 'فرز الكميات الكبيرة مثل الفيديو والبيانات المستخرجة من الأجهزة، وتنبيه الفاحصين إلى الحالات غير المعتادة.' },
      human: { en: 'Examination methods, results and their interpretation.', ar: 'أساليب الفحص ونتائجه وتفسيرها.' },
      gate: { en: 'Qualified examiners validate every result before it is reported to the investigator.', ar: 'يتحقق الفاحصون المؤهلون من كل نتيجة قبل رفعها إلى المحقق.' },
      decider: { en: 'Qualified examiners', ar: 'الفاحصون المؤهلون' },
      // Rationale: debris, CCTV and device examinations are validated by examiners before release to the investigator; fire modelling is a supporting engineering analysis whose comparison is weighed at case review.
      useCases: [uc('digital-forensics', 'lab', P), uc('digital-forensics', 'cctv', P), uc('digital-forensics', 'device', P), uc('origin-cause', 'reconstruction', S)],
      domains: { primary: ['digital-forensics'], supporting: ['origin-cause'] } },
    { id: 'correlation', num: '05', icon: 'network',
      title: { en: 'Intelligence Correlation', ar: 'الربط الاستخباري' },
      purpose: { en: 'Relate the case to other incidents, people, places, finances and patterns, to find what one case alone cannot show.', ar: 'ربط القضية بالحوادث والأشخاص والأماكن والمعاملات المالية والأنماط الأخرى، لكشف ما لا تظهره القضية وحدها.' },
      ai: { en: 'Suggested links, pattern detection across cases, matching of records that refer to the same entity.', ar: 'اقتراح الروابط، واكتشاف الأنماط بين القضايا، ومطابقة السجلات التي تشير إلى الجهة نفسها.' },
      human: { en: 'Which links are relevant and reliable, and what they mean for the case.', ar: 'أي الروابط ذات صلة وموثوقة، وما دلالتها على القضية.' },
      gate: { en: 'An analyst assesses every suggested link before it enters the case file.', ar: 'يقيّم المحلل كل رابط مقترح قبل إدخاله في ملف القضية.' },
      decider: { en: 'Analyst', ar: 'المحلل' },
      // Rationale: every use case that suggests links, matches or clock offsets for a person to assess: cross-case linkage and the fraud picture lead, with the evidence and device timelines; the assistant's clock and statement checks support it.
      useCases: [uc('arson-intelligence', 'linkage', P), uc('arson-intelligence', 'network', P), uc('arson-intelligence', 'patterns', P), uc('arson-intelligence', 'integration', P),
        uc('insurance-fraud', 'claims', P), uc('insurance-fraud', 'motive', P), uc('insurance-fraud', 'indicators', P), uc('insurance-fraud', 'entities', P),
        uc('origin-cause', 'correlation', P), uc('digital-forensics', 'timeline', P), uc('ai-agentic', 'assistant', S)],
      domains: { primary: ['arson-intelligence', 'insurance-fraud', 'origin-cause', 'digital-forensics'], supporting: ['ai-agentic'] } },
    { id: 'review', num: '06', icon: 'list',
      title: { en: 'Case Review', ar: 'مراجعة القضية' },
      purpose: { en: 'Test every hypothesis against the evidence, and review the file for completeness and consistency.', ar: 'اختبار كل فرضية في ضوء الأدلة، ومراجعة الملف للتأكد من اكتماله واتساقه.' },
      ai: { en: 'Checks for missing items, contradictions and unanswered questions across the file.', ar: 'التحقق من العناصر الناقصة والتناقضات والأسئلة التي لم تُجب في الملف.' },
      human: { en: 'Selecting the final hypothesis, and the assessment of the case as a whole.', ar: 'اختيار الفرضية النهائية، وتقييم القضية ككل.' },
      gate: { en: 'The investigator selects the final hypothesis, and a supervisor reviews the case.', ar: 'يختار المحقق الفرضية النهائية، ويراجع المشرف القضية.' },
      decider: { en: 'Investigator, then supervisor', ar: 'المحقق، ثم المشرف' },
      // Rationale: hypotheses are tested against the evidence and the fire model comparison, and the file against the standard, before the final hypothesis is selected; custody, eligible guidance, the follow-up plan and the signed interview summaries support the review.
      useCases: [uc('ai-agentic', 'review', P), uc('ai-agentic', 'custody', S), uc('ai-agentic', 'knowledge', S), uc('ai-agentic', 'assistant', S), uc('ai-agentic', 'statements', S),
        uc('origin-cause', 'hypotheses', P), uc('origin-cause', 'reconstruction', P)],
      domains: { primary: ['ai-agentic', 'origin-cause'], supporting: [] } },
    { id: 'report', num: '07', icon: 'doc',
      title: { en: 'Final Investigation Report', ar: 'التقرير النهائي للتحقيق' },
      purpose: { en: 'Document the findings, the method followed and the basis for each conclusion.', ar: 'توثيق النتائج والمنهج المتبع والأساس الذي يقوم عليه كل استنتاج.' },
      ai: { en: 'A structured draft from the approved case record, with every statement traceable to its source.', ar: 'مسودة منظمة من سجل القضية المعتمد، مع إمكانية تتبّع كل عبارة إلى مصدرها.' },
      human: { en: 'Every conclusion in the report, and the signature.', ar: 'كل استنتاج يرد في التقرير، والتوقيع عليه.' },
      gate: { en: 'The investigator reviews, edits and approves the report, signs it and remains accountable for it.', ar: 'يراجع المحقق التقرير ويعدّله ويعتمده ويوقّعه، ويبقى مسؤولاً عنه.' },
      decider: { en: 'Investigator', ar: 'المحقق' },
      // Rationale: the report is drafted only from recorded decisions and signed by the investigator; the recorded hypothesis rationale is its basis, the signed interview summaries are quoted with their transcripts, and its findings feed the incident record that prevention analytics draw on.
      useCases: [uc('ai-agentic', 'reporting', P), uc('ai-agentic', 'statements', S), uc('origin-cause', 'hypotheses', S),
        uc('prevention-risk', 'history', S), uc('prevention-risk', 'predictive', S), uc('prevention-risk', 'prioritise', S)],
      domains: { primary: ['ai-agentic'], supporting: ['origin-cause', 'prevention-risk'] } }
  ];

  const UI = {
    kicker: { en: 'Connected journey', ar: 'رحلة مترابطة' },
    title: { en: 'Investigation Lifecycle', ar: 'دورة التحقيق' },
    text: { en: 'How the seven domains and their use cases work together across one fire incident, from the first call to the final report. AI informs. People decide: each stage closes at a decision gate held by a named role.', ar: 'كيف تعمل المجالات السبعة وحالات استخدامها معاً في حادث حريق واحد، من البلاغ الأول حتى التقرير النهائي. الذكاء الاصطناعي يُبيّن، والقرار للإنسان: تُختتم كل مرحلة ببوابة قرار يتولاها دور محدد.' },
    purpose: { en: 'Purpose', ar: 'الغاية' },
    ai: { en: 'AI and analytics may support', ar: 'ما قد يدعمه الذكاء الاصطناعي والتحليلات' },
    human: { en: 'Remains a human decision', ar: 'يبقى قراراً بشرياً' },
    gate: { en: 'Decision gate', ar: 'بوابة القرار' },
    decidedBy: { en: 'Decided by', ar: 'صاحب القرار' },
    primary: { en: 'Leads', ar: 'دور رئيسي' },
    supporting: { en: 'Supports', ar: 'دور داعم' },
    matrixTitle: { en: 'Domains across the lifecycle', ar: 'المجالات عبر دورة التحقيق' },
    matrixText: { en: 'Which domain leads and which supports at each stage, and how many of its use cases are practised there. Select a cell to see them, or a domain to follow it across the stages.', ar: 'أي المجالات يقود وأيها يدعم في كل مرحلة، وعدد حالات الاستخدام التي تُمارَس فيها. اختر خلية لعرضها، أو اختر مجالاً لتتبّعه عبر المراحل.' },
    keyCount: { en: 'Use cases mapped', ar: 'عدد حالات الاستخدام' },
    cellLabel: { en: '{d}, {s}: {r}, {c}', ar: '{d}، مرحلة {s}: {r}، {c}' },
    stage: { en: 'Stage {n} of {t}', ar: 'المرحلة {n} من {t}' },
    gateShort: { en: 'Decision gate', ar: 'بوابة القرار' },
    play: { en: 'Play the journey', ar: 'تشغيل الرحلة' },
    pause: { en: 'Pause', ar: 'إيقاف مؤقت' },
    prev: { en: 'Previous stage', ar: 'المرحلة السابقة' },
    next: { en: 'Next stage', ar: 'المرحلة التالية' },
    practised: { en: 'Practised in this stage', ar: 'التطبيق العملي في هذه المرحلة' },
    count: { en: '{n} use cases in {d} domains, each with an interactive simulation', ar: 'عدد حالات الاستخدام {n}، موزّعة على مجالات عددها {d}، ولكلٍّ منها محاكاة تفاعلية' },
    countOneDomain: { en: '{n} use cases in one domain, each with an interactive simulation', ar: 'عدد حالات الاستخدام {n}، جميعها في مجال واحد، ولكلٍّ منها محاكاة تفاعلية' },
    countOne: { en: 'One use case, with an interactive simulation', ar: 'حالة استخدام واحدة، ولها محاكاة تفاعلية' },
    ucCount: { en: '{n} use cases', ar: 'عدد الحالات: {n}' },
    ucCountOne: { en: '1 use case', ar: 'حالة استخدام واحدة' },
    useCase: { en: 'Use case {n}', ar: 'حالة الاستخدام {n}' },
    ucPrimary: { en: 'Primary', ar: 'أساسية' },
    ucSupporting: { en: 'Supporting', ar: 'داعمة' },
    decides: { en: 'Who decides', ar: 'صاحب القرار' },
    openDemo: { en: 'Open demonstration', ar: 'افتح العرض التفاعلي' },
    openDomain: { en: 'Open domain', ar: 'افتح المجال' },
    follow: { en: 'Follow {d} across the stages', ar: 'تتبّع {d} عبر المراحل' },
    following: { en: 'Following {d}', ar: 'تتبّع: {d}' },
    stopFollow: { en: 'Stop following', ar: 'إيقاف التتبّع' },
    notHere: { en: '{d} has no use case at this stage.', ar: 'لا توجد حالة استخدام لمجال {d} في هذه المرحلة.' },
    backTo: { en: 'Back to {d}', ar: 'العودة إلى {d}' },
    backToStage: { en: 'Back to lifecycle · stage {n}', ar: 'العودة إلى دورة التحقيق · المرحلة {n}' },
    draftNote: { en: 'Draft for review. The stage mapping is now linked to the developed use cases of all seven domains and is proposed for review with the programme team and subject matter experts.', ar: 'مسودة للمراجعة. أصبح ربط المراحل مرتبطاً بحالات الاستخدام المطوّرة في المجالات السبعة، وهو مقترح للمراجعة مع فريق البرنامج والخبراء المختصين.' },
    domain: { en: 'Domain', ar: 'المجال' },
    none: { en: 'Not involved', ar: 'غير مشارك' }
  };

  return { version: 'FAIN_LIFECYCLE_V2', status: 'draft', ui: UI, stages: STAGES };
});
