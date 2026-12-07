'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: CURRENT INDUSTRY PRACTICE AND
   IMPLEMENTATION CONSIDERATIONS (fain.industry/1)

   The content of two sections of every domain page:
     - practice:        how the work is done today, in general and well-established terms,
                        citing only the method references in references.js (`refs`). No
                        standard's text is reproduced, and no statistic, named organisation's
                        practice, deployment or claim of adoption is made.
     - considerations:  what a service needs in place before relying on the domain's
                        capabilities, one item for each of the five areas below.

   `uses` names the use cases of the domain (content/<domain>.js) each item bears on; every use
   case of a domain appears in at least one practice item and at least one consideration
   (checked by test/industry.test.js).

   AI informs. People decide: no item words AI or analytics as deciding anything; a named role
   decides. Internal status: awaiting subject matter expert validation.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_INDUSTRY = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* a practice item and an implementation consideration */
  const P = (id, icon, refs, uses, title, text) => ({ id, icon, title, text, refs, uses });
  const C = (id, area, uses, title, text) => ({ id, area, title, text, uses });

  /* the five areas every domain's considerations cover, once each */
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
      },
      considerations: {
        lead: { en: 'What a service needs in place before command, cover, monitoring or reconnaissance tools are relied on during a live incident.',
          ar: 'ما ينبغي أن تهيّئه الجهة قبل الاعتماد على أدوات القيادة والتغطية والرصد والاستطلاع أثناء حادث فعلي.' },
        items: [
          C('risk-records', 'data', ['command', 'response'],
            { en: 'Current, address-matched records and reliable times', ar: 'سجلات محدّثة مرتبطة بالعناوين وتوقيتات موثوقة' },
            { en: 'A live picture is only as good as its pre-incident plans, hazard records and building data, which age at different rates. Each record needs a date, an owner and a reliable address match, and call, turnout and arrival times must be stamped consistently before components can be compared.',
              ar: 'لا تتجاوز جودة الصورة الحية جودة خطط ما قبل الحادث وسجلات المخاطر وبيانات المباني، وهي تتقادم بوتيرة متفاوتة. لذا يحتاج كل سجل إلى تاريخ ومالك وربط دقيق بالعنوان، كما يجب توحيد تسجيل أوقات البلاغ والتحرك والوصول قبل مقارنة المكوّنات.' }),
          C('reading-indications', 'skills', ['monitoring', 'resources', 'recon'],
            { en: 'Reading and challenging an indication', ar: 'قراءة المؤشر ومساءلته' },
            { en: 'Commanders and duty officers need the competence to read what an alert, a cover estimate or an aerial image does and does not show, to treat a missing reading as a warning, and to act on their own judgement when the indication and the scene disagree. Remote pilots need recognised qualifications for the aircraft and conditions they operate in.',
              ar: 'يحتاج القادة والضباط المناوبون إلى الكفاءة في فهم ما يُظهره التنبيه أو تقدير التغطية أو الصورة الجوية وما لا يُظهره، وفي التعامل مع القراءة المفقودة بوصفها إنذاراً، وفي الاحتكام إلى تقديرهم حين يتعارض المؤشر مع الواقع الميداني. كما يحتاج قادة الطائرات عن بُعد إلى مؤهلات معتمدة تناسب الطائرات والظروف التي يعملون فيها.' }),
          C('thresholds-log', 'governance', ['monitoring', 'resources', 'response', 'command'],
            { en: 'Owned thresholds and a decision log', ar: 'عتبات لها مالك وسجل للقرارات' },
            { en: 'Alert thresholds, cover weightings and response targets need a named owner, a documented basis and review after significant incidents. Each indication and each command decision is logged with its time, so the debrief and any later investigation can see what was known and when.',
              ar: 'تحتاج عتبات التنبيه وأوزان التغطية وأهداف الاستجابة إلى مالك محدد وأساس موثّق ومراجعة بعد الحوادث الكبيرة. ويُسجَّل كل مؤشر وكل قرار قيادي مع توقيته، ليتبيّن في المراجعة اللاحقة وفي أي تحقيق ما كان معلوماً ومتى.' }),
          C('imagery-telemetry', 'legal', ['recon', 'monitoring'],
            { en: 'Lawful use of imagery and crew data', ar: 'الاستخدام المشروع للصور وبيانات الطواقم' },
            { en: 'Aerial imagery captures bystanders and neighbouring property, and crew telemetry is personal data. Flights follow aviation rules and any restrictions in force; use beyond the incident needs a lawful basis, set retention and agreement with staff representatives. Footage that may become evidence is preserved and handed over with its record.',
              ar: 'تلتقط الصور الجوية المارة والممتلكات المجاورة، وتُعد بيانات الطواقم بيانات شخصية. لذا تلتزم الرحلات باشتراطات الطيران وأي قيود سارية، ويتطلب أي استخدام يتجاوز الحادث سنداً قانونياً ومدة حفظ محددة وتوافقاً مع ممثلي العاملين. أما التسجيلات التي قد تصبح أدلة فتُحفظ وتُسلَّم مع سجلها.' }),
          C('one-picture', 'integration', ['command', 'resources', 'recon'],
            { en: 'One picture from existing systems', ar: 'صورة واحدة من الأنظمة القائمة' },
            { en: 'The value lies in connecting what already exists: call handling and dispatch, appliance location, inspection and pre-incident plan systems, sensor and video feeds, and the incident record. Interfaces must keep working on a degraded network and fall back to radio and paper without losing the log.',
              ar: 'تكمن القيمة في ربط ما هو قائم أصلاً: أنظمة استقبال البلاغات والإرسال، ومواقع الآليات، وأنظمة التفتيش وخطط ما قبل الحادث، وبث المستشعرات والفيديو، وسجل الحادث. ويجب أن تستمر الواجهات في العمل عند ضعف الشبكة، وأن تتيح العودة إلى اللاسلكي والورق دون فقدان السجل.' })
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
      },
      considerations: {
        lead: { en: 'What a service needs in place before documentation, correlation, hypothesis and modelling tools support an origin and cause investigation.',
          ar: 'ما ينبغي أن تهيّئه الجهة قبل أن تُستخدم أدوات التوثيق والربط واختبار الفرضيات والنمذجة لدعم التحقيق في المنشأ والسبب.' },
        items: [
          C('capture-clocks', 'data', ['documentation', 'correlation'],
            { en: 'Capture standards and clock references', ar: 'معايير الالتقاط والمراجع الزمنية' },
            { en: 'Documentation and correlation tools need images and scans hashed at capture, a scene plan to measure coverage against, and the clock reference of every log and video recorded when it is collected. Without them, coverage checks and suggested offsets rest on assumptions.',
              ar: 'تحتاج أدوات التوثيق والربط إلى صور ومسوحات تُبصم رقمياً عند الالتقاط، ومخطط للمسرح تُقاس التغطية عليه، وتسجيل المرجع الزمني لكل سجل وتسجيل مرئي عند جمعه. ومن دون ذلك تقوم فحوص التغطية وفروق التوقيت المقترحة على افتراضات.' }),
          C('reading-models', 'skills', ['reconstruction', 'documentation', 'hypotheses'],
            { en: 'Competence to read and challenge outputs', ar: 'الكفاءة في قراءة المخرجات ومساءلتها' },
            { en: 'Investigators need to judge whether a model’s inputs are sound, recognise that a good fit can come from different inputs, and notice when a suggested annotation or a pattern reading rests on expectation. This builds on the qualifications already expected of the role.',
              ar: 'يحتاج المحققون إلى الحكم على سلامة مدخلات النموذج، وإدراك أن التطابق الجيد قد ينتج عن مدخلات مختلفة، والتنبه إلى أن التعليق المقترح أو قراءة الأنماط قد تتأثر بالتوقعات المسبقة. ويُبنى ذلك على المؤهلات المطلوبة أصلاً لهذا الدور.' }),
          C('observations-first', 'governance', ['hypotheses', 'documentation', 'reconstruction'],
            { en: 'Own observations first, every response logged', ar: 'الملاحظات الذاتية أولاً وتوثيق كل استجابة' },
            { en: 'To limit anchoring, the investigator records their own observations before any suggestion is shown, and every suggestion and response is logged. Models and tools are validated for the scenarios they are used in, with versions recorded, and the hypothesis matrix remains the investigator’s working record.',
              ar: 'للحد من أثر الانطباع الأول، يسجّل المحقق ملاحظاته قبل عرض أي اقتراح، وتُوثَّق كل الاقتراحات والاستجابات لها. وتُعتمد النماذج والأدوات للسيناريوهات التي تُستخدم فيها مع تسجيل إصداراتها، وتبقى مصفوفة الفرضيات سجل العمل الخاص بالمحقق.' }),
          C('defensible', 'legal', ['hypotheses', 'reconstruction', 'correlation'],
            { en: 'Disclosure and scrutiny in court', ar: 'الإفصاح والصمود أمام التدقيق القضائي' },
            { en: 'Any analytic or model that contributed to the reasoning may be disclosed and examined, so the investigator must be able to explain its role, inputs, version and limits. The determination, including a classification as undetermined, is the investigator’s and must stand on the evidence.',
              ar: 'قد يُطلب الإفصاح عن أي تحليل أو نموذج أسهم في الاستدلال وإخضاعه للفحص، لذا يجب أن يكون المحقق قادراً على شرح دوره ومدخلاته وإصداره وحدوده. ويبقى التحديد، بما في ذلك تصنيف السبب غير محدد، قرار المحقق، ويجب أن يستند إلى الأدلة.' }),
          C('case-record', 'integration', ['documentation', 'correlation'],
            { en: 'Linked to evidence and case records', ar: 'الربط بسجلات الأدلة والقضية' },
            { en: 'Scene media, scans, logs, statements and laboratory results should reach one case record with their provenance, rather than being re-keyed. Derived models must record what they were built from, and the custody log and evidence register remain the authoritative records.',
              ar: 'ينبغي أن تصل وسائط المسرح والمسوحات والسجلات والإفادات ونتائج المختبر إلى سجل قضية واحد مع بيان مصدرها، بدلاً من إعادة إدخالها يدوياً. ويجب أن يوثّق كل نموذج مشتق ما بُني عليه، ويبقى سجل الحيازة وسجل الأدلة المرجعين المعتمدين.' })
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
      },
      considerations: {
        lead: { en: 'What a service and its partners need in place before linkage, network, pattern and integration tools inform intelligence work.',
          ar: 'ما ينبغي أن تهيّئه الجهة وشركاؤها قبل أن تُسهم أدوات الربط وتحليل الشبكات والأنماط وتكامل المعلومات في العمل الاستخباري.' },
        items: [
          C('comparable-records', 'data', ['linkage', 'patterns', 'integration'],
            { en: 'Comparable, graded records', ar: 'سجلات قابلة للمقارنة ومُقيَّمة' },
            { en: 'Linkage and pattern analysis are only as good as the features recorded for each incident. Agreed coding for method, target and time, laboratory results attached to the incident and a grade on every report keep weak or missing data visible instead of quietly shaping the result.',
              ar: 'لا تتجاوز جودة تحليل الربط والأنماط جودة الخصائص المسجلة لكل حادث. فالترميز المتفق عليه للأسلوب والهدف والتوقيت، وإرفاق نتائج المختبر بالحادث، وتقييم كل تقرير، أمور تُبقي البيانات الضعيفة أو الناقصة ظاهرة بدلاً من أن تؤثر في النتيجة دون أن يُلحظ ذلك.' }),
          C('analytic-competence', 'skills', ['linkage', 'network', 'patterns'],
            { en: 'Analytic competence and bias awareness', ar: 'الكفاءة التحليلية والوعي بالتحيز' },
            { en: 'Analysts need recognised competence in linkage analysis, intelligence grading and network interpretation: telling association from involvement and a small sample from a trend, and arguing the case against a link as well as for it.',
              ar: 'يحتاج المحللون إلى كفاءة معتمدة في تحليل الربط وتقييم المعلومات وتفسير الشبكات، بما يمكّنهم من التمييز بين الصلة والتورط، وبين العينة الصغيرة والاتجاه الفعلي، ومن عرض الحجج ضد الربط بقدر عرض الحجج المؤيدة له.' }),
          C('link-decisions', 'governance', ['linkage', 'network', 'patterns', 'integration'],
            { en: 'Recorded link decisions and review', ar: 'توثيق قرارات الربط ومراجعتها' },
            { en: 'Every suggested link, grading and dissemination choice needs a named decision-maker and a log. Focus areas are time-limited and reviewed for displacement and for the feedback that comes from where patrols already go, and matching rules have a named owner.',
              ar: 'يحتاج كل ربط مقترح وكل تقييم وكل قرار تعميم إلى صاحب قرار محدد وسجل يوثّقه. وتكون مناطق التركيز محددة المدة، وتُراجَع لرصد انتقال الحوادث إلى مناطق أخرى وأثر التغذية الراجعة الناتج عن تركّز الدوريات، ويكون لقواعد المطابقة مالك محدد.' }),
          C('proportionality', 'legal', ['network', 'integration'],
            { en: 'Necessity, proportionality and legal authority', ar: 'الضرورة والتناسب والسند القانوني' },
            { en: 'Linking people, vehicles and communications uses personal data and may need specific legal authority. Each step must be necessary and proportionate, witnesses and household members must not become subjects, and every link must withstand disclosure.',
              ar: 'ينطوي ربط الأشخاص والمركبات والاتصالات على معالجة بيانات شخصية، وقد يتطلب سنداً قانونياً خاصاً. ويجب أن تكون كل خطوة ضرورية ومتناسبة، وألا يتحول الشهود وأفراد الأسر إلى أشخاص محل اشتباه، وأن يصمد كل ربط عند الإفصاح.' }),
          C('information-sharing', 'integration', ['integration', 'linkage'],
            { en: 'Sharing across agencies', ar: 'تبادل المعلومات بين الجهات' },
            { en: 'Fire incident records, police intelligence and partner records sit in separate systems. Integration needs information-sharing agreements, common identifiers for incidents and locations, and handling codes that travel with every item into any shared product.',
              ar: 'تتوزع سجلات حوادث الحريق والمعلومات الشرطية وسجلات الشركاء على أنظمة منفصلة. ويتطلب التكامل اتفاقيات لتبادل المعلومات، ومعرّفات موحّدة للحوادث والمواقع، ورموز تداول ترافق كل معلومة في أي منتج مشترك.' })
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
      },
      considerations: {
        lead: { en: 'What a service needs in place before device, video, laboratory and timeline tools support an examination that may be tested in court.',
          ar: 'ما ينبغي أن تهيّئه الجهة قبل أن تدعم أدوات الأجهزة والتسجيلات المرئية والمختبر والخط الزمني فحصاً قد يُختبر أمام القضاء.' },
        items: [
          C('exports-clocks', 'data', ['timeline', 'cctv', 'device'],
            { en: 'Original exports, hashes and clock checks', ar: 'الاستخراج الأصلي والبصمات وفحص التوقيت' },
            { en: 'Timeline and re-identification tools need original-format exports with their metadata, a clock check recorded at every export, and the acquisition hash carried onto every working copy. A missing reference must stay visible as uncertainty rather than be filled in.',
              ar: 'تحتاج أدوات الخط الزمني وإعادة التعرّف إلى مستخرجات بصيغتها الأصلية مع بياناتها الوصفية، وفحص توقيت مسجّل عند كل استخراج، وبصمة الاستخراج منقولة إلى كل نسخة عمل. ويجب أن يبقى غياب المرجع الزمني ظاهراً بوصفه عدم يقين، لا أن يُستكمل بالتقدير.' }),
          C('specialist-competence', 'skills', ['device', 'cctv', 'lab'],
            { en: 'Specialist competence and informed questioning', ar: 'الكفاءة التخصصية والمساءلة الواعية' },
            { en: 'Examiners and analysts need demonstrated competence in the tools and methods they use, and the ability to explain what a suggestion, a similarity value or a pattern indication can and cannot support. Investigators need enough understanding to ask the right questions of each result.',
              ar: 'يحتاج الفاحصون والمحللون إلى كفاءة مثبتة في الأدوات والطرق التي يستخدمونها، وإلى القدرة على شرح ما يمكن أن يدعمه الاقتراح أو قيمة التشابه أو مؤشر النمط وما لا يمكن. كما يحتاج المحققون إلى فهم كافٍ لطرح الأسئلة الصحيحة على كل نتيجة.' }),
          C('validated-tools', 'governance', ['lab', 'cctv', 'device'],
            { en: 'Validated tools within scope', ar: 'أدوات مُتحقَّق منها ضمن النطاق' },
            { en: 'Analytic tools used on evidence should be validated for the task, with known error rates where they can be measured, version control and a named owner. Laboratory work stays within the accreditation scope, and preliminary results are not released into the case before technical review.',
              ar: 'ينبغي التحقق من صلاحية الأدوات التحليلية المستخدمة على الأدلة للمهمة المحددة، مع معرفة معدلات الخطأ حيثما أمكن قياسها، وضبط الإصدارات، وتحديد مالك لكل أداة. ويبقى العمل المخبري ضمن نطاق الاعتماد، ولا تُدرج النتائج الأولية في القضية قبل المراجعة الفنية.' }),
          C('authority-disclosure', 'legal', ['device', 'cctv', 'timeline'],
            { en: 'Legal authority, collateral intrusion and disclosure', ar: 'السند القانوني والتدخل في خصوصية الغير والإفصاح' },
            { en: 'Every search must stay within the authority’s window and categories, with a defined route to legal review for third-party and possibly privileged material. Tools, versions, offsets and decisions are recorded so the court and the defence can examine how each item was found and interpreted.',
              ar: 'يجب أن يلتزم كل بحث بالفترة وفئات البيانات المحددة في السند القانوني، مع مسار محدد للمراجعة القانونية للمواد العائدة للغير أو التي قد تكون مشمولة بالسرية المهنية. وتُسجَّل الأدوات وإصداراتها وفروق التوقيت والقرارات، ليتمكن القضاء والدفاع من فحص كيفية العثور على كل عنصر وتفسيره.' }),
          C('traceable-chain', 'integration', ['timeline', 'lab'],
            { en: 'One chain from exhibit to timeline', ar: 'سلسلة واحدة من الدليل إلى الخط الزمني' },
            { en: 'Examination tools, the laboratory information system, the evidence register and the case file need shared identifiers, so a timeline event can be traced to its exhibit, copy, hash and examiner without re-keying. Original timestamps travel alongside any adjustment.',
              ar: 'تحتاج أدوات الفحص ونظام معلومات المختبر وسجل الأدلة وملف القضية إلى معرّفات مشتركة، بحيث يمكن تتبّع أي حدث في الخط الزمني إلى دليله ونسخته وبصمته وفاحصه دون إعادة إدخال. وتبقى التوقيتات الأصلية مرافقة لأي تعديل.' })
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
      },
      considerations: {
        lead: { en: 'What insurers and authorities need in place before claims, motive, indicator and entity tools inform a referral decision.',
          ar: 'ما ينبغي أن تهيّئه شركات التأمين والجهات المختصة قبل أن تُسهم أدوات المطالبات والدوافع والمؤشرات والصلات في قرار الإحالة.' },
        items: [
          C('match-quality', 'data', ['entities', 'claims'],
            { en: 'Match quality and minimised exchange', ar: 'جودة المطابقة وتقليل البيانات المتبادلة' },
            { en: 'Entity and claims-history analysis depends on clean identifiers across insurers, registries and incident records. Match quality must be shown, partial matches marked as such, and only the data needed for the stated purpose exchanged.',
              ar: 'يعتمد تحليل الصلات وسجل المطالبات على معرّفات سليمة لدى شركات التأمين والسجلات الرسمية وسجلات الحوادث. ويجب إظهار جودة المطابقة، ووسم المطابقات الجزئية بوصفها كذلك، والاقتصار في التبادل على البيانات اللازمة للغرض المعلن.' }),
          C('fair-reading', 'skills', ['indicators', 'motive', 'claims'],
            { en: 'Reading indicators fairly', ar: 'قراءة المؤشرات بإنصاف' },
            { en: 'Handlers and investigators need the competence to explain a flag, weigh innocent explanations, read financial records in context and uphold the presumption of innocence. The analysis of accounts and borrowing calls for recognised financial investigation qualifications.',
              ar: 'يحتاج مسؤولو المطالبات والمحققون إلى الكفاءة في شرح أي تنبيه، وموازنة التفسيرات البريئة، وقراءة السجلات المالية في سياقها، وصون قرينة البراءة. كما يتطلب تحليل الحسابات والاقتراض مؤهلات معتمدة في التحقيق المالي.' }),
          C('indicator-owner', 'governance', ['indicators', 'claims'],
            { en: 'Fairness testing and locked decisions', ar: 'اختبار الإنصاف وتثبيت القرارات' },
            { en: 'The indicator set needs a named owner, testing for disparate impact before use and at intervals, and monitoring of flag rates across groups. No claim is declined, delayed or referred by a rule alone, and a recorded decision is reopened only by a supervising role, with a reason.',
              ar: 'تحتاج مجموعة المؤشرات إلى مالك محدد، واختبار للأثر غير المتكافئ قبل الاستخدام وعلى فترات منتظمة، ومتابعة لمعدلات التنبيه بين الفئات المختلفة. ولا تُرفض أي مطالبة أو تُؤخَّر أو تُحال بموجب قاعدة وحدها، ولا يُعاد فتح القرار المسجّل إلا من دور إشرافي مع بيان السبب.' }),
          C('gateways-fairness', 'legal', ['entities', 'motive', 'claims'],
            { en: 'Legal gateways, fair treatment and separate decisions', ar: 'المسارات القانونية والمعاملة العادلة والفصل بين القرارات' },
            { en: 'Data moves between insurers, registries and authorities only through the applicable legal gateways and for a stated purpose. Fair treatment rules govern how a policyholder is questioned, and the claim decision stays separate from any criminal referral.',
              ar: 'لا تنتقل البيانات بين شركات التأمين والسجلات الرسمية والجهات المختصة إلا عبر المسارات القانونية المعتمدة ولغرض معلن. وتحكم قواعد المعاملة العادلة طريقة استيضاح حامل الوثيقة، ويبقى قرار المطالبة منفصلاً عن أي إحالة جنائية.' }),
          C('claims-workflow', 'integration', ['claims', 'indicators', 'entities'],
            { en: 'Within the claims workflow', ar: 'ضمن مسار عمل المطالبات' },
            { en: 'Indicators and link analysis add value only inside the claims and case management systems handlers already use, with referrals, information requests and outcomes recorded in one place. Outcomes feed back into the periodic review of the indicator set.',
              ar: 'لا تضيف المؤشرات وتحليل الصلات قيمة إلا إذا عملت ضمن أنظمة المطالبات وإدارة القضايا التي يستخدمها المسؤولون أصلاً، مع تسجيل الإحالات وطلبات المعلومات والنتائج في موضع واحد. وتُغذّي النتائج المراجعة الدورية لمجموعة المؤشرات.' })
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
      },
      considerations: {
        lead: { en: 'What a service needs in place before risk scores, building profiles and suggested programmes inform where inspectors go.',
          ar: 'ما ينبغي أن تهيّئه الجهة قبل أن تُسهم درجات المخاطر وملفات المباني والبرامج المقترحة في توجيه المفتشين.' },
        items: [
          C('register-quality', 'data', ['predictive', 'profile'],
            { en: 'A dated, owned building register', ar: 'سجل مبانٍ مؤرَّخ له مالك' },
            { en: 'Scores and profiles depend on a building register in which every record carries a date and has an owner for its quality. Changes of use, subdivision and impaired systems need a route into the register, or missing records will read as low risk.',
              ar: 'تعتمد الدرجات والملفات على سجل مبانٍ يحمل فيه كل قيد تاريخاً، ويكون لجودته مالك محدد. وتحتاج تغييرات الاستخدام والتقسيم وتعطّل الأنظمة إلى مسار واضح للوصول إلى السجل، وإلا قُرئ غياب القيود على أنه انخفاض في المخاطر.' }),
          C('reading-scores', 'skills', ['predictive', 'profile', 'history'],
            { en: 'Reading a score and its risk factors', ar: 'قراءة الدرجة وعوامل الخطر وراءها' },
            { en: 'Planners and inspectors need the competence to read the risk factors behind a score and its data confidence, to recognise a pattern as an association rather than a cause, and to set an indication aside, with a reason, on the strength of what they find on site.',
              ar: 'يحتاج المخططون والمفتشون إلى الكفاءة في قراءة عوامل الخطر وراء الدرجة ومستوى الثقة في بياناتها، وفي إدراك أن النمط ارتباط لا سببية، وفي تنحية المؤشر جانباً، مع بيان السبب، استناداً إلى ما يجدونه في الموقع.' }),
          C('model-owner', 'governance', ['predictive', 'prioritise'],
            { en: 'Model ownership, calibration and fairness', ar: 'ملكية النموذج ومعايرته وإنصافه' },
            { en: 'A named owner checks calibration against observed incidents at agreed intervals, reviews error rates by sector and occupancy type, and records each recalibration. Overrides and changes to the programme are logged beside the indication that preceded them.',
              ar: 'يتحقق مالك محدد من معايرة النموذج مقارنة بالحوادث الفعلية على فترات متفق عليها، ويراجع معدلات الخطأ بحسب القطاع ونوع الإشغال، ويوثّق كل إعادة معايرة. وتُسجَّل التجاوزات والتعديلات على البرنامج إلى جانب المؤشر الذي سبقها.' }),
          C('statutory-basis', 'legal', ['prioritise', 'profile'],
            { en: 'Statutory basis and transparency for owners', ar: 'السند النظامي والشفافية تجاه الملاك' },
            { en: 'Inspection and enforcement rest on the service’s statutory powers, not on a score. Owners and occupiers should be able to learn which records placed their premises in the programme and have them corrected, and personal data in the register needs a lawful basis.',
              ar: 'يستند التفتيش والإنفاذ إلى الصلاحيات النظامية للجهة، لا إلى درجة المخاطر. وينبغي أن يتمكن الملاك والشاغلون من معرفة القيود التي أدرجت منشآتهم في البرنامج وتصحيحها، كما تحتاج أي بيانات شخصية في السجل إلى سند قانوني.' }),
          C('inspection-systems', 'integration', ['prioritise', 'history', 'profile'],
            { en: 'Within inspection planning and records', ar: 'ضمن تخطيط التفتيش وسجلاته' },
            { en: 'Scores, profiles and suggested weeks should sit within the inspection planning and records systems the service already uses, so that each visit updates the register and the next indication. Incident and investigation records need a common premises identifier to feed historical analysis.',
              ar: 'ينبغي أن تعمل الدرجات والملفات والأسابيع المقترحة ضمن أنظمة تخطيط التفتيش وسجلاته المستخدمة لدى الجهة، بحيث تُحدِّث كل زيارة السجل والمؤشر التالي. كما تحتاج سجلات الحوادث والتحقيقات إلى معرّف موحّد للمنشأة لتغذية تحليل الأنماط السابقة.' })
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
      },
      considerations: {
        lead: { en: 'What a service needs in place before assistants and agents check, cite, summarise or prepare reports within a case file. AI informs. People decide.',
          ar: 'ما ينبغي أن تهيّئه الجهة قبل أن يتولى المساعدون والوكلاء الأذكياء التدقيق أو الاستشهاد أو التلخيص أو إعداد التقارير داخل ملف القضية. الذكاء الاصطناعي يُبيّن، والقرار للإنسان.' },
        items: [
          C('structured-records', 'data', ['review', 'custody', 'reporting', 'statements'],
            { en: 'Structured, sourced records', ar: 'سجلات منظّمة معلومة المصدر' },
            { en: 'Assistants can only check, cite and generate text from what is recorded in structure: exhibits, custody events, decisions and results, each with an identifier. Recordings and transcripts used for statement summaries need verified speaker attribution and a link from every summary point back to its passage.',
              ar: 'لا يستطيع المساعدون التدقيق أو الاستشهاد أو توليد النصوص إلا انطلاقاً مما هو مسجّل بصورة منظّمة: الأحراز وأحداث الحيازة والقرارات والنتائج، ولكلٍّ منها معرّف. كما تحتاج التسجيلات ومحاضر المقابلات المستخدمة في تلخيص الإفادات إلى التحقق من نسبة الكلام إلى كل متحدث، وإلى ربط كل نقطة في الملخص بالمقطع الذي أُخذت منه.' }),
          C('supervising-tools', 'skills', ['assistant', 'statements', 'review'],
            { en: 'Supervising assistive tools', ar: 'الإشراف على الأدوات المساعِدة' },
            { en: 'Investigators and supervisors need the competence to check a flag, a summary or a generated section against its source, to recognise automation bias, and to reject output that reads well but is not supported. A summary never replaces listening to the interview itself.',
              ar: 'يحتاج المحققون والمشرفون إلى الكفاءة في مطابقة التنبيه أو الملخص أو القسم المُولَّد مع مصدره، وفي إدراك التحيز للأتمتة، وفي رفض المخرجات التي تبدو متماسكة لكنها غير مدعومة. ولا يغني الملخص أبداً عن الاستماع إلى المقابلة ذاتها.' }),
          C('approval-audit', 'governance', ['assistant', 'knowledge', 'statements'],
            { en: 'Approval, scope and audit', ar: 'الاعتماد والنطاق والتدقيق' },
            { en: 'Each assistive tool needs an approved purpose, a named owner, a declared data scope and an audit log of every proposal, approval, run and sign-off. Only approved, in-date sources are eligible, summaries are evaluated for omission and distortion before use, and the investigator approves each step.',
              ar: 'تحتاج كل أداة مساعِدة إلى غرض معتمد ومالك محدد ونطاق بيانات معلن وسجل تدقيق لكل اقتراح واعتماد وتشغيل وتوقيع. ولا تُعتمد إلا المصادر المعتمدة السارية، ويُقيَّم التلخيص من حيث الإغفال والتحريف قبل استخدامه، ويعتمد المحقق كل خطوة.' }),
          C('disclosure-integrity', 'legal', ['custody', 'reporting', 'statements'],
            { en: 'Disclosure and integrity of the record', ar: 'الإفصاح وسلامة السجل' },
            { en: 'Assistant involvement in a case file, a custody check, a summary or a report may be disclosable and must be recorded. Original records, the custody log included, are never altered, and a statement summary stays marked as derived: it never replaces the signed statement or the recording.',
              ar: 'قد يخضع إسهام المساعد في ملف القضية أو فحص الحيازة أو الملخص أو التقرير للإفصاح، لذا يجب توثيقه. ولا تُعدَّل السجلات الأصلية أبداً، بما فيها سجل الحيازة، ويبقى ملخص الإفادة موسوماً بأنه مشتق، فلا يحل محل الإفادة الموقّعة أو التسجيل.' }),
          C('case-system', 'integration', ['assistant', 'knowledge', 'review'],
            { en: 'Inside the case management system', ar: 'ضمن نظام إدارة القضايا' },
            { en: 'Assistants should work inside the case management, evidence and document control systems, under the same permissions and records, rather than as a separate tool holding its own copies of data. Personal data stays within the case, and no step contacts anyone outside the service.',
              ar: 'ينبغي أن يعمل المساعدون داخل أنظمة إدارة القضايا والأدلة وضبط الوثائق، وبالصلاحيات والسجلات ذاتها، لا كأداة منفصلة تحتفظ بنسخ خاصة من البيانات. وتبقى البيانات الشخصية ضمن القضية، ولا تتواصل أي خطوة مع أي طرف خارج الجهة.' })
        ]
      }
    }
  };

  return { schema: 'fain.industry/1', reviewed: '2026-12-07', status: 'draft', areas, domains };
});
