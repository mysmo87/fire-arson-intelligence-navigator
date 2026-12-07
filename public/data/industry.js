'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: CURRENT INDUSTRY PRACTICE (fain.industry/1)

   The current industry practice part of every domain page's operational overview:
     - practice:  how the work is done today, in general and well-established terms, citing
                  only the method references in references.js (`refs`). No standard's text is
                  reproduced, and no statistic, named organisation's practice, deployment or
                  claim of adoption is made.
     - areas:     the five areas that the technology pages' implementation considerations
                  are grouped under (data/technologies.js, tech-view.js).

   `uses` names the use cases of the domain (content/<domain>.js) each item bears on; every use
   case of a domain appears in at least one practice item (checked by test/industry.test.js).

   AI informs. People decide: no item words AI or analytics as deciding anything; a named role
   decides. Internal status: awaiting subject matter expert validation.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_INDUSTRY = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* a practice item */
  const P = (id, icon, refs, uses, title, text) => ({ id, icon, title, text, refs, uses });

  /* the five areas of the technology pages' implementation considerations */
  const areas = {
    data: { en: 'Data', ar: 'البيانات' },
    skills: { en: 'Skills and competence', ar: 'المهارات والكفاءات' },
    governance: { en: 'Governance', ar: 'الحوكمة' },
    legal: { en: 'Legal and evidential', ar: 'الجوانب القانونية والإثباتية' },
    integration: { en: 'Integration', ar: 'التكامل مع الأنظمة القائمة' }
  };

  const domains = {

    /* 01 · Firefighting & Emergency Response */
    'emergency-response': {
      practice: {
        lead: { en: 'Response is organised around a recognised incident command structure, pre-planned risk information and measurable response-time objectives. Decisions rest with the incident commander and the duty officer; technology adds to the picture they work from.',
          ar: 'تُدار الاستجابة ضمن هيكل معتمد لقيادة الحوادث، وبالاستناد إلى معلومات مخاطر مُعدّة مسبقاً وأهداف قابلة للقياس لزمن الاستجابة. وتبقى القرارات لقائد الحادث والضابط المناوب، فيما تُثري التقنية الصورة التي يعملان على أساسها.' },
        items: [
          P('command-structure', 'hub', [], ['command'],
            { en: 'Incident command and pre-incident plans', ar: 'قيادة الحادث وخطط ما قبل الحادث' },
            { en: 'One incident commander sets objectives and tactics within a recognised command structure, drawing on pre-incident plans, hazard records and reports from crews. Information arrives by radio and from separate systems, and is pieced together on the fireground.',
              ar: 'يتولى قائد واحد للحادث تحديد الأهداف والأساليب التكتيكية ضمن هيكل قيادة معتمد، مستعيناً بخطط ما قبل الحادث وسجلات المخاطر وبلاغات الطواقم. وتصل المعلومات عبر اللاسلكي ومن أنظمة متفرقة، ثم تُجمع في موقع الحادث لتكوين الصورة.' }),
          P('deployment', 'clock', ['nfpa-1710'], ['resources', 'response'],
            { en: 'Response-time objectives and deployment', ar: 'أهداف زمن الاستجابة وتوزيع الموارد' },
            { en: 'Services set objectives for each component of the response, from call handling and turnout to travel, and plan stations, crewing and move-up arrangements to meet them (NFPA 1710 for career services). Performance is reviewed against those objectives, component by component.',
              ar: 'تحدد الجهات أهدافاً لكل مكوّن من مكوّنات الاستجابة، من استقبال البلاغ والتحرك إلى الوصول، وتخطط مواقع المراكز وتشكيل الطواقم وترتيبات إعادة التمركز لتحقيقها (NFPA 1710 لأجهزة الإطفاء المهنية). ويُراجَع الأداء مقابل هذه الأهداف مكوّناً تلو الآخر.' }),
          P('crew-safety', 'thermal', [], ['monitoring'],
            { en: 'Crew safety and fireground monitoring', ar: 'سلامة الطواقم ورصد موقع الحادث' },
            { en: 'Crews in breathing apparatus are tracked through entry control, with time of entry, air supply and location recorded and checked by a nominated officer. Conditions are monitored by observation, thermal imaging and gas detection, and reported to command at intervals.',
              ar: 'تُتابَع الطواقم العاملة بأجهزة التنفس من خلال ضبط الدخول، إذ يُسجَّل وقت الدخول والهواء المتبقي والموقع ويتحقق منها ضابط مكلّف. وتُرصد الظروف بالمشاهدة والتصوير الحراري وكشف الغازات، وتُرفع إلى القيادة على فترات منتظمة.' }),
          P('reconnaissance', 'camera', [], ['recon', 'command'],
            { en: 'Aerial and remote reconnaissance', ar: 'الاستطلاع الجوي والاستطلاع عن بُعد' },
            { en: 'Reconnaissance is carried out by crews, from aerial appliances and, where a service operates them, by remotely piloted aircraft and ground robots under qualified operators and within aviation and safety rules. The imagery informs the commander’s size-up; it does not replace it.',
              ar: 'يُنفَّذ الاستطلاع بواسطة الطواقم ومن المنصات والسلالم الهوائية، ولدى الجهات التي تشغّلها، بالطائرات المسيّرة والروبوتات الأرضية تحت إدارة مشغّلين مؤهلين ووفق اشتراطات الطيران والسلامة. وتدعم الصور تقدير القائد للموقف ولا تحلّ محلّه.' })
        ]
      }
    },

    /* 02 · Fire Origin & Cause Investigation */
    'origin-cause': {
      practice: {
        lead: { en: 'Origin and cause investigation follows a systematic approach based on the scientific method. The scene is documented, data are collected and analysed, hypotheses are tested, and the conclusion is reviewed before it is reported.',
          ar: 'يتبع التحقيق في منشأ الحريق وسببه منهجاً منظّماً قائماً على المنهج العلمي: يُوثَّق المسرح، وتُجمع البيانات وتُحلَّل، وتُختبر الفرضيات، ثم يُراجَع الاستنتاج قبل اعتماده في التقرير.' },
        items: [
          P('systematic-approach', 'origin', ['nfpa-921'], ['hypotheses'],
            { en: 'The systematic approach', ar: 'المنهج المنظّم' },
            { en: 'Investigators define the problem, collect and analyse data, develop hypotheses and test each against the evidence (NFPA 921). Every credible hypothesis is considered, and a cause is classified as undetermined when none can be supported with enough confidence.',
              ar: 'يحدد المحققون المشكلة، ويجمعون البيانات ويحللونها، ويطوّرون الفرضيات ويختبرون كلاً منها في ضوء الأدلة (NFPA 921). وتُدرس جميع الفرضيات المعقولة، ويُصنَّف السبب على أنه غير محدد عندما يتعذر دعم أي منها بدرجة كافية من الثقة.' }),
          P('scene-examination', 'camera', ['nfpa-921'], ['documentation'],
            { en: 'Scene examination and documentation', ar: 'فحص المسرح وتوثيقه' },
            { en: 'The scene is examined from the areas of least damage towards the greatest (NFPA 921), and recorded through photography, sketches, notes and, where available, 3D scanning, before and during debris removal. Evidence is collected, packaged and logged under chain of custody.',
              ar: 'يُفحص المسرح انطلاقاً من المناطق الأقل تضرراً نحو الأشد تضرراً (NFPA 921)، ويُوثَّق بالتصوير والرسوم التخطيطية والملاحظات، وبالمسح ثلاثي الأبعاد حيثما توفر، قبل رفع المخلفات وأثناءه. وتُجمع الأدلة وتُغلَّف وتُسجَّل ضمن سلسلة الحيازة.' }),
          P('timeline-laboratory', 'lab', ['astm-e1618', 'iso-17025'], ['correlation'],
            { en: 'Timelines and laboratory analysis', ar: 'الخطوط الزمنية والتحليل المخبري' },
            { en: 'Witness accounts, alarm and building system records, media and responder notes are reconciled into a timeline, largely by hand. Debris goes with comparison samples for ignitable liquid residue analysis (ASTM E1618) in laboratories that demonstrate competence under ISO/IEC 17025.',
              ar: 'تُطابَق إفادات الشهود وسجلات الإنذار وأنظمة المبنى والوسائط وملاحظات المستجيبين لبناء خط زمني، ويجري ذلك يدوياً في الغالب. وتُرسل عينات المخلفات مع عينات المقارنة لتحليل بقايا السوائل القابلة للاشتعال (ASTM E1618) في مختبرات تثبت كفاءتها وفق ISO/IEC 17025.' }),
          P('dynamics-review', 'badge', ['nfpa-1033'], ['reconstruction', 'hypotheses'],
            { en: 'Fire dynamics, qualification and peer review', ar: 'ديناميكيات الحريق والتأهيل ومراجعة الأقران' },
            { en: 'Fire dynamics calculations and models are used to test hypotheses, with their inputs and uncertainty stated. Investigators are expected to meet recognised professional qualifications (NFPA 1033), and reports are technically reviewed by a qualified peer before release.',
              ar: 'تُستخدم حسابات ديناميكيات الحريق ونماذجها لاختبار الفرضيات، مع بيان مدخلاتها ودرجة عدم اليقين فيها. ويُنتظر من المحققين استيفاء المؤهلات المهنية المعتمدة (NFPA 1033)، وتخضع التقارير لمراجعة فنية من نظير مؤهل قبل إصدارها.' })
        ]
      }
    },

    /* 03 · Arson & Criminal Intelligence */
    'arson-intelligence': {
      practice: {
        lead: { en: 'Arson intelligence rests on consistent recording, structured comparison of cases, graded intelligence and joint working between the fire service, the police and partners. Analysts propose; investigators and supervisors decide what is pursued.',
          ar: 'تقوم الاستخبارات في جرائم الحرق العمد على التسجيل المتسق، والمقارنة المنظّمة بين القضايا، وتقييم المعلومات، والعمل المشترك بين جهاز الإطفاء والشرطة والشركاء. ويقترح المحللون، فيما يقرر المحققون والمشرفون ما تجري متابعته.' },
        items: [
          P('consistent-recording', 'ledger', ['nfpa-921'], ['linkage', 'patterns'],
            { en: 'Consistent recording of findings', ar: 'التسجيل المتسق للنتائج' },
            { en: 'Comparison across cases depends on origin, cause, method of ignition and laboratory results being recorded the same way each time. Findings reached through the systematic approach (NFPA 921) and coded consistently let similar incidents be found and compared later.',
              ar: 'تعتمد المقارنة بين القضايا على تسجيل المنشأ والسبب وطريقة الإشعال ونتائج المختبر بالطريقة ذاتها في كل مرة. فالنتائج التي يُتوصل إليها بالمنهج المنظّم (NFPA 921) وتُرمَّز بصورة متسقة تتيح لاحقاً العثور على الحوادث المتشابهة ومقارنتها.' }),
          P('case-linkage', 'link', [], ['linkage', 'network'],
            { en: 'Structured comparison and linkage review', ar: 'المقارنة المنظّمة ومراجعة الربط' },
            { en: 'Analysts compare incidents on method, time, place, target and any forensic links, and record the reasons for and against each proposed series. Associations between people, vehicles, phones and addresses are charted from sourced records, and an investigator or supervisor reviews a linkage before cases are treated as connected.',
              ar: 'يقارن المحللون الحوادث من حيث الأسلوب والزمان والمكان والهدف وأي روابط جنائية، ويوثّقون أسباب تأييد كل سلسلة مقترحة وأسباب معارضتها. وتُرسم الصلات بين الأشخاص والمركبات والهواتف والعناوين انطلاقاً من سجلات معلومة المصدر، ويراجع محقق أو مشرف الربط قبل التعامل مع القضايا بوصفها مترابطة.' }),
          P('intelligence-cycle', 'shield', [], ['integration', 'network'],
            { en: 'Graded intelligence and controlled dissemination', ar: 'تقييم المعلومات وضبط تعميمها' },
            { en: 'Information follows an intelligence cycle: it is evaluated for source reliability and content, given a handling code, analysed, and shared only with those who need it. The grading and handling code travel with each item into any product.',
              ar: 'تمر المعلومات بدورة استخبارية: تُقيَّم من حيث موثوقية المصدر والمحتوى، ويُحدَّد رمز تداولها، ثم تُحلَّل ولا تُشارَك إلا مع من يحتاج إليها. ويرافق التقييم ورمز التداول كل معلومة في أي منتج تدخل فيه.' }),
          P('joint-tasking', 'map', [], ['patterns', 'integration'],
            { en: 'Problem solving and joint tasking', ar: 'معالجة المشكلات والتكليف المشترك' },
            { en: 'Series and hot spots go to joint tasking between the fire service, the police and partners, who agree prevention, patrol and CCTV measures for a set period. Results are reviewed against a baseline and nearby areas before the measures are renewed.',
              ar: 'تُعرض السلاسل والبؤر الساخنة على آلية تكليف مشتركة بين جهاز الإطفاء والشرطة والشركاء، يُتفق فيها على تدابير الوقاية والدوريات والمراقبة بالكاميرات لفترة محددة. وتُراجَع النتائج مقارنة بخط أساس وبالمناطق المجاورة قبل تجديد التدابير.' })
        ]
      }
    },

    /* 04 · Digital & Forensic Intelligence */
    'digital-forensics': {
      practice: {
        lead: { en: 'Digital and forensic evidence is handled through recognised processes for identification, acquisition and preservation, validated laboratory methods and examination by qualified specialists, always within the legal authority.',
          ar: 'يُتعامل مع الأدلة الرقمية والجنائية وفق إجراءات معتمدة لتحديدها واستخراجها وحفظها، وطرق مخبرية مُتحقَّق من صلاحيتها، وفحص يجريه مختصون مؤهلون، وذلك دائماً في حدود السند القانوني.' },
        items: [
          P('digital-acquisition', 'cpu', ['iso-27037'], ['device'],
            { en: 'Acquisition and preservation of digital evidence', ar: 'استخراج الأدلة الرقمية وحفظها' },
            { en: 'Devices and data are identified, collected, acquired and preserved in line with recognised guidance (ISO/IEC 27037). Acquisitions are hashed, originals preserved and examinations run on verified copies, with tools and versions recorded and searches kept within the authorised window and categories.',
              ar: 'تُحدَّد الأجهزة والبيانات وتُجمع وتُستخرج وتُحفظ وفق الإرشادات المعتمدة (ISO/IEC 27037). وتُبصم المستخرجات رقمياً، وتُصان الأصول، ويجري الفحص على نسخ مُتحقَّق منها، مع تسجيل الأدوات وإصداراتها والتزام البحث بالفترة الزمنية وفئات البيانات المأذون بها.' }),
          P('cctv-recovery', 'video', [], ['cctv', 'timeline'],
            { en: 'CCTV recovery and review', ar: 'استرجاع تسجيلات المراقبة ومراجعتها' },
            { en: 'Footage is recovered before it is overwritten, exported in its original format where possible with a clock check against a reference, and reviewed by analysts who log what they viewed. Identifying a person from footage follows separate, recognised procedures.',
              ar: 'تُسترجع التسجيلات قبل الكتابة فوقها، وتُستخرج بصيغتها الأصلية حيثما أمكن مع التحقق من توقيتها مقابل مرجع زمني، ويراجعها محللون يسجّلون ما اطّلعوا عليه. أما التعرّف على الأشخاص من التسجيلات فيخضع لإجراءات مستقلة معتمدة.' }),
          P('fire-debris', 'lab', ['astm-e1618', 'iso-17025'], ['lab'],
            { en: 'Fire debris analysis in accredited laboratories', ar: 'تحليل مخلفات الحريق في مختبرات معتمدة' },
            { en: 'Fire debris is analysed for ignitable liquid residues by gas chromatography and mass spectrometry and classified under a recognised method (ASTM E1618). Laboratories demonstrate competence and validated methods under ISO/IEC 17025, and results are reported only after technical review.',
              ar: 'تُحلَّل مخلفات الحريق للكشف عن بقايا السوائل القابلة للاشتعال بالكروماتوغرافيا الغازية ومطياف الكتلة، وتُصنَّف وفق طريقة معتمدة (ASTM E1618). وتُثبت المختبرات كفاءتها وصلاحية طرقها وفق ISO/IEC 17025، ولا تُصدر النتائج إلا بعد المراجعة الفنية.' }),
          P('custody-timeline', 'lock', [], ['timeline', 'device', 'lab'],
            { en: 'Chain of custody and the combined timeline', ar: 'سلسلة الحيازة والخط الزمني الموحّد' },
            { en: 'Every exhibit and copy is tracked through a continuous chain of custody. Investigators combine device, video, log and laboratory events into one timeline, reconciling clocks and noting uncertainty, often by hand and across separate tools.',
              ar: 'يُتتبَّع كل دليل وكل نسخة عبر سلسلة حيازة متصلة. ويجمع المحققون أحداث الأجهزة والتسجيلات المرئية والسجلات والمختبر في خط زمني واحد، مع مواءمة التوقيتات وبيان درجة عدم اليقين، وكثيراً ما يجري ذلك يدوياً وعبر أدوات متفرقة.' })
        ]
      }
    },

    /* 05 · Insurance & Financial Fraud Investigation */
    'insurance-fraud': {
      practice: {
        lead: { en: 'Fire claims are handled by insurers, who refer suspected fraud to their special investigation teams and, where a crime may have been committed, to the authorities. The claim decision, the criminal investigation and the origin and cause each stay with their own owner.',
          ar: 'تتولى شركات التأمين معالجة مطالبات الحريق، وتحيل حالات الاحتيال المشتبه بها إلى فرق التحقيق المتخصصة لديها، وإلى الجهات المختصة حين يُحتمل وقوع جريمة. ويبقى قرار المطالبة والتحقيق الجنائي وتحديد المنشأ والسبب كلٌّ لدى الجهة المسؤولة عنه.' },
        items: [
          P('claims-referral', 'doc', [], ['claims', 'indicators'],
            { en: 'Claims handling and referral', ar: 'معالجة المطالبات وإحالتها' },
            { en: 'Claims handlers progress claims through the normal process and refer those with unexplained features to a special investigation team, against referral criteria set by the insurer. The policyholder is kept informed and treated fairly throughout.',
              ar: 'يمضي مسؤولو المطالبات بالمطالبات وفق المسار المعتاد، ويحيلون ما يتضمن جوانب غير مفسَّرة إلى فريق التحقيق المتخصص بناءً على معايير إحالة تحددها شركة التأمين. ويُطلَع حامل الوثيقة على المستجدات ويُعامَل بإنصاف طوال الإجراءات.' }),
          P('special-investigation', 'search', ['nfpa-921'], ['motive', 'claims'],
            { en: 'Special investigation', ar: 'التحقيق المتخصص' },
            { en: 'Special investigation teams review the policy history, the financial position, statements and the fire investigator’s origin and cause findings, reached under the systematic approach (NFPA 921), and interview the policyholder where needed. Their findings inform the insurer’s claim decision.',
              ar: 'تراجع فرق التحقيق المتخصصة سجل الوثيقة والوضع المالي والإفادات ونتائج محقق الحريق بشأن المنشأ والسبب، التي يُتوصل إليها بالمنهج المنظّم (NFPA 921)، وتقابل حامل الوثيقة عند الحاجة. وتُسهم نتائجها في قرار شركة التأمين بشأن المطالبة.' }),
          P('indicator-prompts', 'list', [], ['indicators', 'motive'],
            { en: 'Fraud indicators as prompts', ar: 'مؤشرات الاحتيال بوصفها منبّهات' },
            { en: 'Insurers and investigators use recognised fraud indicators (financial, behavioural and circumstantial) to decide what to ask next. Sound practice records, beside each indicator, the innocent explanation that was considered.',
              ar: 'تستعين شركات التأمين والمحققون بمؤشرات احتيال معروفة، مالية وسلوكية وظرفية، لتحديد الأسئلة التالية. وتقتضي الممارسة السليمة أن يُوثَّق إلى جانب كل مؤشر التفسير البريء الذي جرى النظر فيه.' }),
          P('history-checks', 'network', [], ['entities'],
            { en: 'History checks through lawful routes', ar: 'التحقق من السوابق عبر المسارات المشروعة' },
            { en: 'Previous claims, company records and earlier incidents are checked through shared claims registers where they exist, official registries and requests to the authorities, each under its legal gateway. Matches are verified by the investigator before they are relied on.',
              ar: 'يُتحقق من المطالبات السابقة وسجلات الشركات والحوادث السابقة عبر سجلات المطالبات المشتركة حيثما وُجدت، والسجلات الرسمية، والطلبات الموجّهة إلى الجهات المختصة، كلٌّ وفق مساره القانوني. ويتحقق المحقق من المطابقات قبل الاعتماد عليها.' })
        ]
      }
    },

    /* 06 · Fire Prevention & Risk Assessment */
    'prevention-risk': {
      practice: {
        lead: { en: 'Prevention is organised as community risk reduction: services assess the risks in their area, plan inspection, code enforcement and public education to address them, and review the effect.',
          ar: 'تُنظَّم الوقاية بوصفها عملاً للحد من مخاطر المجتمع: تقيّم الجهات المخاطر في نطاقها، وتخطط أعمال التفتيش وإنفاذ الاشتراطات والتوعية العامة لمعالجتها، ثم تراجع أثرها.' },
        items: [
          P('community-risk', 'map', ['nfpa-1730'], ['predictive', 'history'],
            { en: 'Community risk assessment', ar: 'تقييم مخاطر المجتمع' },
            { en: 'Services assess risk across their area from incident history, building and occupancy data and the groups most exposed, and use the assessment to set prevention priorities and resources (NFPA 1730).',
              ar: 'تقيّم الجهات المخاطر في نطاقها استناداً إلى سجل الحوادث وبيانات المباني والإشغال والفئات الأكثر عرضة، وتعتمد على هذا التقييم في تحديد أولويات الوقاية ومواردها (NFPA 1730).' }),
          P('risk-based-inspection', 'badge', [], ['prioritise', 'profile'],
            { en: 'Risk-based inspection programmes', ar: 'برامج التفتيش القائمة على المخاطر' },
            { en: 'Inspection frequencies are set by occupancy type and risk, with any statutory intervals as the minimum. Planners build the programme from the building register, inspection history and complaints, and inspectors adjust it with local knowledge.',
              ar: 'تُحدَّد وتيرة التفتيش بحسب نوع الإشغال ومستوى المخاطر، مع اعتبار الفترات النظامية، حيثما وُجدت، حداً أدنى. ويبني المخططون البرنامج من سجل المباني وسجل التفتيش والشكاوى، ويعدّله المفتشون بما لديهم من معرفة محلية.' }),
          P('premises-files', 'building', [], ['profile'],
            { en: 'Premises files and code enforcement', ar: 'ملفات المنشآت وإنفاذ الاشتراطات' },
            { en: 'Each premises has a file of registrations, plans, licences, system certificates and inspection findings. Inspectors verify conditions on site, record defects and follow them up through code enforcement until they are put right.',
              ar: 'لكل منشأة ملف يضم التسجيلات والمخططات والتراخيص وشهادات الأنظمة ونتائج التفتيش. ويتحقق المفتشون من الظروف في الموقع، ويسجّلون المخالفات ويتابعونها عبر إنفاذ الاشتراطات حتى تُصحَّح.' }),
          P('lessons-evaluation', 'pulse', [], ['history', 'predictive'],
            { en: 'Lessons from incidents and evaluation', ar: 'الدروس المستفادة من الحوادث وتقييم الأثر' },
            { en: 'Investigation findings and trends in recorded incidents feed public education and targeted campaigns. Sound programmes set a baseline and a comparison area before they start, so their effect can be separated from seasons and trends.',
              ar: 'تُغذّي نتائج التحقيقات واتجاهات الحوادث المسجلة أعمال التوعية العامة والحملات الموجّهة. وتحدد البرامج الرصينة خط أساس ومنطقة مقارنة قبل انطلاقها، ليتسنى فصل أثرها عن تأثير المواسم والاتجاهات العامة.' })
        ]
      }
    },

    /* 07 · AI & Agentic Investigation */
    'ai-agentic': {
      practice: {
        lead: { en: 'Case work rests on structured case files, controlled procedures, custody records and reports written and reviewed by qualified people. Assistive tools would work inside these controls, never around them.',
          ar: 'يقوم العمل على القضايا على ملفات منظّمة، وإجراءات مضبوطة، وسجلات حيازة، وتقارير يكتبها ويراجعها أشخاص مؤهلون. وأي أدوات مساعِدة ينبغي أن تعمل ضمن هذه الضوابط، لا أن تلتف عليها.' },
        items: [
          P('case-file', 'folder', [], ['review', 'assistant'],
            { en: 'Case files and supervisory review', ar: 'ملفات القضايا والمراجعة الإشرافية' },
            { en: 'Investigators keep the case file to the service’s standard: statements, exhibits, photographs, results and decisions. Tasks are planned and recorded in a decision log, and supervisors review the file at set points, checking it against the procedure by hand.',
              ar: 'يحتفظ المحققون بملف القضية وفق المعيار المعتمد لدى الجهة: الإفادات والأحراز والصور والنتائج والقرارات. وتُخطَّط المهام وتُوثَّق في سجل القرارات، ويراجع المشرفون الملف في مراحل محددة ويطابقونه مع الإجراء يدوياً.' }),
          P('custody-records', 'lock', ['iso-27037', 'iso-17025'], ['custody'],
            { en: 'Chain-of-custody records', ar: 'سجلات سلسلة الحيازة' },
            { en: 'Every exhibit carries a unique reference and seal, and every transfer is signed and time-stamped. Digital copies carry their acquisition hash (ISO/IEC 27037), and laboratories record receipt and continuity within their quality system (ISO/IEC 17025).',
              ar: 'يحمل كل حرز مرجعاً فريداً وختماً، ويُوقَّع كل نقل ويُؤرَّخ. وتحمل النسخ الرقمية بصمة استخراجها (ISO/IEC 27037)، وتسجّل المختبرات الاستلام واستمرارية الحيازة ضمن نظام الجودة لديها (ISO/IEC 17025).' }),
          P('document-control', 'openbook', ['nfpa-921', 'nfpa-1033'], ['knowledge'],
            { en: 'Controlled procedures and guidance', ar: 'الإجراءات والأدلة الإرشادية المضبوطة' },
            { en: 'Standards, procedures, forms and bulletins are held as controlled documents with an owner, a version and a review date. Investigators work to the current approved version, to the recognised method (NFPA 921) and to the qualifications of the role (NFPA 1033).',
              ar: 'تُدار المعايير والإجراءات والنماذج والنشرات بوصفها وثائق مضبوطة لها مالك وإصدار وتاريخ مراجعة. ويعمل المحققون وفق الإصدار المعتمد الساري، والمنهج المعترف به (NFPA 921)، ومؤهلات الدور (NFPA 1033).' }),
          P('statements-reports', 'doc', [], ['statements', 'reporting'],
            { en: 'Statements, reports and peer review', ar: 'الإفادات والتقارير ومراجعة الأقران' },
            { en: 'Interviews are recorded, and the interviewer writes up or summarises the account and checks the summary against the recording. Reports are written from the case record, technically reviewed by a qualified peer and signed by the investigator.',
              ar: 'تُسجَّل المقابلات، ويُدوّن المحقق الذي أجراها الإفادة أو يلخصها ثم يطابق الملخص مع التسجيل. وتُكتب التقارير انطلاقاً من سجل القضية، ويراجعها فنياً نظير مؤهل، ويوقّعها المحقق.' })
        ]
      }
    }
  };

  return { schema: 'fain.industry/1', reviewed: '2026-12-07', status: 'draft', areas, domains };
});
