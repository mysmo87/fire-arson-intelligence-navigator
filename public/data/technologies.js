'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DISCOVER TECHNOLOGIES (fain.technologies/1)

   One page per technology for the Discover Technologies journey, in the agreed order: what it is,
   how it works (a four-step flow that always ends with a named person reviewing and deciding),
   why it matters to the sector, practical applications, evidence, implementation considerations
   and the use cases whose showcases demonstrate it.

   Evidence rules (checked by test/technologies.test.js):
     - Each evidence entry assesses one application of the technology in the sector. Its grade is
       justified only by the sources it cites, all of them ids in the evidence register
       (data/evidence.js), and its assessment says in plain words what those sources show and
       where they stop (secondary report, law enforcement rather than fire service, policy
       intention rather than deployment).
     - proven: the sources show routine operational use · emerging: pilots, trials, early
       deployments or strong research results · speculative: concepts, policy intentions or
       foresight only · unreviewed: no published evidence has been verified for the portal yet
       (no sources, and the page says so).
     - No adoption statistics, counts, maturity ratings or market figures anywhere. The only
       numbers in the text are years.
     - Applications say what a technology can support, never that it has been adopted.
     - AI informs. People decide: no output is worded as a determination.
     - Organisations are named; products and suppliers never are.

   Status: draft for subject matter expert review of the grades (Phase C gate).
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_TECH = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const grades = {
    proven: { en: 'Proven', ar: 'مثبت عملياً' },
    emerging: { en: 'Emerging', ar: 'ناشئ' },
    speculative: { en: 'Speculative', ar: 'استشرافي' },
    unreviewed: { en: 'No verified evidence yet', ar: 'لا أدلة موثّقة بعد' }
  };

  /* what each grade means, for the legend shown with the evidence */
  const gradeNotes = {
    proven: { en: 'In routine operational use, shown by published evidence.', ar: 'مستخدم تشغيلياً بصورة اعتيادية، وتشهد بذلك أدلة منشورة.' },
    emerging: { en: 'Pilots, trials, early deployments or strong research results.', ar: 'تجارب ومشاريع أولية أو تطبيقات مبكرة أو نتائج بحثية قوية.' },
    speculative: { en: 'Concepts, policy intentions or foresight, not yet in use.', ar: 'مفاهيم أو توجهات سياساتية أو رؤى استشرافية لم تدخل حيّز الاستخدام بعد.' },
    unreviewed: { en: 'No published evidence has been verified for the portal yet.', ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها.' }
  };

  const items = [
    /* ------------------------------------------------------------ 1 */
    { id: 'ai-ml', icon: 'cpu',
      title: { en: 'Artificial intelligence and machine learning', ar: 'الذكاء الاصطناعي وتعلّم الآلة' },
      short: { en: 'Systems that learn patterns from past data and offer indications for people to weigh.', ar: 'أنظمة تتعلم الأنماط من البيانات السابقة وتقدّم مؤشرات يزنها المختصون.' },
      what: { en: 'Machine learning finds patterns in past records, images or readings and uses them to flag, rank or suggest. It underpins most of the other technologies on this portal. Its outputs are probabilities and indications, never findings.',
        ar: 'يستخلص تعلّم الآلة الأنماط من السجلات أو الصور أو القراءات السابقة، ويوظّفها في التنبيه أو الترتيب أو الاقتراح، وهو الأساس الذي تقوم عليه معظم التقنيات الأخرى في هذه البوابة. ومخرجاته احتمالات ومؤشرات، وليست نتائج قاطعة.' },
      how: [
        { en: 'Historical records are prepared, labelled and checked for gaps and bias.', ar: 'تُهيّأ السجلات التاريخية وتُصنَّف وتُفحص بحثاً عن الثغرات ومواطن التحيز.' },
        { en: 'A model learns the patterns and is tested on cases it has not seen.', ar: 'يتعلم النموذج الأنماط، ثم يُختبر على حالات لم يطّلع عليها من قبل.' },
        { en: 'On new data, it flags or ranks items and shows the reasons.', ar: 'ينبّه النموذج إلى العناصر في البيانات الجديدة أو يرتّبها، ويبيّن الأسباب.' },
        { en: 'The investigator or analyst reviews each indication and decides what, if anything, to act on.', ar: 'يراجع المحقق أو المحلل كل مؤشر، ويقرر ما إذا كان يستدعي إجراءً وما هو.' }
      ],
      relevance: { en: 'Across firefighting, fire investigation, forensic science and emergency response, services hold years of incident, inspection and case records that few people have time to compare. Machine learning can surface patterns across them, provided the data is sound and every indication is checked by a qualified person.',
        ar: 'تحتفظ جهات مكافحة الحرائق والتحقيق فيها والعلوم الجنائية والاستجابة للطوارئ بسجلات ممتدة لسنوات عن الحوادث وأعمال التفتيش والقضايا، قلّما يتسع الوقت لمقارنتها. ويستطيع تعلّم الآلة إبراز الأنماط الكامنة فيها، شريطة سلامة البيانات وتحقّق شخص مؤهل من كل مؤشر.' },
      applications: [
        { en: 'Suggesting possible incident series for an analyst to review', ar: 'اقتراح سلاسل حوادث محتملة ليراجعها المحلل' },
        { en: 'Highlighting relevant items within large digital extractions', ar: 'إبراز العناصر ذات الصلة ضمن المستخرجات الرقمية الكبيرة' },
        { en: 'Improving forecasts of fire weather, fire occurrence and smoke', ar: 'تحسين التنبؤ بطقس الحرائق واحتمالات نشوبها وانتشار دخانها' },
        { en: 'Flagging claims, records or readings that may warrant a closer look', ar: 'التنبيه إلى المطالبات أو السجلات أو القراءات التي قد تستدعي تدقيقاً أكبر' }
      ],
      evidence: [
        { id: 'forecasting', grade: 'emerging', sources: ['ev-wmo-smoke'],
          application: { en: 'Forecasting fire occurrence, emissions and smoke', ar: 'التنبؤ بنشوب الحرائق وانبعاثاتها وانتشار دخانها' },
          assessment: { en: 'The WMO reports research initiatives that combine artificial intelligence with atmospheric chemistry and fire behaviour modelling to improve these forecasts. This is research in the meteorological community, not an operational fire service tool.',
            ar: 'تشير المنظمة العالمية للأرصاد الجوية إلى مبادرات بحثية تجمع بين الذكاء الاصطناعي وكيمياء الغلاف الجوي ونمذجة سلوك الحريق لتحسين هذه التنبؤات. وهو عمل بحثي في أوساط الأرصاد الجوية، وليس أداة تشغيلية لدى أجهزة الدفاع المدني.' } },
        { id: 'rescue-alerts', grade: 'emerging', sources: ['ev-hk-rescue'],
          application: { en: 'Detecting danger from phone data and alerting the emergency centre', ar: 'رصد الخطر من بيانات الهاتف وتنبيه مركز الطوارئ' },
          assessment: { en: 'The Hong Kong Police Force rescue app is reported to use AI on weather, speed and elevation data to detect danger and alert the emergency centre. It is one service’s deployment, reported in a secondary newsletter that does not authenticate its contents, and it concerns rescue rather than fire.',
            ar: 'تفيد التقارير بأن تطبيق الإنقاذ لدى شرطة هونغ كونغ يوظّف الذكاء الاصطناعي في تحليل بيانات الطقس والسرعة والارتفاع لرصد الخطر وتنبيه مركز الطوارئ. وهو تطبيق لدى جهة واحدة، ورد في نشرة ثانوية لا تتحقق من صحة محتواها، ويتعلق بالإنقاذ لا بالحرائق.' } },
        { id: 'legal-guidance', grade: 'emerging', sources: ['ev-india-legal'],
          application: { en: 'Giving investigators legal and procedural guidance from a brief case description', ar: 'تزويد المحققين بالإرشاد القانوني والإجرائي انطلاقاً من وصف موجز للقضية' },
          assessment: { en: 'Birbhum District Police in India are reported to use an app built on an in-house AI model that returns applicable legal sections and procedures, deployed across several police units. It is a district-level police deployment reported in a secondary newsletter, and it concerns police procedure rather than fire investigation.',
            ar: 'تفيد التقارير بأن شرطة مقاطعة بيربهوم في الهند تستخدم تطبيقاً مبنياً على نموذج ذكاء اصطناعي داخلي يعرض المواد القانونية والإجراءات الواجبة التطبيق، ويعمل في عدد من الوحدات الشرطية. وهو تطبيق على مستوى مقاطعة، ورد في نشرة ثانوية، ويتعلق بالإجراءات الشرطية لا بالتحقيق في الحرائق.' } },
        { id: 'incident-patterns', grade: 'unreviewed', sources: [],
          application: { en: 'Finding patterns across fire incident and investigation records', ar: 'استخلاص الأنماط من سجلات حوادث الحريق والتحقيقات' },
          assessment: { en: 'No published evidence of this application in fire services or fire investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن هذا التطبيق لدى أجهزة الدفاع المدني أو في التحقيق في الحرائق.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Models learn from what was recorded, so gaps, errors and uneven recording practice carry into every indication.', ar: 'تتعلم النماذج مما سُجّل فعلاً، فتنتقل الثغرات والأخطاء وتفاوت ممارسات التسجيل إلى كل مؤشر.' } },
        { area: 'skills', text: { en: 'Staff need to understand what an indication means, how certain it is and when to set it aside.', ar: 'يحتاج العاملون إلى فهم دلالة المؤشر ودرجة اليقين فيه ومتى ينبغي استبعاده.' } },
        { area: 'governance', text: { en: 'Bias testing before use, documentation throughout the model’s life and a named owner keep each model accountable.', ar: 'اختبار التحيز قبل الاستخدام، والتوثيق طوال دورة حياة النموذج، وتحديد مسؤول باسمه، تضمن خضوع كل نموذج للمساءلة.' } },
        { area: 'legal', text: { en: 'Data protection, disclosure duties and AI regulation in each jurisdiction shape what a model may use and how its output is recorded.', ar: 'تحدد قواعد حماية البيانات وواجبات الإفصاح وتنظيمات الذكاء الاصطناعي في كل نطاق قضائي ما يجوز للنموذج استخدامه وكيفية تسجيل مخرجاته.' } },
        { area: 'integration', text: { en: 'Indications must appear inside existing case and incident systems, with the source of each one traceable.', ar: 'ينبغي أن تظهر المؤشرات داخل أنظمة القضايا والحوادث القائمة، مع إمكانية تتبّع مصدر كل منها.' } }
      ],
      useCases: [
        { domain: 'arson-intelligence', uc: 'linkage' }, { domain: 'arson-intelligence', uc: 'integration' },
        { domain: 'digital-forensics', uc: 'device' }, { domain: 'insurance-fraud', uc: 'motive' },
        { domain: 'prevention-risk', uc: 'predictive' }
      ] },

    /* ------------------------------------------------------------ 2 */
    { id: 'genai', icon: 'spark',
      title: { en: 'Generative AI', ar: 'الذكاء الاصطناعي التوليدي' },
      short: { en: 'Models that draft text, summaries and translations from source material, for a person to check.', ar: 'نماذج تصوغ النصوص والملخصات والترجمات انطلاقاً من المواد المصدرية، ليتحقق منها المختص.' },
      what: { en: 'Generative AI produces new text, and sometimes images or audio, from what it is given. In an investigation it can turn long transcripts and records into drafts that cite their sources. Its drafts can be fluent and wrong, so a person checks every line against the record.',
        ar: 'يُنتج الذكاء الاصطناعي التوليدي نصوصاً جديدة، وأحياناً صوراً أو مقاطع صوتية، انطلاقاً مما يُقدَّم إليه. وفي التحقيق، يمكنه تحويل المحاضر والسجلات المطوّلة إلى مسودات تُحيل إلى مصادرها. غير أن مسوداته قد تأتي سلسة الصياغة وخاطئة المضمون، لذا يراجع المختص كل سطر منها مقابل السجل.' },
      how: [
        { en: 'Source material is selected: a transcript, statements or records within the case.', ar: 'تُحدَّد المواد المصدرية: محضر مقابلة أو إفادات أو سجلات من ملف القضية.' },
        { en: 'The model drafts a summary, section or translation from that material only.', ar: 'يصوغ النموذج ملخصاً أو قسماً أو ترجمة استناداً إلى تلك المواد وحدها.' },
        { en: 'Each sentence is linked to the passage it came from, and the draft is labelled as AI-assisted.', ar: 'تُربط كل عبارة بالمقطع الذي استُمدّت منه، وتُوسم المسودة بأنها أُعدّت بمساعدة الذكاء الاصطناعي.' },
        { en: 'The investigator checks every line against the source, corrects it, and approves or rejects the draft.', ar: 'يتحقق المحقق من كل سطر مقابل المصدر ويصحّحه، ثم يعتمد المسودة أو يرفضها.' }
      ],
      relevance: { en: 'Investigators, incident commanders and forensic specialists spend long hours transcribing, summarising, translating and restating facts in reports. Generative AI can shorten that work, but in a case file a fluent error is worse than a gap, so labelling, retained drafts and human approval matter as much as speed.',
        ar: 'يقضي المحققون وقادة الحوادث والمختصون الجنائيون ساعات طويلة في تفريغ المحاضر وتلخيصها وترجمتها وإعادة صياغة الوقائع في التقارير. ويستطيع الذكاء الاصطناعي التوليدي اختصار هذا الجهد، لكن الخطأ المصاغ بإتقان في ملف القضية أخطر من الثغرة الظاهرة، لذا فإن وسم المحتوى والاحتفاظ بالمسودات والاعتماد البشري لا تقل أهمية عن السرعة.' },
      applications: [
        { en: 'Summarising interview transcripts and witness statements, with citations to the source', ar: 'تلخيص محاضر المقابلات وإفادات الشهود مع الإحالة إلى المصدر' },
        { en: 'Drafting report sections from recorded decisions, for approval', ar: 'صياغة أقسام التقارير من القرارات المسجّلة تمهيداً لاعتمادها' },
        { en: 'Preparing draft translations of statements for a qualified translator to check', ar: 'إعداد مسودات ترجمة للإفادات يراجعها مترجم مؤهل' },
        { en: 'Drafting plain-language briefings from technical reports for decision-makers', ar: 'صياغة إحاطات مبسّطة لمتخذي القرار انطلاقاً من التقارير الفنية' }
      ],
      evidence: [
        { id: 'statements', grade: 'emerging', sources: ['ev-mongolia-ai'],
          application: { en: 'Transcribing interviews and preparing statements for signature', ar: 'تفريغ المقابلات نصياً وإعداد الإفادات للتوقيع' },
          assessment: { en: 'The National Police Agency of Mongolia is reported to have launched an AI system that transcribes interviews and produces documents for signature. It is a single police deployment reported in a secondary newsletter, and the report describes transcription and document preparation rather than generative drafting as such.',
            ar: 'تفيد التقارير بأن وكالة الشرطة الوطنية في منغوليا أطلقت نظام ذكاء اصطناعي يفرّغ المقابلات نصياً ويُعدّ المستندات للتوقيع. وهو تطبيق لدى جهة شرطية واحدة، ورد في نشرة ثانوية، ويصف التفريغ النصي وإعداد المستندات أكثر مما يصف الصياغة التوليدية بحد ذاتها.' } },
        { id: 'reports', grade: 'emerging', sources: ['ev-ca-sb524'],
          application: { en: 'Drafting police reports with AI assistance', ar: 'صياغة تقارير الشرطة بمساعدة الذكاء الاصطناعي' },
          assessment: { en: 'A California law requires police reports written with AI assistance to be clearly labelled and the original AI draft to be kept, which shows that such drafting is in use in US policing and is now regulated. The report is secondary and concerns police rather than fire services.',
            ar: 'يشترط قانون في ولاية كاليفورنيا وسم تقارير الشرطة المكتوبة بمساعدة الذكاء الاصطناعي بوضوح والاحتفاظ بالمسودة الأصلية، ما يدل على أن هذه الصياغة مستخدمة في العمل الشرطي الأمريكي وباتت خاضعة للتنظيم. والمصدر ثانوي، ويتعلق بالشرطة لا بأجهزة الدفاع المدني.' } },
        { id: 'translation', grade: 'unreviewed', sources: [],
          application: { en: 'Summarising and translating statements and case material', ar: 'تلخيص الإفادات ومواد القضية وترجمتها' },
          assessment: { en: 'No published evidence of AI summaries or translations of statements in fire investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن الملخصات أو الترجمات المعدّة بالذكاء الاصطناعي للإفادات في التحقيق في الحرائق.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Only material within the case and its legal authority should be given to the model, and the model version used should be recorded.', ar: 'لا يُقدَّم إلى النموذج إلا ما يقع ضمن القضية وسندها القانوني، مع تسجيل إصدار النموذج المستخدم.' } },
        { area: 'skills', text: { en: 'Reviewers need to check each sentence against its source rather than judge a draft by its fluency.', ar: 'على المراجعين التحقق من كل عبارة مقابل مصدرها، لا الحكم على المسودة بسلاسة صياغتها.' } },
        { area: 'governance', text: { en: 'AI-assisted text should be labelled, with the original draft and the reviewer’s changes kept, as some jurisdictions now require.', ar: 'ينبغي وسم النصوص المعدّة بمساعدة الذكاء الاصطناعي، والاحتفاظ بالمسودة الأصلية وتعديلات المراجع، كما تشترط بعض الجهات التشريعية حالياً.' } },
        { area: 'legal', text: { en: 'Disclosure rules may require the original draft and the material it drew on to be available to the defence.', ar: 'قد تقتضي قواعد الإفصاح إتاحة المسودة الأصلية والمواد التي استندت إليها لهيئة الدفاع.' } },
        { area: 'integration', text: { en: 'Drafts belong in the case file with their sources linked, inside the service’s controlled systems.', ar: 'مكان المسودات ملف القضية مع ربطها بمصادرها، داخل الأنظمة الخاضعة لرقابة الجهة.' } }
      ],
      useCases: [
        { domain: 'ai-agentic', uc: 'statements' }, { domain: 'ai-agentic', uc: 'reporting' }
      ] },

    /* ------------------------------------------------------------ 3 */
    { id: 'agentic', icon: 'agent',
      title: { en: 'Agentic AI', ar: 'الذكاء الاصطناعي الوكيلي' },
      short: { en: 'AI that plans and carries out a sequence of approved tasks, stopping at each decision point.', ar: 'ذكاء اصطناعي يخطط لسلسلة من المهام المعتمدة وينفذها، ويتوقف عند كل نقطة قرار.' },
      what: { en: 'Agentic AI breaks a goal into steps, chooses tools such as a search or a cross-check, and works through them. In an investigation, every step would name its data scope and run only once approved. It proposes and carries out work within set limits; it does not decide.',
        ar: 'يجزّئ الذكاء الاصطناعي الوكيلي الهدف إلى خطوات، ويختار لها الأدوات المناسبة كالبحث أو المطابقة، ثم ينفذها تباعاً. وفي التحقيق، تُحدَّد لكل خطوة البيانات المسموح بها، ولا تُنفَّذ إلا بعد اعتمادها. فهو يقترح العمل وينجزه ضمن حدود مرسومة، ولا يتخذ القرار.' },
      how: [
        { en: 'The investigator sets the goal and the limits: data in scope, tools allowed, nobody contacted outside the service.', ar: 'يحدد المحقق الهدف والضوابط: البيانات المشمولة، والأدوات المسموح بها، وعدم التواصل مع أي طرف خارج الجهة.' },
        { en: 'The agent proposes a plan of steps, each with its tool, its data and its risk.', ar: 'يقترح الوكيل خطة من خطوات، لكل منها أداتها وبياناتها ودرجة مخاطرها.' },
        { en: 'Approved steps run, and each result is logged with its source.', ar: 'تُنفَّذ الخطوات المعتمدة، ويُسجَّل كل ناتج مع مصدره.' },
        { en: 'The investigator reviews each result, records or sets it aside, and can stop the plan at any time.', ar: 'يراجع المحقق كل ناتج فيعتمده أو يستبعده، ويملك إيقاف الخطة في أي لحظة.' }
      ],
      relevance: { en: 'In fire investigation and emergency management, much time goes on routine follow-up: requesting records, cross-checking documents and chasing missing items. Agents could take on that work, but autonomy in a criminal or regulatory investigation raises questions of control, scope and accountability that must be settled before any use.',
        ar: 'يستهلك العمل الروتيني للمتابعة جزءاً كبيراً من الوقت في التحقيق في الحرائق وإدارة الطوارئ: طلب السجلات ومطابقة المستندات وملاحقة النواقص. ويمكن للوكلاء الأذكياء تولّي هذا العمل، غير أن الاستقلالية في تحقيق جنائي أو تنظيمي تثير مسائل تتعلق بالسيطرة والنطاق والمساءلة يجب حسمها قبل أي استخدام.' },
      applications: [
        { en: 'Proposing follow-up task plans for the investigator to approve step by step', ar: 'اقتراح خطط مهام المتابعة ليعتمدها المحقق خطوة بخطوة' },
        { en: 'Cross-checking a case file against the required procedure and flagging gaps', ar: 'مطابقة ملف القضية مع الإجراء المعتمد والتنبيه إلى النواقص' },
        { en: 'Checking custody records for breaks, mismatches and missing signatures', ar: 'فحص سجلات الحيازة بحثاً عن الانقطاعات وعدم التطابق والتواقيع الناقصة' },
        { en: 'Gathering approved records from several systems into one working view', ar: 'جمع السجلات المعتمدة من أنظمة متعددة في عرض عمل واحد' }
      ],
      evidence: [
        { id: 'task-plans', grade: 'unreviewed', sources: [],
          application: { en: 'Planning and running routine investigative tasks, with approval at each step', ar: 'تخطيط المهام التحقيقية الروتينية وتنفيذها مع الاعتماد عند كل خطوة' },
          assessment: { en: 'No published evidence of agentic AI in fire or criminal investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن استخدام الذكاء الاصطناعي الوكيلي في التحقيقات الجنائية أو في الحرائق.' } },
        { id: 'file-checks', grade: 'unreviewed', sources: [],
          application: { en: 'Cross-checking case files and custody records', ar: 'مطابقة ملفات القضايا وسجلات الحيازة' },
          assessment: { en: 'No published evidence of agents reviewing case files or custody records has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن مراجعة الوكلاء الأذكياء لملفات القضايا أو سجلات الحيازة.' } },
        { id: 'autonomy', grade: 'speculative', sources: ['ev-europol-unmanned'],
          application: { en: 'Robots and unmanned systems acting with greater autonomy', ar: 'روبوتات وأنظمة غير مأهولة تعمل باستقلالية أكبر' },
          assessment: { en: 'Europol foresight expects AI to drive the next wave of robotics in law enforcement. It is a forward view of autonomous machines in policing, not evidence of agentic software in investigations.',
            ar: 'يتوقع تقرير استشرافي ليوروبول أن يقود الذكاء الاصطناعي الموجة التالية من الروبوتات في إنفاذ القانون. وهي رؤية مستقبلية للآلات المستقلة في العمل الشرطي، وليست دليلاً على استخدام برمجيات وكيلية في التحقيقات.' } }
      ],
      considerations: [
        { area: 'governance', text: { en: 'Each agent needs a declared scope, a named owner, a full action log and a way to stop it at once.', ar: 'يحتاج كل وكيل إلى نطاق معلن، ومسؤول محدد بالاسم، وسجل كامل لإجراءاته، ووسيلة لإيقافه فوراً.' } },
        { area: 'legal', text: { en: 'Actions taken on a service’s behalf, such as requesting records, need legal authority and must remain attributable to a person.', ar: 'الإجراءات المتخذة باسم الجهة، كطلب السجلات، تتطلب سنداً قانونياً ويجب أن تبقى منسوبة إلى شخص بعينه.' } },
        { area: 'data', text: { en: 'Access should be limited to the case and the tools approved for it, with nothing sent outside the service.', ar: 'يُقصر الوصول على القضية والأدوات المعتمدة لها، دون إرسال أي بيانات خارج الجهة.' } },
        { area: 'skills', text: { en: 'Investigators need to judge proposed plans, not only results, and to recognise when to stop an agent.', ar: 'يحتاج المحققون إلى تقييم الخطط المقترحة لا النواتج فحسب، وإلى إدراك متى ينبغي إيقاف الوكيل.' } },
        { area: 'integration', text: { en: 'Agents depend on reliable, permission-controlled connections to case, evidence and records systems.', ar: 'يعتمد الوكلاء على روابط موثوقة ومضبوطة الصلاحيات مع أنظمة القضايا والأدلة والسجلات.' } }
      ],
      useCases: [
        { domain: 'ai-agentic', uc: 'assistant' }, { domain: 'ai-agentic', uc: 'review' }, { domain: 'ai-agentic', uc: 'custody' }
      ] },

    /* ------------------------------------------------------------ 4 */
    { id: 'rag', icon: 'openbook',
      title: { en: 'Retrieval-augmented generation (RAG)', ar: 'التوليد المعزّز بالاسترجاع (RAG)' },
      short: { en: 'Answers drawn only from approved documents, each with a citation a person can check.', ar: 'إجابات مستمدة حصراً من وثائق معتمدة، ولكل منها إحالة يمكن للمختص التحقق منها.' },
      what: { en: 'Retrieval-augmented generation first searches an approved collection, such as procedures, standards or the case file, then drafts an answer from the passages it found. Each statement points back to its source, so it can be checked. When the collection holds no answer, a well-designed system says so.',
        ar: 'يبحث التوليد المعزّز بالاسترجاع أولاً في مجموعة وثائق معتمدة، كالإجراءات أو المعايير أو ملف القضية، ثم يصوغ الإجابة من المقاطع التي عثر عليها. وتُحيل كل عبارة إلى مصدرها ليتسنى التحقق منها. وحين لا تتضمن المجموعة إجابة، يصرّح النظام المصمم جيداً بذلك.' },
      how: [
        { en: 'A governed collection is defined: approved documents, each with an owner, a version and a review date.', ar: 'تُحدَّد مجموعة وثائق خاضعة للحوكمة: وثائق معتمدة لكل منها مسؤول وإصدار وتاريخ مراجعة.' },
        { en: 'A question retrieves the most relevant passages from that collection only.', ar: 'يستدعي السؤال أكثر المقاطع صلة من تلك المجموعة وحدها.' },
        { en: 'An answer is drafted from those passages, citing each one and its version.', ar: 'تُصاغ الإجابة من تلك المقاطع مع الإحالة إلى كل منها وإلى إصداره.' },
        { en: 'The investigator reads the cited passages and decides whether to rely on the answer.', ar: 'يقرأ المحقق المقاطع المُحال إليها، ويقرر ما إذا كان يعتمد على الإجابة.' }
      ],
      relevance: { en: 'Procedures, standards, legal guidance and lessons from past fires exist in many versions across a service. RAG can help an investigator, fire officer or forensic specialist find the governing passage quickly, as long as the collection is controlled and out-of-date guidance is excluded.',
        ar: 'تتعدد إصدارات الإجراءات والمعايير والإرشادات القانونية والدروس المستفادة من الحرائق السابقة داخل الجهة الواحدة. ويمكن لتقنية التوليد المعزّز بالاسترجاع أن تساعد المحقق أو ضابط الإطفاء أو المختص الجنائي على الوصول سريعاً إلى النص الحاكم، ما دامت المجموعة خاضعة للرقابة والإرشادات المتقادمة مستبعدة منها.' },
      applications: [
        { en: 'Finding the applicable passage of a procedure or standard, with its version', ar: 'الوصول إلى النص المنطبق من الإجراء أو المعيار مع بيان إصداره' },
        { en: 'Answering questions about a case file, with links to the source documents', ar: 'الإجابة عن الأسئلة المتعلقة بملف القضية مع الإحالة إلى المستندات المصدرية' },
        { en: 'Surfacing lessons from past incident reviews for a new investigation', ar: 'استحضار الدروس المستفادة من مراجعات الحوادث السابقة لخدمة تحقيق جديد' },
        { en: 'Grounding summaries of statements in the passages they draw on', ar: 'ربط ملخصات الإفادات بالمقاطع التي استندت إليها' }
      ],
      evidence: [
        { id: 'guidance', grade: 'unreviewed', sources: [],
          application: { en: 'Answering questions from approved procedures and standards, with citations', ar: 'الإجابة عن الأسئلة من الإجراءات والمعايير المعتمدة مع الإحالة إليها' },
          assessment: { en: 'No published evidence of retrieval-augmented generation in fire services or fire investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن استخدام التوليد المعزّز بالاسترجاع لدى أجهزة الدفاع المدني أو في التحقيق في الحرائق.' } },
        { id: 'case-files', grade: 'unreviewed', sources: [],
          application: { en: 'Searching case files and past investigations', ar: 'البحث في ملفات القضايا والتحقيقات السابقة' },
          assessment: { en: 'No published evidence of this application in investigation services has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن هذا التطبيق لدى الجهات التحقيقية.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Answers are only as current as the collection: expired, draft and unreviewed documents must be excluded.', ar: 'لا تكون الإجابات أحدث من المجموعة التي تستند إليها، لذا تُستبعد الوثائق المنتهية والمسودات وغير المراجَعة.' } },
        { area: 'governance', text: { en: 'A knowledge owner approves what enters the collection and when each document is reviewed.', ar: 'يعتمد مسؤول المعرفة ما يدخل المجموعة ومواعيد مراجعة كل وثيقة.' } },
        { area: 'legal', text: { en: 'Published standards carry copyright and licence terms that limit how they may be held and quoted.', ar: 'تخضع المعايير المنشورة لحقوق النشر وشروط الترخيص التي تقيّد طريقة حفظها والاقتباس منها.' } },
        { area: 'skills', text: { en: 'Users need the habit of opening the cited passage rather than trusting the summary.', ar: 'ينبغي أن يعتاد المستخدمون فتح المقطع المُحال إليه بدلاً من الاكتفاء بالملخص.' } },
        { area: 'integration', text: { en: 'Access controls must follow the documents, so that nobody is shown material they are not entitled to see.', ar: 'يجب أن تلازم ضوابط الوصول الوثائق، فلا يُعرض على أحد ما لا يحق له الاطلاع عليه.' } }
      ],
      useCases: [
        { domain: 'ai-agentic', uc: 'knowledge' }, { domain: 'ai-agentic', uc: 'statements' }
      ] },

    /* ------------------------------------------------------------ 5 */
    { id: 'predictive', icon: 'data',
      title: { en: 'Predictive analytics', ar: 'التحليلات التنبؤية' },
      short: { en: 'Estimates of where and when fire risk or demand is likely to be higher, with the drivers shown.', ar: 'تقديرات للأماكن والأوقات التي يُرجَّح أن ترتفع فيها مخاطر الحريق أو الطلب على الخدمة، مع إظهار العوامل المؤثرة.' },
      what: { en: 'Predictive analytics uses past incidents, inspections, weather and building data to estimate relative risk or likely demand. Good models show the factors behind each estimate and how well past estimates matched what happened. An estimate guides attention; it does not predict a fire in a given building.',
        ar: 'توظّف التحليلات التنبؤية بيانات الحوادث السابقة وأعمال التفتيش والطقس والمباني لتقدير المخاطر النسبية أو الطلب المتوقع. وتُظهر النماذج الجيدة العوامل الكامنة وراء كل تقدير، ومدى تطابق التقديرات السابقة مع ما حدث فعلاً. فالتقدير يوجّه الاهتمام، ولا يتنبأ بوقوع حريق في مبنى بعينه.' },
      how: [
        { en: 'Incident, inspection, building and weather records are combined and checked for gaps.', ar: 'تُدمج سجلات الحوادث والتفتيش والمباني والطقس، وتُفحص بحثاً عن الثغرات.' },
        { en: 'A model estimates relative risk or demand and is checked against what actually happened.', ar: 'يقدّر النموذج المخاطر النسبية أو الطلب، ويُقارن بما حدث فعلاً.' },
        { en: 'Results are shown with their drivers, their uncertainty and the age of the data.', ar: 'تُعرض النتائج مع عواملها المؤثرة ودرجة عدم اليقين فيها وتاريخ بياناتها.' },
        { en: 'The planner or commander reviews the estimates and decides where effort goes, with a recorded reason.', ar: 'يراجع المخطط أو القائد التقديرات، ويقرر وجهة الجهود مع تسجيل المبررات.' }
      ],
      relevance: { en: 'Prevention teams, fire officers and emergency planners must decide where inspections, campaigns and resources go, often on habit or the memory of the last serious fire. Predictive analytics can make those choices more consistent and explainable, provided the risk of reinforcing past recording patterns is managed.',
        ar: 'على فرق الوقاية وضباط الإطفاء ومخططي الطوارئ أن يقرروا وجهة أعمال التفتيش والحملات والموارد، وكثيراً ما يحكم ذلك العادةُ أو ذكرى آخر حريق كبير. ويمكن للتحليلات التنبؤية أن تجعل هذه الخيارات أكثر اتساقاً وقابلية للتفسير، شريطة إدارة خطر ترسيخ أنماط التسجيل السابقة.' },
      applications: [
        { en: 'Prioritising fire safety inspections by recorded risk factors', ar: 'ترتيب أولويات تفتيش السلامة من الحرائق وفق عوامل الخطر المسجّلة' },
        { en: 'Estimating wildfire risk to direct prevention and preparedness', ar: 'تقدير مخاطر حرائق الغابات لتوجيه أعمال الوقاية والاستعداد' },
        { en: 'Forecasting smoke dispersion to inform public health warnings', ar: 'التنبؤ بانتشار الدخان لدعم التحذيرات الصحية للجمهور' },
        { en: 'Estimating cover and travel times while appliances are committed', ar: 'تقدير التغطية وأزمنة الوصول أثناء انشغال الآليات' },
        { en: 'Planning prevention campaigns from historical incident patterns', ar: 'تخطيط حملات الوقاية استناداً إلى أنماط الحوادث السابقة' }
      ],
      evidence: [
        { id: 'smoke', grade: 'proven', sources: ['ev-wmo-smoke'],
          application: { en: 'Forecasting wildfire smoke for air quality and health advisories', ar: 'التنبؤ بدخان حرائق الغابات لأغراض تحذيرات جودة الهواء والصحة' },
          assessment: { en: 'The WMO describes smoke dispersion forecasting delivered through its warning and advisory system, with regional centres formally recognised, which indicates routine operational services. These are meteorological forecasts for public health, not fire service risk analytics.',
            ar: 'تصف المنظمة العالمية للأرصاد الجوية التنبؤ بانتشار الدخان عبر منظومتها للإنذار والاستشارات، بمراكز إقليمية معترف بها رسمياً، ما يدل على خدمات تشغيلية اعتيادية. وهي تنبؤات جوية لخدمة الصحة العامة، وليست تحليلات لمخاطر الحريق لدى أجهزة الدفاع المدني.' } },
        { id: 'wildfire-risk', grade: 'emerging', sources: ['ev-eu-com330'],
          application: { en: 'Standardised wildfire risk assessment and modelling', ar: 'تقييم مخاطر حرائق الغابات ونمذجتها وفق منهجية موحدة' },
          assessment: { en: 'The European Commission reports that it already supports Member States in developing wildfire risk assessment methods, and commits to standardised pan-European risk modelling by 2027. This is method development and a policy commitment rather than routine use, and it concerns wildfire, not buildings.',
            ar: 'تفيد المفوضية الأوروبية بأنها تدعم الدول الأعضاء حالياً في تطوير منهجيات تقييم مخاطر حرائق الغابات، وتلتزم بنمذجة موحدة للمخاطر على المستوى الأوروبي بحلول عام 2027. وهذا تطوير للمنهجيات والتزام سياساتي لا استخدام اعتيادي، ويخص حرائق الغابات لا المباني.' } },
        { id: 'fire-behaviour', grade: 'speculative', sources: ['ev-eu-factsheet', 'ev-eu-com330'],
          application: { en: 'AI modelling of fire behaviour during emergencies', ar: 'نمذجة سلوك الحريق بالذكاء الاصطناعي أثناء حالات الطوارئ' },
          assessment: { en: 'The EU wildfire factsheet and Communication list AI fire behaviour modelling and AI-assisted decision support tools among their measures. They describe intended measures rather than tools in operational use.',
            ar: 'تُدرج النشرة التعريفية والبلاغ الأوروبيان بشأن حرائق الغابات نمذجة سلوك الحريق بالذكاء الاصطناعي وأدوات دعم القرار المعززة به ضمن الإجراءات المقررة. وهي إجراءات مزمعة، لا أدوات قيد الاستخدام التشغيلي.' } },
        { id: 'inspections', grade: 'unreviewed', sources: [],
          application: { en: 'Prioritising building fire safety inspections by estimated risk', ar: 'ترتيب أولويات تفتيش السلامة في المباني وفق المخاطر المقدّرة' },
          assessment: { en: 'No published evidence of predictive inspection targeting in fire services has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن توجيه أعمال التفتيش بالتحليلات التنبؤية لدى أجهزة الدفاع المدني.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Estimates learn from where incidents were recorded and inspections took place, which can differ from where risk lies.', ar: 'تتعلم التقديرات من أماكن تسجيل الحوادث وإجراء أعمال التفتيش، وقد تختلف هذه عن مواطن الخطر الفعلية.' } },
        { area: 'governance', text: { en: 'Predictive models can reinforce past patterns through feedback loops, so fairness checks and regular recalibration are needed.', ar: 'قد ترسّخ النماذج التنبؤية الأنماط السابقة عبر حلقات التغذية الراجعة، لذا يلزم فحص الإنصاف وإعادة المعايرة بانتظام.' } },
        { area: 'skills', text: { en: 'Planners need to read calibration and uncertainty, and to override an estimate with a recorded reason.', ar: 'يحتاج المخططون إلى قراءة المعايرة ودرجة عدم اليقين، وإلى تجاوز التقدير مع تسجيل المبررات.' } },
        { area: 'legal', text: { en: 'Using personal or occupancy data to target inspections needs a lawful basis and must be explainable to those affected.', ar: 'استخدام البيانات الشخصية أو بيانات الإشغال لتوجيه التفتيش يتطلب أساساً قانونياً، ويجب أن يكون قابلاً للتفسير للمعنيين.' } },
        { area: 'integration', text: { en: 'Estimates must reach inspection, prevention and mobilising systems with the date of their data shown.', ar: 'ينبغي أن تصل التقديرات إلى أنظمة التفتيش والوقاية والتوجيه الميداني مع بيان تاريخ بياناتها.' } }
      ],
      useCases: [
        { domain: 'prevention-risk', uc: 'predictive' }, { domain: 'prevention-risk', uc: 'profile' },
        { domain: 'prevention-risk', uc: 'prioritise' }, { domain: 'emergency-response', uc: 'resources' }
      ] },

    /* ------------------------------------------------------------ 6 */
    { id: 'cv', icon: 'camera',
      title: { en: 'Computer vision', ar: 'الرؤية الحاسوبية' },
      short: { en: 'Software that detects objects, smoke, heat and movement in images and video, for an analyst to confirm.', ar: 'برمجيات ترصد الأجسام والدخان والحرارة والحركة في الصور ومقاطع الفيديو، ليتحقق منها المحلل.' },
      what: { en: 'Computer vision analyses images and video to detect and track objects, people, vehicles, smoke or heat. It can work through hours of footage or large sets of scene images quickly. Its detections vary with light, angle and resolution, so each one is an indication to confirm.',
        ar: 'تحلل الرؤية الحاسوبية الصور ومقاطع الفيديو لرصد الأجسام والأشخاص والمركبات والدخان والحرارة وتتبّعها. ويمكنها معالجة ساعات من التسجيلات أو مجموعات كبيرة من صور المسرح بسرعة. وتتفاوت دقة رصدها بحسب الإضاءة وزاوية التصوير ودرجة الوضوح، لذا يبقى كل رصد مؤشراً يحتاج إلى تأكيد.' },
      how: [
        { en: 'Images or video are collected with their source, time and integrity recorded.', ar: 'تُجمع الصور أو مقاطع الفيديو مع تسجيل مصدرها ووقتها وسلامتها.' },
        { en: 'Models detect and track objects, smoke, heat or movement in each frame.', ar: 'ترصد النماذج الأجسام أو الدخان أو الحرارة أو الحركة في كل إطار وتتتبّعها.' },
        { en: 'Detections are shown with their confidence and image quality, linked to the frame.', ar: 'تُعرض نتائج الرصد مع درجة الثقة وجودة الصورة، مربوطة بالإطار المعني.' },
        { en: 'The analyst or investigator confirms, rejects or marks each detection as inconclusive.', ar: 'يؤكد المحلل أو المحقق كل رصد أو يرفضه أو يصنّفه غير حاسم.' }
      ],
      relevance: { en: 'CCTV, body-worn and drone footage, thermal imaging and scene photography now arrive in volumes no team can watch in full. Computer vision can direct attention to the moments and areas that matter in fire scene examination, CCTV review and incident monitoring, provided its limits in poor light and low resolution are respected.',
        ar: 'تتدفق تسجيلات كاميرات المراقبة والكاميرات المحمولة على البدن والطائرات المسيّرة والتصوير الحراري وصور المسرح بكميات تفوق قدرة أي فريق على مشاهدتها كاملة. ويمكن للرؤية الحاسوبية توجيه الانتباه إلى اللحظات والمواضع المهمة في فحص مسرح الحريق ومراجعة التسجيلات ورصد الحوادث، مع مراعاة حدودها في الإضاءة الضعيفة ودرجات الوضوح المتدنية.' },
      applications: [
        { en: 'Detecting smoke, flame and people across hours of CCTV footage', ar: 'رصد الدخان واللهب والأشخاص عبر ساعات من تسجيلات المراقبة' },
        { en: 'Indicating hotspots in thermal imagery from drones or fixed cameras', ar: 'الإشارة إلى البؤر الساخنة في الصور الحرارية الملتقطة من الطائرات المسيّرة أو الكاميرات الثابتة' },
        { en: 'Checking scene photo coverage and image quality against the plan', ar: 'التحقق من اكتمال تصوير المسرح وجودة الصور مقارنةً بالمخطط' },
        { en: 'Suggesting appearance-based matches of people or vehicles across cameras', ar: 'اقتراح تطابقات بين الأشخاص أو المركبات عبر الكاميرات استناداً إلى المظهر' }
      ],
      evidence: [
        { id: 'unmanned-detection', grade: 'emerging', sources: ['ev-europol-unmanned'],
          application: { en: 'Automatic object detection and tracking on drones and robots', ar: 'الرصد والتتبّع الآلي للأجسام على الطائرات المسيّرة والروبوتات' },
          assessment: { en: 'Europol reports that advanced unmanned systems have begun to integrate automatic object detection and tracking. It is a law enforcement foresight report describing an early trend, not fire service use.',
            ar: 'يفيد يوروبول بأن الأنظمة غير المأهولة المتقدمة بدأت تدمج قدرات الرصد والتتبّع الآلي للأجسام. وهو تقرير استشرافي لإنفاذ القانون يصف اتجاهاً في بداياته، لا استخداماً لدى أجهزة الدفاع المدني.' } },
        { id: 'live-video', grade: 'emerging', sources: ['ev-mta-cv'],
          application: { en: 'Interpreting live feeds across large camera networks', ar: 'تحليل البث المباشر عبر شبكات الكاميرات الواسعة' },
          assessment: { en: 'New York’s Metropolitan Transportation Authority is reported to be examining how AI could interpret live video across its camera network. This is an evaluation in transit security, reported in a secondary newsletter, not a fire application.',
            ar: 'تفيد التقارير بأن هيئة النقل الحضري في نيويورك تدرس كيفية توظيف الذكاء الاصطناعي في تحليل البث المباشر عبر شبكة كاميراتها. وهو تقييم في مجال أمن النقل، ورد في نشرة ثانوية، وليس تطبيقاً في مجال الحرائق.' } },
        { id: 'fire-scene', grade: 'unreviewed', sources: [],
          application: { en: 'Detecting smoke, fire patterns and hotspots in fire scene and fireground imagery', ar: 'رصد الدخان وأنماط الحريق والبؤر الساخنة في صور مسرح الحريق وموقع العمليات' },
          assessment: { en: 'No published evidence of computer vision at fire scenes or on the fireground has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن استخدام الرؤية الحاسوبية في مسارح الحرائق أو مواقع العمليات.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Accuracy depends on light, angle, resolution and how closely the footage resembles what the model learned from.', ar: 'تتوقف الدقة على الإضاءة وزاوية التصوير ودرجة الوضوح، ومدى تشابه التسجيلات مع ما تعلّم منه النموذج.' } },
        { area: 'legal', text: { en: 'Appearance matching is not identification; facial recognition, where lawful at all, needs specific authority.', ar: 'المطابقة بالمظهر ليست تعرّفاً على الهوية، والتعرّف على الوجه، حيثما كان مشروعاً أصلاً، يتطلب سنداً خاصاً.' } },
        { area: 'governance', text: { en: 'Each detection should be logged with its frame, its confidence and the analyst’s decision, ready for disclosure.', ar: 'يُسجَّل كل رصد مع إطاره ودرجة الثقة فيه وقرار المحلل، بما يتيح الإفصاح عنه.' } },
        { area: 'skills', text: { en: 'Analysts need to know where detections fail, and to keep reviewing footage the model passes over.', ar: 'يحتاج المحللون إلى معرفة مواطن إخفاق الرصد، ومواصلة مراجعة التسجيلات التي يتجاوزها النموذج.' } },
        { area: 'integration', text: { en: 'Working copies must be verified against the original exhibit, which is never altered.', ar: 'يجب التحقق من نسخ العمل مقابل الحرز الأصلي، الذي لا يُعدَّل مطلقاً.' } }
      ],
      useCases: [
        { domain: 'digital-forensics', uc: 'cctv' }, { domain: 'origin-cause', uc: 'documentation' }, { domain: 'emergency-response', uc: 'recon' }
      ] },

    /* ------------------------------------------------------------ 7 */
    { id: 'twins', icon: 'twin',
      title: { en: 'Digital twins', ar: 'التوائم الرقمية' },
      short: { en: 'Live or reconstructed digital models of a building, scene or landscape, used to test scenarios.', ar: 'نماذج رقمية حيّة أو مُعاد بناؤها لمبنى أو مسرح أو نطاق جغرافي، تُستخدم لاختبار السيناريوهات.' },
      what: { en: 'A digital twin is a digital model of a real building, site or landscape, kept current with data from plans, sensors or scans. It lets people test what could happen, such as how a fire might spread, without touching the real place. Its value depends entirely on how accurate and current its inputs are.',
        ar: 'التوأم الرقمي نموذج رقمي لمبنى أو موقع أو نطاق جغرافي حقيقي، يُحدَّث باستمرار ببيانات المخططات أو الحساسات أو عمليات المسح. ويتيح اختبار ما قد يحدث، كاحتمالات انتشار الحريق، دون المساس بالموقع الفعلي. وتتوقف قيمته كلياً على دقة مدخلاته وحداثتها.' },
      how: [
        { en: 'Plans, scans, materials and sensor data are combined into one model of the place.', ar: 'تُدمج المخططات وعمليات المسح وبيانات المواد والحساسات في نموذج واحد للموقع.' },
        { en: 'The model is kept current as conditions change, or rebuilt as the scene was found.', ar: 'يُحدَّث النموذج مع تغيّر الظروف، أو يُعاد بناؤه على الحال التي وُجد عليها المسرح.' },
        { en: 'Scenarios such as fire spread or ventilation changes are simulated and compared with observations.', ar: 'تُحاكى سيناريوهات مثل انتشار الحريق أو تغيّر التهوية، وتُقارن بالمشاهدات الفعلية.' },
        { en: 'The incident commander or investigator judges what the simulations mean and decides how to use them.', ar: 'يقدّر قائد الحادث أو المحقق دلالة المحاكاة، ويقرر كيفية الاستفادة منها.' }
      ],
      relevance: { en: 'Incident commanders need building layouts and hazards in seconds; investigators need to test origin hypotheses against how a fire developed; planners need to see wildfire risk across a landscape. Digital twins could join these needs up, but they are demanding to build and maintain, and every simulation carries uncertainty.',
        ar: 'يحتاج قادة الحوادث إلى مخططات المباني ومخاطرها في ثوانٍ، ويحتاج المحققون إلى اختبار فرضيات المنشأ في ضوء تطور الحريق، ويحتاج المخططون إلى رؤية مخاطر حرائق الغابات على امتداد النطاق الجغرافي. ويمكن للتوائم الرقمية أن تجمع هذه الاحتياجات، لكن بناءها وصيانتها عمل شاق، وكل محاكاة تنطوي على قدر من عدم اليقين.' },
      applications: [
        { en: 'Giving incident commanders a live model of the building, its hazards and the fire’s spread', ar: 'تزويد قادة الحوادث بنموذج حيّ للمبنى ومخاطره ومسار انتشار الحريق' },
        { en: 'Testing origin and ventilation hypotheses against the observed fire development', ar: 'اختبار فرضيات المنشأ والتهوية في ضوء التطور المرصود للحريق' },
        { en: 'Simulating wildfire risk across a landscape with integrated data', ar: 'محاكاة مخاطر حرائق الغابات على امتداد النطاق الجغرافي ببيانات متكاملة' },
        { en: 'Presenting a reconstructed scene clearly in case reviews and in court', ar: 'عرض المسرح المُعاد بناؤه بوضوح في مراجعات القضايا وأمام المحكمة' }
      ],
      evidence: [
        { id: 'wildfire-simulation', grade: 'speculative', sources: ['ev-eu-com330'],
          application: { en: 'Simulating wildfire risk with integrated data and high-resolution models', ar: 'محاكاة مخاطر حرائق الغابات ببيانات متكاملة ونماذج عالية الدقة' },
          assessment: { en: 'The European Commission states that it promotes digital twins and related platforms to simulate wildfire risk with high-resolution models. This is policy promotion; no source verified so far shows digital twins in operational incident response.',
            ar: 'تذكر المفوضية الأوروبية أنها تشجع استخدام التوائم الرقمية والمنصات المماثلة لمحاكاة مخاطر حرائق الغابات بنماذج عالية الدقة. وهذا توجه سياساتي، ولم يُظهر أي مصدر جرى التحقق منه حتى الآن استخدام التوائم الرقمية في الاستجابة التشغيلية للحوادث.' } },
        { id: 'building-twins', grade: 'unreviewed', sources: [],
          application: { en: 'Live building models for incident command', ar: 'نماذج حيّة للمباني لدعم قيادة الحوادث' },
          assessment: { en: 'No published evidence of live building models in fire service incident command has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن استخدام نماذج حيّة للمباني في قيادة الحوادث لدى أجهزة الدفاع المدني.' } },
        { id: 'scene-reconstruction', grade: 'unreviewed', sources: [],
          application: { en: 'Digital scene models for fire reconstruction', ar: 'نماذج رقمية للمسرح لإعادة بناء الحريق' },
          assessment: { en: 'No published evidence of digital twins in fire reconstruction has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن استخدام التوائم الرقمية في إعادة بناء الحرائق.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Building and scene data are often incomplete or out of date, and every gap carries into the simulation.', ar: 'كثيراً ما تكون بيانات المباني والمسارح ناقصة أو متقادمة، وتنتقل كل ثغرة فيها إلى المحاكاة.' } },
        { area: 'skills', text: { en: 'Fire modelling and model maintenance need specialist skills that few services hold in house.', ar: 'تتطلب نمذجة الحرائق وصيانة النماذج مهارات تخصصية قلّما تتوافر داخل الجهات.' } },
        { area: 'governance', text: { en: 'Each simulation should record its inputs, assumptions and version, so that it can be reproduced.', ar: 'تُسجَّل لكل محاكاة مدخلاتها وافتراضاتها وإصدارها، بما يتيح إعادة إجرائها.' } },
        { area: 'legal', text: { en: 'Reconstructions used in court must meet expert evidence standards and remain open to challenge.', ar: 'يجب أن تستوفي عمليات إعادة البناء المقدمة إلى المحكمة معايير أدلة الخبرة، وأن تبقى قابلة للطعن.' } },
        { area: 'integration', text: { en: 'Twins depend on building records, sensor feeds and scene capture tools working together.', ar: 'تعتمد التوائم الرقمية على تكامل سجلات المباني وبيانات الحساسات وأدوات توثيق المسرح.' } }
      ],
      useCases: [
        { domain: 'origin-cause', uc: 'reconstruction' }, { domain: 'emergency-response', uc: 'command' }
      ] },

    /* ------------------------------------------------------------ 8 */
    { id: 'iot', icon: 'pulse',
      title: { en: 'IoT and smart sensors', ar: 'إنترنت الأشياء (IoT) والحساسات الذكية' },
      short: { en: 'Connected detectors, wearables and devices that report conditions continuously and raise alerts.', ar: 'كواشف وأجهزة قابلة للارتداء ومعدات متصلة تنقل الظروف باستمرار وتطلق التنبيهات.' },
      what: { en: 'The Internet of Things connects sensors and devices, from smoke detectors and building systems to crew wearables and phones, so that they report readings continuously. Devices can process readings locally and raise alerts before sending data on. After a fire, the same devices may hold a timed record of what happened.',
        ar: 'يربط إنترنت الأشياء الحساسات والأجهزة، من كواشف الدخان وأنظمة المباني إلى الأجهزة التي يرتديها أفراد الطواقم والهواتف، لتنقل قراءاتها باستمرار. ويمكن للأجهزة معالجة القراءات محلياً وإطلاق التنبيهات قبل إرسال البيانات. وبعد الحريق، قد تحتفظ هذه الأجهزة نفسها بسجل مؤقت زمنياً لما جرى.' },
      how: [
        { en: 'Sensors and devices record conditions such as heat, gas, movement, location or status.', ar: 'تسجّل الحساسات والأجهزة ظروفاً مثل الحرارة والغاز والحركة والموقع والحالة.' },
        { en: 'Readings are sent over a network, sometimes filtered and checked on the device first.', ar: 'تُرسل القراءات عبر الشبكة، وقد تُصفّى وتُفحص على الجهاز أولاً.' },
        { en: 'Thresholds, trends and missing readings raise alerts in one view, with every reading timed.', ar: 'تُطلق الحدود المتجاوزة والاتجاهات والقراءات المفقودة تنبيهات في عرض واحد، مع توقيت كل قراءة.' },
        { en: 'The incident commander or investigator reviews the alerts and readings and decides what they mean for the response or the case.', ar: 'يراجع قائد الحادث أو المحقق التنبيهات والقراءات، ويقرر دلالتها على الاستجابة أو القضية.' }
      ],
      relevance: { en: 'Firefighters need to know when conditions inside are deteriorating or air is running low; investigators rely on detector, alarm, door and vehicle logs to reconstruct a sequence. Connected sensors serve both, but coverage is partial and a missing reading can look like a safe one.',
        ar: 'يحتاج رجال الإطفاء إلى معرفة تدهور الظروف في الداخل أو اقتراب نفاد الهواء، ويعتمد المحققون على سجلات الكواشف والإنذار والأبواب والمركبات لإعادة بناء تسلسل الأحداث. والحساسات المتصلة تخدم الطرفين، غير أن تغطيتها جزئية، وقد تبدو القراءة المفقودة كأنها قراءة آمنة.' },
      applications: [
        { en: 'Tracking fireground conditions and crew air supply, with alerts', ar: 'متابعة ظروف موقع الحريق ومخزون هواء الطواقم مع التنبيهات' },
        { en: 'Using detector, alarm and door logs to reconstruct the sequence of a fire', ar: 'توظيف سجلات الكواشف والإنذار والأبواب في إعادة بناء تسلسل الحريق' },
        { en: 'Alerting emergency centres from phones and wearables when someone is in danger', ar: 'تنبيه مراكز الطوارئ عبر الهواتف والأجهزة القابلة للارتداء حين يتعرض شخص للخطر' },
        { en: 'Monitoring building fire protection systems between inspections', ar: 'مراقبة أنظمة الحماية من الحريق في المباني بين مواعيد التفتيش' }
      ],
      evidence: [
        { id: 'phone-alerts', grade: 'emerging', sources: ['ev-hk-rescue'],
          application: { en: 'Phone sensors that detect danger and alert the emergency centre', ar: 'حساسات الهاتف التي ترصد الخطر وتنبّه مركز الطوارئ' },
          assessment: { en: 'The Hong Kong Police Force rescue app is reported to calculate weather, speed and elevation changes, alert the emergency centre and link to drone systems. It is one service’s deployment, reported in a secondary newsletter, and concerns rescue rather than fire.',
            ar: 'تفيد التقارير بأن تطبيق الإنقاذ لدى شرطة هونغ كونغ يحتسب تغيّرات الطقس والسرعة والارتفاع، وينبّه مركز الطوارئ، ويرتبط بمنظومات الطائرات المسيّرة. وهو تطبيق لدى جهة واحدة، ورد في نشرة ثانوية، ويتعلق بالإنقاذ لا بالحرائق.' } },
        { id: 'edge-devices', grade: 'speculative', sources: ['ev-europol-unmanned'],
          application: { en: 'Connected devices that process data and raise alerts at the edge', ar: 'أجهزة متصلة تعالج البيانات وتطلق التنبيهات في موقعها' },
          assessment: { en: 'Europol foresight treats an ‘internet of everything’ as part of the future operating environment for policing. It is a forward view, with no fire service deployment described.',
            ar: 'يعدّ تقرير استشرافي ليوروبول ترابط كل شيء عبر الإنترنت جزءاً من بيئة العمل الشرطي المستقبلية. وهي رؤية مستقبلية لا تصف أي تطبيق لدى أجهزة الدفاع المدني.' } },
        { id: 'fireground', grade: 'unreviewed', sources: [],
          application: { en: 'Fireground sensors and crew telemetry for safety alerts', ar: 'حساسات موقع الحريق وبيانات الطواقم لتنبيهات السلامة' },
          assessment: { en: 'No published evidence of connected fireground sensors or crew telemetry has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن الحساسات المتصلة في مواقع الحرائق أو بيانات الطواقم.' } },
        { id: 'building-logs', grade: 'unreviewed', sources: [],
          application: { en: 'Detector and building system logs as investigative evidence', ar: 'سجلات الكواشف وأنظمة المباني بوصفها أدلة تحقيقية' },
          assessment: { en: 'No published evidence on the use of connected device logs in fire investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن توظيف سجلات الأجهزة المتصلة في التحقيق في الحرائق.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Sensors cover only where they are placed, can fail in heat, and keep their own clocks, which must be reconciled.', ar: 'لا تغطي الحساسات إلا مواضع تركيبها، وقد تتعطل بفعل الحرارة، ولكل منها توقيته الذي يلزم توحيده.' } },
        { area: 'integration', text: { en: 'Devices from many makers use different formats, so open standards and a common time reference matter.', ar: 'تختلف صيغ البيانات باختلاف الجهات المصنّعة، لذا تكتسب المعايير المفتوحة والمرجع الزمني الموحد أهمية كبيرة.' } },
        { area: 'legal', text: { en: 'Crew telemetry and home device data are personal data, and recovering device logs as evidence needs authority.', ar: 'بيانات الطواقم والأجهزة المنزلية بيانات شخصية، واستخراج سجلات الأجهزة كأدلة يتطلب سنداً قانونياً.' } },
        { area: 'governance', text: { en: 'Alert thresholds need an owner, and the absence of an alert must never be read as a safe condition.', ar: 'تحتاج حدود التنبيه إلى مسؤول عنها، ولا يجوز أبداً تفسير غياب التنبيه على أنه حالة آمنة.' } },
        { area: 'skills', text: { en: 'Commanders and investigators need to read sensor data critically, including gaps and drift.', ar: 'يحتاج القادة والمحققون إلى قراءة بيانات الحساسات بعين ناقدة، بما في ذلك الثغرات والانحراف.' } }
      ],
      useCases: [
        { domain: 'emergency-response', uc: 'monitoring' }, { domain: 'origin-cause', uc: 'correlation' }, { domain: 'digital-forensics', uc: 'timeline' }
      ] },

    /* ------------------------------------------------------------ 9 */
    { id: 'drones', icon: 'hub',
      title: { en: 'Robotics and drones', ar: 'الروبوتات والطائرات المسيّرة' },
      short: { en: 'Aerial and ground systems that observe, map and enter places that are unsafe or hard to reach.', ar: 'منظومات جوية وأرضية ترصد المواقع الخطرة أو صعبة الوصول وتمسحها وتدخلها.' },
      what: { en: 'Drones and ground robots carry cameras, thermal imagers, laser scanners and gas sensors into places that are unsafe or slow to reach. They give an overview from above, map a scene in three dimensions or go where people should not. Some can be launched remotely or follow set routes, within aviation and privacy rules.',
        ar: 'تحمل الطائرات المسيّرة والروبوتات الأرضية الكاميرات وأجهزة التصوير الحراري والماسحات الليزرية وحساسات الغاز إلى مواقع خطرة أو يصعب بلوغها سريعاً. فتوفر رؤية شاملة من الجو، وتمسح المسرح بأبعاده الثلاثة، وتدخل حيث لا ينبغي أن يدخل الإنسان. ويمكن تشغيل بعضها عن بُعد أو وفق مسارات محددة، ضمن قواعد الطيران والخصوصية.' },
      how: [
        { en: 'A remote pilot or operator launches the system for a defined task and area.', ar: 'يُطلق الطيار عن بُعد أو المشغّل المنظومة لمهمة ونطاق محددين.' },
        { en: 'It captures aerial, thermal or ground imagery and sensor readings, each timed and located.', ar: 'تلتقط المنظومة صوراً جوية أو حرارية أو أرضية وقراءات حساسات، لكل منها توقيت وموقع.' },
        { en: 'Software stitches the imagery into maps or three-dimensional models and can indicate hotspots or objects.', ar: 'تدمج البرمجيات الصور في خرائط أو نماذج ثلاثية الأبعاد، ويمكنها الإشارة إلى البؤر الساخنة أو الأجسام.' },
        { en: 'The incident commander or investigator reviews the imagery and indications and decides on tactics or further examination.', ar: 'يراجع قائد الحادث أو المحقق الصور والمؤشرات، ويقرر التكتيك المناسب أو الحاجة إلى مزيد من الفحص.' }
      ],
      relevance: { en: 'At a fire, an aerial thermal view can show spread and hotspots that cannot be seen from the ground; afterwards, drones and scanners can record the scene before it is disturbed. Robots can enter unstable structures in place of people. Each needs qualified operators, clear rules and evidence handling from the moment of capture.',
        ar: 'أثناء الحريق، تكشف الرؤية الحرارية الجوية مسار الانتشار والبؤر الساخنة التي لا تُرى من الأرض، وبعده تستطيع الطائرات المسيّرة والماسحات توثيق المسرح قبل المساس به. كما تستطيع الروبوتات دخول المنشآت غير المستقرة بدلاً من الأفراد. ويتطلب كل ذلك مشغّلين مؤهلين وقواعد واضحة ومعاملة الصور كأدلة منذ لحظة التقاطها.' },
      applications: [
        { en: 'Giving incident commanders an aerial thermal overview of spread and hotspots', ar: 'تزويد قادة الحوادث برؤية حرارية جوية لمسار الانتشار والبؤر الساخنة' },
        { en: 'Documenting and mapping fire scenes in three dimensions before they are disturbed', ar: 'توثيق مسارح الحرائق ومسحها بأبعادها الثلاثة قبل المساس بها' },
        { en: 'Sending ground robots into unstable or hazardous structures', ar: 'إرسال الروبوتات الأرضية إلى المنشآت غير المستقرة أو الخطرة' },
        { en: 'Reaching alert locations quickly to give responders an early picture', ar: 'بلوغ مواقع البلاغات سريعاً لتزويد المستجيبين بصورة مبكرة' },
        { en: 'Searching for people in distress in low visibility', ar: 'البحث عن الأشخاص المعرضين للخطر في ظروف الرؤية المحدودة' }
      ],
      evidence: [
        { id: 'scene-mapping', grade: 'proven', sources: ['ev-nypd-dfr', 'ev-europol-unmanned'],
          application: { en: 'Aerial scene documentation and three-dimensional mapping', ar: 'التوثيق الجوي للمسارح والمسح ثلاثي الأبعاد' },
          assessment: { en: 'The New York City Police Department is reported to have used drones since 2018 for three-dimensional scanning, recreating floor plans and documenting collision and crime scenes, and Europol notes that laser scanning allows a crime scene to be mapped in three dimensions. This is routine police use; use at fire scenes could not be verified, and the New York report is secondary.',
            ar: 'تفيد التقارير بأن شرطة مدينة نيويورك تستخدم الطائرات المسيّرة منذ عام 2018 في المسح ثلاثي الأبعاد وإعادة رسم مخططات الطوابق وتوثيق مسارح الحوادث المرورية والجرائم، ويشير يوروبول إلى أن المسح الليزري يتيح رسم مسرح الجريمة بأبعاده الثلاثة. وهذا استخدام شرطي اعتيادي، ولم يتسنَّ التحقق من الاستخدام في مسارح الحرائق، والمصدر المتعلق بنيويورك ثانوي.' } },
        { id: 'automatic-dispatch', grade: 'emerging', sources: ['ev-nypd-dfr', 'ev-nsw-drones'],
          application: { en: 'Drones launched remotely or dispatched automatically to incidents', ar: 'طائرات مسيّرة تُطلق عن بُعد أو تتوجه آلياً إلى مواقع الحوادث' },
          assessment: { en: 'New York police piloted drones that fly autonomously to locations flagged by public safety alerts, and NSW Police began a six-month trial of drones housed in self-charging docks and flown from a distant operations centre. Both are police pilots reported in a secondary newsletter.',
            ar: 'جرّبت شرطة نيويورك طائرات مسيّرة تتوجه ذاتياً إلى المواقع التي تحددها بلاغات السلامة العامة، وبدأت شرطة ولاية نيو ساوث ويلز تجربة مدتها ستة أشهر لطائرات مسيّرة مثبّتة في محطات شحن ذاتي وتُشغَّل من مركز عمليات بعيد. وكلتاهما تجربة شرطية وردت في نشرة ثانوية.' } },
        { id: 'ground-robots', grade: 'emerging', sources: ['ev-europol-unmanned'],
          application: { en: 'Ground robots for hazardous scenes', ar: 'الروبوتات الأرضية في المواقع الخطرة' },
          assessment: { en: 'Europol shows ground robots employed by the North Rhine-Westphalia police and notes that uptake of unmanned systems across law enforcement is still somewhat limited. Routine use by fire services could not be verified.',
            ar: 'يعرض يوروبول روبوتات أرضية تستخدمها شرطة ولاية شمال الراين وستفاليا، ويشير إلى أن اعتماد الأنظمة غير المأهولة في إنفاذ القانون عموماً ما زال محدوداً نسبياً. ولم يتسنَّ التحقق من استخدامها الاعتيادي لدى أجهزة الدفاع المدني.' } },
        { id: 'thermal-overview', grade: 'unreviewed', sources: [],
          application: { en: 'Aerial thermal overview at fires', ar: 'الرؤية الحرارية الجوية أثناء الحرائق' },
          assessment: { en: 'No published evidence of drone use at fires by fire services has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن استخدام أجهزة الدفاع المدني للطائرات المسيّرة أثناء الحرائق.' } }
      ],
      considerations: [
        { area: 'legal', text: { en: 'Aviation rules, airspace permissions and privacy law govern where and how systems may fly and record.', ar: 'تحكم قواعد الطيران وتصاريح المجال الجوي وقوانين الخصوصية أماكن تحليق المنظومات وتصويرها وكيفيته.' } },
        { area: 'skills', text: { en: 'Pilots and operators need certification and regular practice, and analysts need to read thermal imagery.', ar: 'يحتاج الطيارون والمشغّلون إلى الترخيص والممارسة المنتظمة، ويحتاج المحللون إلى إتقان قراءة الصور الحرارية.' } },
        { area: 'data', text: { en: 'Imagery used as evidence needs its time, location and integrity recorded from capture.', ar: 'الصور المستخدمة كأدلة يلزم تسجيل وقتها وموقعها وسلامتها منذ التقاطها.' } },
        { area: 'governance', text: { en: 'Clear rules are needed on when systems are launched, what is recorded and how long it is kept.', ar: 'تلزم قواعد واضحة تحدد متى تُطلق المنظومات وما الذي يُسجَّل ومدة الاحتفاظ به.' } },
        { area: 'integration', text: { en: 'Live feeds must reach the incident command picture without delay or loss.', ar: 'يجب أن يصل البث المباشر إلى صورة قيادة الحادث دون تأخير أو فقد.' } }
      ],
      useCases: [
        { domain: 'emergency-response', uc: 'recon' }, { domain: 'origin-cause', uc: 'documentation' }
      ] },

    /* ------------------------------------------------------------ 10 */
    { id: 'geo', icon: 'map',
      title: { en: 'Geographic intelligence', ar: 'الاستخبارات الجغرافية المكانية' },
      short: { en: 'Maps, satellite imagery and location data that show where incidents, risks and resources are.', ar: 'خرائط وصور أقمار صناعية وبيانات مواقع تُظهر أماكن الحوادث والمخاطر والموارد.' },
      what: { en: 'Geographic intelligence brings location data together on maps: incidents, buildings, roads, resources, weather and satellite imagery. It shows where things happen, how they cluster and how far away help is. Patterns on a map reflect what was recorded, which is not always what happened.',
        ar: 'تجمع الاستخبارات الجغرافية المكانية بيانات المواقع على الخرائط: الحوادث والمباني والطرق والموارد والطقس وصور الأقمار الصناعية. فتُظهر أين تقع الأحداث وكيف تتركز ومدى بُعد المساعدة. والأنماط على الخريطة تعكس ما سُجّل، وهو لا يطابق دائماً ما حدث فعلاً.' },
      how: [
        { en: 'Locations from incidents, calls, appliances, buildings and imagery are placed on one map.', ar: 'تُوضع مواقع الحوادث والبلاغات والآليات والمباني والصور على خريطة واحدة.' },
        { en: 'Layers are combined: roads, land use, weather, satellite detections and coverage.', ar: 'تُدمج الطبقات: الطرق واستخدامات الأراضي والطقس ورصد الأقمار الصناعية والتغطية.' },
        { en: 'Clusters, travel times and changes over time are shown, with their uncertainty.', ar: 'تُعرض التجمعات وأزمنة الوصول والتغيرات عبر الزمن، مع درجة عدم اليقين فيها.' },
        { en: 'The analyst, planner or commander reviews the map and decides where to focus.', ar: 'يراجع المحلل أو المخطط أو القائد الخريطة، ويقرر مواضع التركيز.' }
      ],
      relevance: { en: 'Where a fire starts, how quickly crews can reach it, how a wildfire spreads and where arson incidents cluster are all geographic questions. Satellite mapping already supports wildfire response, and the same methods can support investigators, prevention teams and incident commanders.',
        ar: 'مكان نشوب الحريق، وسرعة وصول الطواقم إليه، وكيفية انتشار حرائق الغابات، ومواضع تركّز حوادث الحرق العمد، كلها أسئلة جغرافية. ورسم الخرائط بالأقمار الصناعية يدعم فعلاً الاستجابة لحرائق الغابات، ويمكن للمنهجيات ذاتها أن تدعم المحققين وفرق الوقاية وقادة الحوادث.' },
      applications: [
        { en: 'Detecting and mapping wildfires from satellite data', ar: 'رصد حرائق الغابات ورسم خرائطها من بيانات الأقمار الصناعية' },
        { en: 'Assessing damage rapidly after large fires', ar: 'التقييم السريع للأضرار بعد الحرائق الكبرى' },
        { en: 'Locating callers and sharing live scene information with emergency centres', ar: 'تحديد مواقع المتصلين وتبادل معلومات الموقع المباشرة مع مراكز الطوارئ' },
        { en: 'Showing geographic and time patterns in arson incidents', ar: 'إظهار الأنماط الجغرافية والزمنية لحوادث الحرق العمد' },
        { en: 'Estimating district cover and travel times while appliances are committed', ar: 'تقدير تغطية المنطقة وأزمنة الوصول أثناء انشغال الآليات' }
      ],
      evidence: [
        { id: 'wildfire-mapping', grade: 'proven', sources: ['ev-eu-com330', 'ev-eu-factsheet'],
          application: { en: 'Satellite detection and mapping of wildfires', ar: 'رصد حرائق الغابات ورسم خرائطها بالأقمار الصناعية' },
          assessment: { en: 'The European Commission states that the European Forest Fire Information System provides a free service to emergency managers for detecting, mapping and assessing wildfires, and its factsheet lists an enhancement with near real-time data from several satellites. Both are official EU sources on an operational service.',
            ar: 'تذكر المفوضية الأوروبية أن النظام الأوروبي لمعلومات حرائق الغابات يقدّم لمديري الطوارئ خدمة مجانية لرصد حرائق الغابات ورسم خرائطها وتقييمها، وتُدرج نشرتها التعريفية تعزيزه ببيانات شبه فورية من عدة أقمار صناعية. وكلاهما مصدر أوروبي رسمي عن خدمة تشغيلية.' } },
        { id: 'rapid-mapping', grade: 'proven', sources: ['ev-copernicus-ems', 'ev-eu-com330'],
          application: { en: 'Rapid satellite damage mapping during response and recovery', ar: 'الرسم السريع لخرائط الأضرار بالأقمار الصناعية خلال الاستجابة والتعافي' },
          assessment: { en: 'The Copernicus Emergency Management Service listed rapid mapping activations for wildfires in Greece, Croatia and Spain in September 2026, and the Commission describes this on-demand service as supporting response and recovery. The listing was checked; the individual activation pages were not.',
            ar: 'أدرجت خدمة كوبرنيكوس لإدارة الطوارئ تفعيلات للخرائط السريعة لحرائق غابات في اليونان وكرواتيا وإسبانيا في سبتمبر 2026، وتصف المفوضية هذه الخدمة المتاحة عند الطلب بأنها تدعم الاستجابة والتعافي. وقد جرى التحقق من القائمة، لا من صفحات التفعيل منفردة.' } },
        { id: 'caller-location', grade: 'proven', sources: ['ev-korea-reporting'],
          application: { en: 'Sharing caller location and live video with emergency centres', ar: 'مشاركة موقع المتصل والبث المرئي المباشر مع مراكز الطوارئ' },
          assessment: { en: 'South Korea’s police reporting system, in nationwide use since 2022, lets callers share their phone’s location and live video, and is designed for situations that include large fires. It is a police system, reported in a secondary newsletter.',
            ar: 'يتيح نظام البلاغات لدى الشرطة في كوريا الجنوبية، المستخدم على المستوى الوطني منذ عام 2022، للمتصلين مشاركة موقع هواتفهم وبث مرئي مباشر، وقد صُمّم لحالات منها الحرائق الكبرى. وهو نظام شرطي ورد في نشرة ثانوية.' } },
        { id: 'arson-patterns', grade: 'unreviewed', sources: [],
          application: { en: 'Geographic and temporal analysis of arson incidents', ar: 'التحليل الجغرافي والزمني لحوادث الحرق العمد' },
          assessment: { en: 'No published evidence of geographic analysis in arson investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن التحليل الجغرافي في التحقيق في الحرق العمد.' } }
      ],
      considerations: [
        { area: 'data', text: { en: 'Locations are often approximate or inconsistently recorded, and clusters can reflect reporting and patrol patterns.', ar: 'كثيراً ما تكون المواقع تقريبية أو مسجّلة بصورة غير متسقة، وقد تعكس التجمعات أنماط الإبلاغ والدوريات.' } },
        { area: 'legal', text: { en: 'Location data about people is personal data, and published incident maps can identify victims or premises.', ar: 'بيانات مواقع الأشخاص بيانات شخصية، وقد تكشف خرائط الحوادث المنشورة عن الضحايا أو المنشآت.' } },
        { area: 'skills', text: { en: 'Analysts need to explain uncertainty and avoid reading a cluster as a cause.', ar: 'يحتاج المحللون إلى بيان درجة عدم اليقين، وتجنّب تفسير التجمع على أنه سبب.' } },
        { area: 'integration', text: { en: 'Incident, dispatch, building and imagery systems need shared location references.', ar: 'تحتاج أنظمة الحوادث والإرسال والمباني والصور إلى مراجع مكانية موحدة.' } },
        { area: 'governance', text: { en: 'Arrangements with satellite and mapping services should set out how access works during an emergency.', ar: 'ينبغي أن تحدد الترتيبات مع خدمات الأقمار الصناعية ورسم الخرائط آلية الوصول أثناء الطوارئ.' } }
      ],
      useCases: [
        { domain: 'arson-intelligence', uc: 'patterns' }, { domain: 'emergency-response', uc: 'command' },
        { domain: 'emergency-response', uc: 'resources' }
      ] },

    /* ------------------------------------------------------------ 11 */
    { id: 'network', icon: 'network',
      title: { en: 'Network and relationship analytics', ar: 'تحليل الشبكات والعلاقات' },
      short: { en: 'Charts of the links between people, places, vehicles, companies and incidents, each with its source.', ar: 'مخططات للصلات بين الأشخاص والأماكن والمركبات والشركات والحوادث، ولكل صلة مصدرها.' },
      what: { en: 'Network analytics represents people, places, vehicles, phones, companies and incidents as points, and the recorded links between them as lines. It can reveal clusters, intermediaries and repeated connections that are hard to see in separate records. A link records an association, never involvement.',
        ar: 'يمثّل تحليل الشبكات الأشخاص والأماكن والمركبات والهواتف والشركات والحوادث نقاطاً، والصلات المسجّلة بينها خطوطاً. ويمكنه كشف التجمعات والوسطاء والصلات المتكررة التي يصعب رصدها في سجلات متفرقة. والصلة توثّق ارتباطاً مسجّلاً فحسب، ولا تعني التورط بأي حال.' },
      how: [
        { en: 'Entities and links are drawn from records, each with its source and legal basis.', ar: 'تُستخرج الكيانات والصلات من السجلات، ولكل منها مصدره وأساسه القانوني.' },
        { en: 'Records that may refer to the same person or company are proposed for matching.', ar: 'تُقترح للمطابقة السجلات التي قد تشير إلى الشخص نفسه أو الشركة نفسها.' },
        { en: 'The chart shows clusters, repeated links and the strength of each source.', ar: 'يُظهر المخطط التجمعات والصلات المتكررة وقوة كل مصدر.' },
        { en: 'The analyst confirms or rejects each proposed link and decides what is passed to the investigator.', ar: 'يؤكد المحلل كل صلة مقترحة أو يرفضها، ويقرر ما يُحال إلى المحقق.' }
      ],
      relevance: { en: 'Serial arson, fire for profit and organised fraud involve connections across cases, companies and claims that no single file shows. Network analytics can help analysts and investigators see those connections, while managing the risk of drawing innocent people into a case.',
        ar: 'ينطوي الحرق العمد المتسلسل والحرق بدافع الربح والاحتيال المنظم على صلات تمتد عبر القضايا والشركات والمطالبات، لا يكشفها ملف واحد. ويمكن لتحليل الشبكات أن يساعد المحللين والمحققين على رؤية هذه الصلات، مع إدارة خطر الزجّ بأبرياء في القضية.' },
      applications: [
        { en: 'Linking incidents, people, vehicles and places in a suspected arson series', ar: 'الربط بين الحوادث والأشخاص والمركبات والأماكن في سلسلة حرق عمد مشتبه بها' },
        { en: 'Connecting companies, directors, policies and past claims around a fire claim', ar: 'الربط بين الشركات والمديرين ووثائق التأمين والمطالبات السابقة المحيطة بمطالبة حريق' },
        { en: 'Matching intelligence reports to incidents and entities', ar: 'مطابقة التقارير الاستخبارية مع الحوادث والكيانات' },
        { en: 'Showing which connections rest on strong sources and which on weak ones', ar: 'بيان الصلات القائمة على مصادر قوية وتلك القائمة على مصادر ضعيفة' }
      ],
      evidence: [
        { id: 'arson-networks', grade: 'unreviewed', sources: [],
          application: { en: 'Link analysis in arson and criminal intelligence', ar: 'تحليل الروابط في الحرق العمد والاستخبارات الجنائية' },
          assessment: { en: 'No published evidence of network analytics in arson investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن تحليل الشبكات في التحقيق في الحرق العمد.' } },
        { id: 'fraud-entities', grade: 'unreviewed', sources: [],
          application: { en: 'Entity networks in insurance fraud investigation', ar: 'شبكات الكيانات في التحقيق في احتيال التأمين' },
          assessment: { en: 'No published evidence of entity network analysis in fire-related insurance fraud has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها بشأن تحليل شبكات الكيانات في احتيال التأمين المرتبط بالحرائق.' } }
      ],
      considerations: [
        { area: 'legal', text: { en: 'Data on people and their associations needs a lawful basis, and intelligence handling codes limit sharing.', ar: 'تتطلب بيانات الأشخاص وصلاتهم أساساً قانونياً، وتقيّد رموز التعامل مع المعلومات الاستخبارية تبادلها.' } },
        { area: 'data', text: { en: 'Partial matches can join unrelated people, and shared addresses and directors are common in small businesses.', ar: 'قد تربط المطابقات الجزئية بين أشخاص لا صلة بينهم، والعناوين والمديرون المشتركون شائعون في المنشآت الصغيرة.' } },
        { area: 'governance', text: { en: 'Every link should carry its source, its grade and the analyst’s decision, so that it can be audited.', ar: 'يجب أن تحمل كل صلة مصدرها ودرجتها وقرار المحلل، بما يتيح تدقيقها.' } },
        { area: 'skills', text: { en: 'Analysts need to separate association from involvement and record innocent explanations.', ar: 'يحتاج المحللون إلى التمييز بين الارتباط والتورط، وتسجيل التفسيرات البريئة.' } },
        { area: 'integration', text: { en: 'Records from police, fire services, insurers and registries rarely share identifiers.', ar: 'نادراً ما تشترك سجلات الشرطة والدفاع المدني وشركات التأمين وجهات التسجيل في معرّفات موحدة.' } }
      ],
      useCases: [
        { domain: 'arson-intelligence', uc: 'network' }, { domain: 'insurance-fraud', uc: 'entities' }, { domain: 'arson-intelligence', uc: 'linkage' }
      ] },

    /* ------------------------------------------------------------ 12 */
    { id: 'forensics', icon: 'search',
      title: { en: 'Digital forensics', ar: 'الأدلة الجنائية الرقمية' },
      short: { en: 'The lawful recovery and examination of data from phones, computers, vehicles and connected devices.', ar: 'الاستخراج المشروع للبيانات من الهواتف والحواسيب والمركبات والأجهزة المتصلة وفحصها.' },
      what: { en: 'Digital forensics recovers data from devices and systems in a way that preserves its integrity and can be explained in court. It covers phones, computers, CCTV recorders, vehicles, alarm panels and wearables. Examiners work within the legal authority and verify every working copy against the original.',
        ar: 'تستخرج الأدلة الجنائية الرقمية البيانات من الأجهزة والأنظمة بطريقة تحفظ سلامتها ويمكن شرحها أمام المحكمة. وتشمل الهواتف والحواسيب ومسجّلات كاميرات المراقبة والمركبات ولوحات الإنذار والأجهزة القابلة للارتداء. ويعمل الفاحصون ضمن حدود السند القانوني، ويتحققون من كل نسخة عمل مقابل الأصل.' },
      how: [
        { en: 'Devices are seized or data acquired under legal authority, with a hash recorded at acquisition.', ar: 'تُضبط الأجهزة أو تُستخرج البيانات بموجب سند قانوني، مع تسجيل البصمة الرقمية عند الاستخراج.' },
        { en: 'Working copies are verified and filtered to the authorised scope.', ar: 'يُتحقق من نسخ العمل وتُقصر على النطاق المأذون به.' },
        { en: 'Tools parse and search the data, suggest relevant artefacts and place events on a timeline.', ar: 'تحلل الأدوات البيانات وتبحث فيها، وتقترح العناصر ذات الصلة، وتضع الأحداث على خط زمني.' },
        { en: 'The examiner reviews each item, decides what is relevant and reports it to the investigator.', ar: 'يراجع الفاحص كل عنصر، ويقرر ما هو ذو صلة، ويرفعه إلى المحقق.' }
      ],
      relevance: { en: 'Phones, alarm panels, CCTV, vehicle telematics and smart devices can hold the timeline of a fire and the movements around it. Digital forensics turns them into evidence that fire investigators and forensic specialists can rely on, alongside the physical scene and laboratory results.',
        ar: 'قد تحتفظ الهواتف ولوحات الإنذار وكاميرات المراقبة وأنظمة تتبّع المركبات والأجهزة الذكية بالخط الزمني للحريق والتحركات المحيطة به. وتحوّلها الأدلة الجنائية الرقمية إلى أدلة يمكن لمحققي الحرائق والمختصين الجنائيين الاعتماد عليها، إلى جانب المسرح المادي ونتائج المختبر.' },
      applications: [
        { en: 'Recovering timed events from phones, alarm panels and vehicles after a fire', ar: 'استخراج الأحداث المؤقتة زمنياً من الهواتف ولوحات الإنذار والمركبات بعد الحريق' },
        { en: 'Placing digital, CCTV and log evidence on one verified timeline', ar: 'وضع الأدلة الرقمية وتسجيلات المراقبة والسجلات على خط زمني واحد موثّق' },
        { en: 'Checking whether images, audio or video have been manipulated or generated by AI', ar: 'التحقق مما إذا كانت الصور أو التسجيلات الصوتية أو المرئية معدّلة أو مولّدة بالذكاء الاصطناعي' },
        { en: 'Examining fire-damaged devices and newer devices such as wearables', ar: 'فحص الأجهزة المتضررة بالحريق والأجهزة الأحدث كالأجهزة القابلة للارتداء' }
      ],
      evidence: [
        { id: 'new-devices', grade: 'emerging', sources: ['ev-interpol-dfeg'],
          application: { en: 'Examining wearables, smart glasses and physically damaged devices', ar: 'فحص الأجهزة القابلة للارتداء والنظارات الذكية والأجهزة المتضررة مادياً' },
          assessment: { en: 'INTERPOL’s Digital Forensics Expert Group met in July 2025 to examine forensic work on smart glasses and wearables and the recovery of evidence from volatile memory and physically compromised devices. It shows practitioners developing and sharing methods rather than routine practice, is reported in a secondary newsletter and is not specific to fire.',
            ar: 'اجتمع فريق خبراء الأدلة الجنائية الرقمية في الإنتربول في يوليو 2025 لبحث فحص النظارات الذكية والأجهزة القابلة للارتداء واسترجاع الأدلة من الذاكرة المتطايرة والأجهزة المتضررة مادياً. وهو يدل على تطوير الممارسين للمنهجيات وتبادلها لا على ممارسة اعتيادية، وقد ورد في نشرة ثانوية، ولا يختص بالحرائق.' } },
        { id: 'media-authentication', grade: 'emerging', sources: ['ev-interpol-illusions', 'ev-synthwave-plus', 'ev-uk-deepfake'],
          application: { en: 'Authenticating images, audio and video that may be AI-generated', ar: 'التحقق من أصالة الصور والتسجيلات الصوتية والمرئية التي قد تكون مولّدة بالذكاء الاصطناعي' },
          assessment: { en: 'INTERPOL has published research on evidence authentication in the era of synthetic media and runs a project to support investigators against it, and the UK has developed a framework to test deepfake detection tools. These are research, project and evaluation steps in law enforcement, partly reported in a secondary newsletter.',
            ar: 'نشر الإنتربول بحثاً حول التحقق من أصالة الأدلة في عصر الوسائط المُصطنعة، ويدير مشروعاً لدعم المحققين في مواجهتها، كما طوّرت المملكة المتحدة إطاراً لاختبار أدوات كشف التزييف العميق. وهي خطوات بحثية ومشروعات وتقييمات في مجال إنفاذ القانون، ورد بعضها في نشرة ثانوية.' } },
        { id: 'ai-tools', grade: 'speculative', sources: ['ev-interpol-dfeg'],
          application: { en: 'AI and large language models within forensic tools', ar: 'الذكاء الاصطناعي والنماذج اللغوية الكبيرة ضمن أدوات الفحص الجنائي' },
          assessment: { en: 'The same INTERPOL expert meeting named the application of AI and large language models in digital forensics tools as a key area of interest. It records professional interest rather than evaluated use, in a secondary newsletter report.',
            ar: 'عدّ اجتماع خبراء الإنتربول ذاته تطبيق الذكاء الاصطناعي والنماذج اللغوية الكبيرة في أدوات الأدلة الجنائية الرقمية مجال اهتمام رئيسياً. وهو يعكس اهتماماً مهنياً لا استخداماً خضع للتقييم، وفق ما ورد في نشرة ثانوية.' } },
        { id: 'fire-devices', grade: 'unreviewed', sources: [],
          application: { en: 'Digital evidence from alarm panels, phones and vehicles in fire investigation', ar: 'الأدلة الرقمية من لوحات الإنذار والهواتف والمركبات في التحقيق في الحرائق' },
          assessment: { en: 'No published evidence specific to digital forensics in fire investigation has been verified for the portal yet.',
            ar: 'لم تُعتمد في البوابة حتى الآن أدلة منشورة جرى التحقق منها تخص الأدلة الجنائية الرقمية في التحقيق في الحرائق.' } }
      ],
      considerations: [
        { area: 'legal', text: { en: 'Every examination must stay within the legal authority, and material outside it is not searched.', ar: 'يجب أن يبقى كل فحص ضمن حدود السند القانوني، ولا يُبحث فيما يقع خارجه.' } },
        { area: 'skills', text: { en: 'Accredited examiners are scarce, and fire investigators need to know what devices may hold and how to preserve them.', ar: 'الفاحصون المعتمدون قلة، ويحتاج محققو الحرائق إلى معرفة ما قد تحتويه الأجهزة وكيفية صونها.' } },
        { area: 'data', text: { en: 'Heat, water and smoke damage devices; prompt preservation and acquisition hashes protect what remains.', ar: 'تُتلف الحرارة والمياه والدخان الأجهزة، ويحمي الحفظ الفوري والبصمات الرقمية عند الاستخراج ما تبقى منها.' } },
        { area: 'governance', text: { en: 'Methods should be validated and laboratories accredited, with tool versions recorded.', ar: 'ينبغي التحقق من صحة المنهجيات واعتماد المختبرات، مع تسجيل إصدارات الأدوات.' } },
        { area: 'integration', text: { en: 'Findings must link to the exhibit register and the case timeline, with their source.', ar: 'يجب ربط النتائج بسجل الأحراز والخط الزمني للقضية، مع بيان مصدرها.' } }
      ],
      useCases: [
        { domain: 'digital-forensics', uc: 'device' }, { domain: 'digital-forensics', uc: 'cctv' }, { domain: 'digital-forensics', uc: 'timeline' }
      ] }
  ];

  return { schema: 'fain.technologies/1', reviewed: '2026-12-06', status: 'draft', grades, gradeNotes, items };
});
