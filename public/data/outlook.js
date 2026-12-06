'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: INDUSTRY OUTLOOK (fain.outlook/1)

   Where the industry is heading, on three horizons. Every theme carries an evidence grade, and the
   grade sets its horizon:
     - proven       Now     in routine operational use, with published evidence
     - emerging     Next    pilots, early deployments or strong research results
     - speculative  Beyond  concepts, policy intentions and foresight, clearly marked as such

   The assessments are qualitative. There are no adoption statistics, maturity scores or market
   projections: each theme states what its cited sources show, what they do not yet show (`limits`),
   and the evidence that would change the assessment (`watch`). Every source id resolves in the
   evidence register (data/evidence.js), and no statement goes beyond the `evidence` text recorded
   for that source in docs/research/2026-12-06/.

   Fire investigation, firefighting, forensic science and emergency response sources come first.
   Most fire-sector publishers could not be reached when the sources were checked, so several themes
   rest on law enforcement, EU policy or climate sources; where they do, the limits say so, and the
   grade may move once fire-sector sources are verified. Grades await subject matter expert review.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_OUTLOOK = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const L = (en, ar) => ({ en, ar });

  const grades = {
    proven: {
      title: L('Proven', 'مُثبت'),
      horizon: L('Now', 'الآن'),
      text: L('In routine operational use, with published evidence.', 'مستخدم تشغيلياً بصورة منتظمة، وتدعمه أدلة منشورة.')
    },
    emerging: {
      title: L('Emerging', 'ناشئ'),
      horizon: L('Next', 'المرحلة المقبلة'),
      text: L('Pilots, early deployments or strong research results.', 'تجارب ميدانية أو تطبيقات أولية أو نتائج بحثية قوية.')
    },
    speculative: {
      title: L('Speculative', 'استشرافي'),
      horizon: L('Beyond', 'الأفق الأبعد'),
      text: L('Concepts, policy intentions and foresight, clearly marked as such.', 'مفاهيم وتوجهات سياسية ورؤى استشرافية، يُشار إليها صراحةً بهذه الصفة.')
    }
  };

  const lenses = [
    { id: 'firefighting', title: L('The future of firefighting', 'مستقبل مكافحة الحرائق') },
    { id: 'investigation', title: L('The evolution of fire and arson investigation', 'تطوّر التحقيق في الحرائق والحرق العمد') },
    { id: 'intelligence', title: L('AI-powered investigative intelligence', 'الاستخبارات التحقيقية المدعومة بالذكاء الاصطناعي') },
    { id: 'response', title: L('Autonomous and connected emergency response', 'الاستجابة للطوارئ بالأنظمة الذاتية والمتصلة') },
    { id: 'prevention', title: L('Predictive fire prevention', 'الوقاية التنبؤية من الحرائق') }
  ];

  const themes = [
    /* ---------- proven: Now ---------- */
    {
      id: 'drones-robotics', grade: 'proven', lenses: ['investigation', 'response'],
      title: L('Drones and robots for scene documentation and reconnaissance', 'الطائرات المسيّرة والروبوتات لتوثيق المسارح والاستطلاع'),
      statement: L(
        'Some police services use drones routinely for aerial scene documentation and three-dimensional mapping, and at least one police force has ground robots in service. Drones operated remotely from docking stations, or flown autonomously to incident locations, are still at pilot or trial stage.',
        'تستخدم بعض أجهزة الشرطة الطائرات المسيّرة بصورة منتظمة لتوثيق المسارح جواً ورسم خرائط ثلاثية الأبعاد لها، ولدى جهاز شرطة واحد على الأقل روبوتات أرضية في الخدمة. أما الطائرات المسيّرة التي تُشغَّل عن بُعد من محطات إرساء، أو تنطلق ذاتياً إلى مواقع الحوادث، فما زالت في مرحلة التجربة.'),
      limits: L(
        'The evidence comes from police services, not fire services, and two of the three sources are summaries in an INTERPOL newsletter that does not authenticate its contents. Europol also notes that uptake across law enforcement as a whole is still limited. Fire-service use has not yet been verified.',
        'تأتي الأدلة من أجهزة الشرطة لا من أجهزة الإطفاء، واثنان من المصادر الثلاثة ملخصات في نشرة للإنتربول لا تتحقق من صحة محتواها. ويشير يوروبول كذلك إلى أن اعتماد هذه الأنظمة في أجهزة إنفاذ القانون عموماً ما زال محدوداً. ولم يُتحقق بعد من استخدامها لدى أجهزة الإطفاء.'),
      opportunities: [
        L('Faster, more complete records of large or unsafe scenes before they are disturbed or cleared.', 'توثيق أسرع وأشمل للمسارح الواسعة أو غير الآمنة قبل أن تتغير معالمها أو تُرفع آثارها.'),
        L('Three-dimensional models that investigators can revisit when testing hypotheses or presenting evidence.', 'نماذج ثلاثية الأبعاد يعود إليها المحققون عند اختبار الفرضيات أو عرض الأدلة.'),
        L('An early aerial view for incident commanders while crews are still on their way.', 'رؤية جوية مبكرة لقادة الحوادث قبل وصول الفرق إلى الموقع.')
      ],
      challenges: [
        L('Aviation rules, privacy and lawful authority for flights over people and property.', 'قواعد الطيران والخصوصية والسند القانوني للتحليق فوق الأشخاص والممتلكات.'),
        L('Showing that drone imagery and models meet evidential standards, with a documented chain of custody.', 'إثبات أن الصور والنماذج الملتقطة بالطائرات المسيّرة تستوفي المعايير الإثباتية، مع سلسلة حيازة موثقة.'),
        L('Heat, smoke and debris at fire scenes, which the police evidence does not address.', 'الحرارة والدخان والحطام في مسارح الحرائق، وهي ظروف لا تتناولها أدلة الشرطة.')
      ],
      watch: L(
        'Published fire-service or fire investigation programmes using drones or robots, with the operating agency named and the method described.',
        'برامج منشورة لأجهزة الإطفاء أو جهات التحقيق في الحرائق تستخدم الطائرات المسيّرة أو الروبوتات، مع تسمية الجهة المشغّلة ووصف المنهجية.'),
      technologies: ['drones', 'geo'],
      domains: ['origin-cause', 'emergency-response'],
      sources: ['ev-nypd-dfr', 'ev-europol-unmanned', 'ev-nsw-drones']
    },
    {
      id: 'earth-observation', grade: 'proven', lenses: ['firefighting', 'response'],
      title: L('Satellite earth observation for wildfire monitoring and damage mapping', 'رصد الأرض بالأقمار الصناعية لمتابعة حرائق الغابات ورسم خرائط الأضرار'),
      statement: L(
        'European satellite services give emergency managers free wildfire detection, mapping and impact assessment, and very high-resolution rapid mapping on request during response and recovery. Activations for wildfires in Greece, Croatia and Spain in September 2026 show the service in routine use.',
        'توفر الخدمات الأوروبية للأقمار الصناعية لمديري الطوارئ خدمة مجانية لرصد حرائق الغابات ورسم خرائطها وتقييم آثارها، إلى جانب خرائط سريعة عالية الدقة جداً عند الطلب خلال مرحلتي الاستجابة والتعافي. وتُظهر عمليات تفعيلها لحرائق في اليونان وكرواتيا وإسبانيا في سبتمبر 2026 أنها مستخدمة بانتظام.'),
      limits: L(
        'The evidence covers European wildfires and comes from the European Commission and the service itself. It does not show use for structure fires or in origin and cause investigation, and the individual activation maps could not be opened when the sources were checked.',
        'تغطي الأدلة حرائق الغابات في أوروبا، وتصدر عن المفوضية الأوروبية والخدمة نفسها. ولا تُظهر استخدامها في حرائق المباني أو في التحقيق في منشأ الحريق وسببه، كما تعذّر فتح خرائط التفعيل منفردة عند التحقق من المصادر.'),
      opportunities: [
        L('A shared, consistent picture of fire extent across agencies and borders.', 'صورة موحدة ومتسقة لامتداد الحريق تتشاركها الجهات المختلفة عبر الحدود.'),
        L('Rapid damage assessment to set priorities for response, recovery and later investigation.', 'تقييم سريع للأضرار يساعد على ترتيب أولويات الاستجابة والتعافي والتحقيق اللاحق.'),
        L('Dated imagery that may help investigators reconstruct the spread of large wildfires.', 'صور مؤرخة قد تساعد المحققين على إعادة بناء مسار انتشار حرائق الغابات الكبيرة.')
      ],
      challenges: [
        L('Image resolution and how often satellites pass overhead limit what can be seen of small or short-lived fires.', 'تحدّ دقة الصور وتواتر مرور الأقمار الصناعية مما يمكن رصده في الحرائق الصغيرة أو قصيرة الأمد.'),
        L('Cloud and smoke can hide the ground when imagery is most needed.', 'قد تحجب الغيوم والدخان سطح الأرض في أشد الأوقات حاجةً إلى الصور.'),
        L('Linking satellite products to local incident systems and investigation records.', 'ربط منتجات الأقمار الصناعية بأنظمة الحوادث المحلية وسجلات التحقيق.')
      ],
      watch: L(
        'Published use of satellite products in fire investigation reports or court proceedings, or comparable services outside Europe.',
        'استخدام منشور لمنتجات الأقمار الصناعية في تقارير التحقيق في الحرائق أو أمام القضاء، أو خدمات مماثلة خارج أوروبا.'),
      technologies: ['geo'],
      domains: ['emergency-response', 'prevention-risk'],
      sources: ['ev-eu-com330', 'ev-copernicus-ems']
    },

    /* ---------- emerging: Next ---------- */
    {
      id: 'fire-forecasting', grade: 'emerging', lenses: ['firefighting', 'prevention'],
      title: L('AI-supported fire forecasting and early warning', 'التنبؤ بالحرائق والإنذار المبكر بدعم من الذكاء الاصطناعي'),
      statement: L(
        'Research described by the World Meteorological Organization combines AI with atmospheric chemistry and fire behaviour modelling to improve forecasts of fire occurrence and smoke, and the EU lists AI fire behaviour modelling for use during emergencies among its wildfire actions. A WMO task team began work in 2025 on a global strategy for fire early warning and advisory services.',
        'تجمع أبحاث تعرضها المنظمة العالمية للأرصاد الجوية بين الذكاء الاصطناعي وكيمياء الغلاف الجوي ونمذجة سلوك النار لتحسين التنبؤ باندلاع الحرائق وانتشار دخانها، فيما يُدرج الاتحاد الأوروبي نمذجة سلوك النار بالذكاء الاصطناعي أثناء الطوارئ ضمن إجراءاته لمواجهة حرائق الغابات. وبدأ فريق عمل تابع للمنظمة في عام 2025 إعداد استراتيجية عالمية لخدمات الإنذار المبكر والإرشاد بشأن الحرائق.'),
      limits: L(
        'The sources describe research and planned capability rather than AI detection in operational use, and they concern wildfires and smoke, not building fires. No verified source on camera-based detection networks could be opened. The emerging grade rests on research under way in the forecasting community and on satellite fire observation and smoke forecasting services that are already operational.',
        'تصف المصادر أبحاثاً وقدرات مخططاً لها، لا كشفاً للحرائق بالذكاء الاصطناعي قيد التشغيل، وتتناول حرائق الغابات والدخان لا حرائق المباني. ولم يتسنَّ فتح أي مصدر موثّق عن شبكات الكشف بالكاميرات. ويستند تصنيف المحور ناشئاً إلى الأبحاث الجارية في أوساط التنبؤ الجوي وإلى خدمات قائمة لرصد الحرائق بالأقمار الصناعية والتنبؤ بانتشار الدخان.'),
      opportunities: [
        L('Earlier, better-targeted warnings for communities and responders.', 'إنذارات أبكر وأدق توجيهاً للمجتمعات وفرق الاستجابة.'),
        L('Fire behaviour forecasts that help commanders anticipate spread and position resources.', 'توقعات لسلوك النار تساعد القادة على استباق انتشارها وتوزيع الموارد.'),
        L('Smoke forecasts that support public health advice during large fires.', 'توقعات لانتشار الدخان تدعم إرشادات الصحة العامة خلال الحرائق الكبيرة.')
      ],
      challenges: [
        L('Validating AI forecasts against observed fires before they inform operational decisions.', 'التحقق من توقعات الذكاء الاصطناعي بمقارنتها بالحرائق الفعلية قبل الاستناد إليها في القرارات التشغيلية.'),
        L('Explaining model uncertainty to the commanders who must act on it.', 'شرح حدود اليقين في النماذج للقادة الذين يتعين عليهم التصرف بناءً عليها.'),
        L('Aligning national services with a global strategy that is still being written.', 'مواءمة الخدمات الوطنية مع استراتيجية عالمية ما زالت قيد الإعداد.')
      ],
      watch: L(
        'Published evaluations of AI fire or smoke forecasts in operational use, or fire-service evidence on AI-based detection from cameras or sensors.',
        'تقييمات منشورة لتوقعات الحرائق أو الدخان المعتمدة على الذكاء الاصطناعي قيد التشغيل، أو أدلة من أجهزة الإطفاء على الكشف بالذكاء الاصطناعي عبر الكاميرات أو أجهزة الاستشعار.'),
      technologies: ['ai-ml', 'predictive', 'geo'],
      domains: ['emergency-response', 'prevention-risk'],
      sources: ['ev-wmo-smoke', 'ev-eu-factsheet', 'ev-wmo-firehub']
    },
    {
      id: 'genai-investigations', grade: 'emerging', lenses: ['intelligence', 'investigation'],
      title: L('Generative AI in investigations, with disclosure and oversight', 'الذكاء الاصطناعي التوليدي في التحقيقات، مع الإفصاح والرقابة'),
      statement: L(
        'Police services have begun using AI language tools to transcribe interviews, prepare statements for signature and give investigators legal and procedural guidance. Governments and agencies are responding with labelling rules for AI-assisted reports, bias guidance that calls for testing and human oversight, and programmes against AI-generated synthetic media.',
        'بدأت أجهزة شرطة باستخدام أدوات لغوية قائمة على الذكاء الاصطناعي لتفريغ المقابلات نصياً وإعداد الإفادات للتوقيع وتزويد المحققين بالإرشاد القانوني والإجرائي. وتستجيب الحكومات والجهات المختصة بقواعد تُلزم بالإفصاح عن التقارير المُعدّة بمساعدة الذكاء الاصطناعي، وبإرشادات لمعالجة التحيز تدعو إلى الاختبار والإشراف البشري، وببرامج لمواجهة الوسائط المُصطنعة المولّدة بالذكاء الاصطناعي.'),
      limits: L(
        'All the deployments are in policing, none in fire services or fire investigation, and most are reported through an INTERPOL newsletter that does not authenticate its contents. The sources describe what the tools do, not how accurate they are or how their outputs are treated in court.',
        'جميع التطبيقات في مجال العمل الشرطي، ولا يوجد منها شيء لدى أجهزة الإطفاء أو جهات التحقيق في الحرائق، ومعظمها منقول عبر نشرة للإنتربول لا تتحقق من صحة محتواها. وتصف المصادر وظائف الأدوات، لا مدى دقتها ولا كيفية التعامل مع مخرجاتها أمام القضاء.'),
      opportunities: [
        L('Less time on transcription and drafting, and more on analysis and scene work.', 'وقت أقل في التفريغ والصياغة، ووقت أكثر للتحليل والعمل الميداني.'),
        L('Consistent access to procedure and legal requirements at the point of need.', 'وصول متسق إلى الإجراءات والمتطلبات القانونية عند الحاجة إليها.'),
        L('Clear disclosure rules that make AI assistance visible and auditable.', 'قواعد إفصاح واضحة تجعل الاستعانة بالذكاء الاصطناعي ظاهرة وقابلة للتدقيق.')
      ],
      challenges: [
        L('Errors or bias in generated text entering statements and reports unnoticed.', 'تسرّب أخطاء أو تحيزات من النصوص المولّدة إلى الإفادات والتقارير دون أن تُلاحَظ.'),
        L('Keeping the original AI draft and an audit trail, as disclosure laws begin to require.', 'الاحتفاظ بالمسودة الأصلية التي أعدّها الذكاء الاصطناعي وبسجل تدقيق، كما بدأت قوانين الإفصاح تشترط.'),
        L('Ensuring that the investigator, not the tool, remains the author of every conclusion.', 'ضمان أن يبقى المحقق، لا الأداة، صاحب كل استنتاج.')
      ],
      watch: L(
        'Published use of generative AI by fire investigation units, independent evaluations of its accuracy, or court rulings on AI-assisted reports.',
        'استخدام منشور للذكاء الاصطناعي التوليدي لدى وحدات التحقيق في الحرائق، أو تقييمات مستقلة لدقته، أو أحكام قضائية بشأن التقارير المُعدّة بمساعدته.'),
      technologies: ['genai', 'ai-ml'],
      domains: ['ai-agentic', 'arson-intelligence', 'origin-cause'],
      sources: ['ev-mongolia-ai', 'ev-india-legal', 'ev-ca-sb524', 'ev-europol-bias', 'ev-synthwave-plus']
    },
    {
      id: 'computer-vision', grade: 'emerging', lenses: ['investigation', 'intelligence'],
      title: L('Computer vision for scene and evidence analysis', 'الرؤية الحاسوبية لتحليل المسارح والأدلة'),
      statement: L(
        'Unmanned systems have begun to include automatic object detection and tracking, and a large transit authority is examining how AI could interpret live video across its camera network. INTERPOL’s report on synthetic media addresses evidence authentication, including statistical analysis of images at pixel level.',
        'بدأت الأنظمة غير المأهولة تتضمن قدرات آلية لرصد الأجسام وتتبعها، وتدرس هيئة نقل كبرى كيفية توظيف الذكاء الاصطناعي في تفسير البث المباشر عبر شبكة كاميراتها. ويتناول تقرير الإنتربول عن الوسائط المُصطنعة التحقق من أصالة الأدلة، بما في ذلك التحليل الإحصائي للصور على مستوى البكسل.'),
      limits: L(
        'No verified source covers computer vision at fire scenes. The evidence comes from policing and transit security: the transit work is at examination stage and is reported through an INTERPOL newsletter, and the other two sources are a foresight report and a threat assessment rather than evaluations of tools in use.',
        'لا يتناول أي مصدر موثّق الرؤية الحاسوبية في مسارح الحرائق. وتأتي الأدلة من العمل الشرطي وأمن النقل: فعمل هيئة النقل ما زال في مرحلة الدراسة ومنقول عبر نشرة للإنتربول، والمصدران الآخران تقرير استشرافي وتقييم للتهديدات، لا تقييمان لأدوات قيد الاستخدام.'),
      opportunities: [
        L('Faster review of large volumes of scene imagery and video, with items flagged for an analyst to examine.', 'مراجعة أسرع للكميات الكبيرة من صور المسارح ومقاطع الفيديو، مع تمييز عناصر ليفحصها المحلل.'),
        L('Consistent detection of objects across images taken by different teams.', 'رصد متسق للأجسام في صور التقطتها فرق مختلفة.'),
        L('Authentication checks on images and video submitted as evidence.', 'فحوص للتحقق من أصالة الصور ومقاطع الفيديو المقدّمة بوصفها أدلة.')
      ],
      challenges: [
        L('Fire damage, soot and poor light, which the cited sources do not address.', 'أضرار الحريق والسخام وضعف الإضاءة، وهي ظروف لا تتناولها المصادر المذكورة.'),
        L('False matches and missed items, which call for human review and documented error rates.', 'المطابقات الخاطئة والعناصر الفائتة، وهي تستلزم مراجعة بشرية ومعدلات خطأ موثقة.'),
        L('Privacy and proportionality when analysing video from public spaces.', 'الخصوصية والتناسب عند تحليل مقاطع الفيديو الملتقطة في الأماكن العامة.')
      ],
      watch: L(
        'Published, validated use of computer vision on fire scene imagery by a fire investigation or forensic agency.',
        'استخدام منشور ومُتحقَّق منه للرؤية الحاسوبية في صور مسارح الحرائق لدى جهة تحقيق في الحرائق أو جهة جنائية.'),
      technologies: ['cv', 'drones', 'forensics'],
      domains: ['origin-cause', 'digital-forensics'],
      sources: ['ev-europol-unmanned', 'ev-mta-cv', 'ev-interpol-illusions']
    },
    {
      id: 'digital-forensics', grade: 'emerging', lenses: ['investigation', 'intelligence'],
      title: L('Digital forensics in fire investigation, including damaged devices and synthetic media', 'الأدلة الرقمية في التحقيق في الحرائق، بما فيها الأجهزة المتضررة والوسائط المُصطنعة'),
      statement: L(
        'INTERPOL’s digital forensics experts have examined evidence recovery from physically compromised devices and volatile memory, the examination of wearables, and the use of AI in forensic tools. The UK has developed a framework that tests deepfake detection tools against scenarios drawn from reported crime, and INTERPOL runs a programme supporting investigators against synthetic media.',
        'بحث خبراء الأدلة الرقمية في الإنتربول استرجاع الأدلة من الأجهزة المتضررة مادياً ومن الذاكرة المتطايرة، وفحص الأجهزة القابلة للارتداء، وتوظيف الذكاء الاصطناعي في أدوات التحليل الجنائي. وطوّرت المملكة المتحدة إطاراً يختبر أدوات كشف التزييف العميق في سيناريوهات مستمدة من جرائم مُبلّغ عنها، فيما يدير الإنتربول برنامجاً لدعم المحققين في مواجهة الوسائط المُصطنعة.'),
      limits: L(
        'None of the sources names fire: the relevance of damaged-device recovery to fire scenes is the portal’s reading, not a conclusion of the sources. The evidence is an expert meeting and summaries in an INTERPOL newsletter that does not authenticate its contents, not published casework.',
        'لا يذكر أي من المصادر الحرائق صراحةً: فصلة استرجاع الأدلة من الأجهزة المتضررة بمسارح الحرائق قراءةٌ تقدمها البوابة، لا نتيجة خلصت إليها المصادر. والأدلة اجتماع للخبراء وملخصات في نشرة للإنتربول لا تتحقق من صحة محتواها، لا قضايا منشورة.'),
      opportunities: [
        L('Recovering data from devices damaged by heat, water or impact, which may hold timelines relevant to a fire.', 'استرجاع البيانات من الأجهزة المتضررة بالحرارة أو الماء أو الصدمات، والتي قد تحمل تسلسلاً زمنياً ذا صلة بالحريق.'),
        L('Wearables and connected devices as additional, independent sources of timing and location.', 'الأجهزة القابلة للارتداء والأجهزة المتصلة مصادر إضافية ومستقلة للتوقيت والموقع.'),
        L('Tested detection tools for synthetic images, video or audio submitted in fire-related claims.', 'أدوات كشف مُختبَرة للصور أو مقاطع الفيديو أو التسجيلات الصوتية المُصطنعة المقدّمة في مطالبات متصلة بالحرائق.')
      ],
      challenges: [
        L('Specialist methods and laboratory capacity for heat-damaged devices.', 'الحاجة إلى أساليب متخصصة وقدرات مختبرية للتعامل مع الأجهزة المتضررة بالحرارة.'),
        L('Detection tools whose performance must be independently evaluated before their outputs are relied on as evidence.', 'أدوات كشف يجب تقييم أدائها تقييماً مستقلاً قبل الاعتماد على مخرجاتها دليلاً.'),
        L('Coordinating fire investigators and digital forensic specialists from the start of a case.', 'التنسيق بين محققي الحرائق ومختصي الأدلة الرقمية منذ بداية القضية.')
      ],
      watch: L(
        'Published fire investigation casework or guidance on recovering digital evidence from fire-damaged devices.',
        'قضايا منشورة في التحقيق في الحرائق أو إرشادات بشأن استرجاع الأدلة الرقمية من الأجهزة المتضررة بالحريق.'),
      technologies: ['forensics', 'ai-ml', 'genai'],
      domains: ['digital-forensics', 'insurance-fraud', 'origin-cause'],
      sources: ['ev-interpol-dfeg', 'ev-uk-deepfake', 'ev-synthwave-plus']
    },
    {
      id: 'battery-ev-fires', grade: 'emerging', lenses: ['firefighting', 'investigation', 'prevention'],
      title: L('Lithium-ion battery and electric vehicle fires', 'حرائق بطاريات الليثيوم أيون والمركبات الكهربائية'),
      statement: L(
        'The European Commission states that building electrification, including solar installations, batteries and recharging infrastructure, changes fire safety risks, and is procuring guidance for Member States. A separate EU workstream is developing fire safety guidelines for electric vehicle charging in covered car parks.',
        'تؤكد المفوضية الأوروبية أن كهربة المباني، بما في ذلك منظومات الطاقة الشمسية والبطاريات وبنية الشحن، تغيّر مخاطر السلامة من الحرائق، وتعمل على إعداد إرشادات للدول الأعضاء. ويعمل مسار أوروبي مستقل على إعداد إرشادات للسلامة من الحرائق عند شحن المركبات الكهربائية في مواقف السيارات المغطاة.'),
      limits: L(
        'The only verified source is a regulator’s tender for guidance, which refers to batteries in general rather than lithium-ion chemistry, and it does not cover firefighting tactics or investigation methods. Graded emerging because the regulator describes the risk as changing now and guidance work is under way; fire-sector research has not yet been checked.',
        'المصدر الموثّق الوحيد مناقصة أطلقتها جهة تنظيمية لإعداد إرشادات، وهي تشير إلى البطاريات عموماً لا إلى تقنية الليثيوم أيون تحديداً، ولا تتناول أساليب المكافحة أو مناهج التحقيق. وصُنّف المحور ناشئاً لأن الجهة التنظيمية تصف المخاطر بأنها تتغير الآن والعمل على الإرشادات جارٍ، ولم يُتحقق بعد من أبحاث قطاع الحرائق.'),
      opportunities: [
        L('Common guidance that fire safety, firefighting and investigation teams can build on.', 'إرشادات موحدة يمكن أن تبني عليها فرق السلامة من الحرائق ومكافحتها والتحقيق فيها.'),
        L('Safer design and siting of batteries and charging points in buildings and car parks.', 'تصميم أكثر أماناً للبطاريات ونقاط الشحن واختيار أنسب لمواقعها في المباني ومواقف السيارات.'),
        L('Shared incident records that build an evidence base on how these fires start and spread.', 'سجلات حوادث مشتركة تبني قاعدة أدلة حول كيفية اندلاع هذه الحرائق وانتشارها.')
      ],
      challenges: [
        L('Keeping scenes safe and preserving evidence where damaged batteries may remain hazardous.', 'الحفاظ على سلامة المسارح وصون الأدلة حيث قد تبقى البطاريات المتضررة مصدر خطر.'),
        L('Distinguishing battery or charging failures from other ignition sources in origin and cause work.', 'التمييز بين أعطال البطاريات أو الشحن ومصادر الاشتعال الأخرى عند التحقيق في المنشأ والسبب.'),
        L('Guidance arriving through separate workstreams for buildings and for vehicle charging.', 'صدور الإرشادات عبر مسارات منفصلة للمباني ولشحن المركبات.')
      ],
      watch: L(
        'Published fire research, investigation guidance or incident data on battery and electric vehicle fires from fire-sector bodies.',
        'أبحاث منشورة أو إرشادات للتحقيق أو بيانات حوادث عن حرائق البطاريات والمركبات الكهربائية صادرة عن جهات قطاع الحرائق.'),
      technologies: [],
      domains: ['prevention-risk', 'origin-cause', 'emergency-response'],
      sources: ['ev-eu-electrification']
    },
    {
      id: 'connected-response', grade: 'emerging', lenses: ['response'],
      title: L('Autonomous and connected emergency response', 'الاستجابة للطوارئ بالأنظمة الذاتية والمتصلة'),
      statement: L(
        'Emergency reporting that shares live caller video and location has been in nationwide police use in South Korea since 2022 and is designed for incidents that include large fires. Drones that fly autonomously to locations flagged by public safety alerts, and rescue apps linked to emergency centres and drone systems, are at pilot or early deployment stage.',
        'تستخدم الشرطة في كوريا الجنوبية على المستوى الوطني منذ عام 2022 نظام بلاغات يتيح للمتصل مشاركة الفيديو المباشر وموقعه، وهو مصمم لحوادث منها الحرائق الكبيرة. أما الطائرات المسيّرة التي تنطلق ذاتياً إلى المواقع المحددة في بلاغات السلامة العامة، وتطبيقات الإنقاذ المرتبطة بمراكز الطوارئ وبمنظومات الطائرات المسيّرة، فما زالت في مرحلة التجربة أو التطبيق الأولي.'),
      limits: L(
        'All three examples are police systems reported through an INTERPOL newsletter that does not authenticate its contents. Fire-service dispatch, connected firefighter equipment and autonomous firefighting systems are not covered by a verified source.',
        'الأمثلة الثلاثة كلها أنظمة شرطية منقولة عبر نشرة للإنتربول لا تتحقق من صحة محتواها. ولا يغطي أي مصدر موثّق أنظمة الإرسال لدى أجهزة الإطفاء، أو معدات رجال الإطفاء المتصلة، أو أنظمة المكافحة الذاتية.'),
      opportunities: [
        L('Live video and precise location from callers before crews arrive.', 'فيديو مباشر وموقع دقيق من المتصلين قبل وصول الفرق.'),
        L('Autonomous drones that give commanders an early view of the scene.', 'طائرات مسيّرة ذاتية تمنح القادة رؤية مبكرة للموقع.'),
        L('Scene information captured from the first call and available later to investigators.', 'معلومات عن الموقع تُلتقط منذ البلاغ الأول وتبقى متاحة للمحققين لاحقاً.')
      ],
      challenges: [
        L('Consent, privacy and retention rules for caller video and location data.', 'قواعد الموافقة والخصوصية والاحتفاظ ببيانات الفيديو والموقع الخاصة بالمتصلين.'),
        L('Interoperability between police, fire and ambulance systems.', 'قابلية التشغيل البيني بين أنظمة الشرطة والإطفاء والإسعاف.'),
        L('Clear human authority over autonomous flights and their priorities.', 'سلطة بشرية واضحة على الرحلات الذاتية للطائرات المسيّرة وأولوياتها.')
      ],
      watch: L(
        'Published fire-service programmes for connected reporting or autonomous dispatch, with results reported by the operating agency itself.',
        'برامج منشورة لأجهزة الإطفاء في البلاغات المتصلة أو الإرسال الذاتي، مع نتائج تعلنها الجهة المشغّلة نفسها.'),
      technologies: ['drones', 'iot', 'geo', 'ai-ml'],
      domains: ['emergency-response'],
      sources: ['ev-korea-reporting', 'ev-nypd-dfr', 'ev-hk-rescue']
    },

    /* ---------- speculative: Beyond ---------- */
    {
      id: 'predictive-risk', grade: 'speculative', lenses: ['prevention'],
      title: L('Predictive fire risk and inspection targeting', 'التنبؤ بمخاطر الحرائق وتوجيه أعمال التفتيش'),
      statement: L(
        'The EU intends to build standardised, model-based wildfire risk assessment at European scale by 2027, and already supports Member States in developing risk assessment methods. Policing experience shows that predictive models can reinforce bias through skewed data and feedback loops.',
        'يعتزم الاتحاد الأوروبي بناء قدرة على تقييم موحّد لمخاطر حرائق الغابات قائم على النماذج على المستوى الأوروبي بحلول عام 2027، ويدعم حالياً الدول الأعضاء في تطوير منهجيات تقييم المخاطر. وتُظهر تجربة العمل الشرطي أن النماذج التنبؤية قد ترسّخ التحيز بفعل البيانات المنحازة وحلقات التغذية الراجعة.'),
      limits: L(
        'The evidence is a policy intention for wildfires, not predictive models in use. No verified source covers predictive targeting of building fire inspections, and the bias evidence comes from policing. Graded speculative because the sources describe plans rather than pilots; the grade may rise once fire-sector sources are checked.',
        'الأدلة توجّه سياسي يخص حرائق الغابات، لا نماذج تنبؤية قيد الاستخدام. ولا يتناول أي مصدر موثّق توجيه التفتيش على المباني بناءً على التنبؤ بمخاطر الحريق، كما أن أدلة التحيز مستمدة من العمل الشرطي. وصُنّف المحور استشرافياً لأن المصادر تصف خططاً لا تجارب ميدانية، وقد يرتفع تصنيفه بعد التحقق من مصادر قطاع الحرائق.'),
      opportunities: [
        L('Directing inspection and prevention effort to the places and periods of highest risk.', 'توجيه جهود التفتيش والوقاية إلى الأماكن والفترات الأعلى خطورة.'),
        L('Comparable risk assessments across regions and borders.', 'تقييمات مخاطر قابلة للمقارنة بين المناطق وعبر الحدود.'),
        L('A documented, reviewable basis for prevention priorities.', 'أساس موثّق وقابل للمراجعة لتحديد أولويات الوقاية.')
      ],
      challenges: [
        L('Historical incident data can carry reporting bias that models then repeat.', 'قد تحمل بيانات الحوادث التاريخية تحيزاً في الإبلاغ تكرره النماذج لاحقاً.'),
        L('Feedback loops: places inspected more often generate more records and appear riskier.', 'حلقات التغذية الراجعة: فالأماكن التي تُفتَّش أكثر تُنتج سجلات أكثر فتبدو أعلى خطورة.'),
        L('Keeping each risk indication open to challenge, with the inspection decision taken by a named officer.', 'إبقاء كل مؤشر للمخاطر قابلاً للمراجعة والاعتراض، على أن يتخذ قرار التفتيش مسؤول محدد بالاسم.')
      ],
      watch: L(
        'Published evaluations of fire services using predictive models to plan inspections, including how bias was tested and who made the decisions.',
        'تقييمات منشورة لأجهزة إطفاء تستخدم نماذج تنبؤية لتخطيط التفتيش، تبيّن كيفية اختبار التحيز ومن اتخذ القرارات.'),
      technologies: ['predictive', 'ai-ml', 'geo'],
      domains: ['prevention-risk'],
      sources: ['ev-eu-com330', 'ev-europol-bias']
    },
    {
      id: 'digital-twins', grade: 'speculative', lenses: ['prevention', 'response'],
      title: L('Digital twins for risk simulation and incident response', 'التوائم الرقمية لمحاكاة المخاطر والاستجابة للحوادث'),
      statement: L(
        'The European Commission promotes digital twins and other platforms, powered by high-resolution models and supercomputers, to simulate wildfire risk with integrated data.',
        'تشجّع المفوضية الأوروبية على استخدام التوائم الرقمية ومنصات أخرى، تعمل بنماذج عالية الدقة وحواسيب فائقة، لمحاكاة مخاطر حرائق الغابات ببيانات متكاملة.'),
      limits: L(
        'This is a policy intention for wildfire risk. No verified source shows digital twins or building information models in operational incident response or fire investigation.',
        'هذا توجّه سياسي يخص مخاطر حرائق الغابات. ولا يُظهر أي مصدر موثّق استخدام التوائم الرقمية أو نماذج معلومات المباني في الاستجابة التشغيلية للحوادث أو في التحقيق في الحرائق.'),
      opportunities: [
        L('Testing prevention measures and evacuation plans before a fire rather than during one.', 'اختبار تدابير الوقاية وخطط الإخلاء قبل وقوع الحريق لا أثناءه.'),
        L('Building models that give crews layout and hazard information on arrival.', 'نماذج للمباني تزوّد الفرق بمعلومات المخطط والمخاطر فور وصولها.'),
        L('Reconstructions that let investigators compare hypotheses about fire spread.', 'عمليات إعادة بناء تتيح للمحققين المقارنة بين الفرضيات حول انتشار الحريق.')
      ],
      challenges: [
        L('Keeping models current with the buildings and landscapes they represent.', 'إبقاء النماذج محدّثة بما يطابق المباني والتضاريس التي تمثلها.'),
        L('Computing and data demands that may suit national programmes more than local services.', 'متطلبات حوسبة وبيانات قد تناسب البرامج الوطنية أكثر من الأجهزة المحلية.'),
        L('Showing that a simulation is valid before it informs operational or investigative decisions.', 'إثبات صلاحية المحاكاة قبل الاستناد إليها في القرارات التشغيلية أو التحقيقية.')
      ],
      watch: L(
        'A published pilot in which a fire service or investigation team uses a digital twin during response or reconstruction.',
        'تجربة منشورة يستخدم فيها جهاز إطفاء أو فريق تحقيق توأماً رقمياً أثناء الاستجابة أو إعادة بناء الحادث.'),
      technologies: ['twins', 'predictive', 'geo'],
      domains: ['prevention-risk', 'emergency-response'],
      sources: ['ev-eu-com330']
    },
    {
      id: 'iot-sensors', grade: 'speculative', lenses: ['firefighting', 'prevention'],
      title: L('IoT and smart sensors in buildings and at scenes', 'إنترنت الأشياء وأجهزة الاستشعار الذكية في المباني ومسارح الحوادث'),
      statement: L(
        'Europol’s foresight report on unmanned systems places networks of connected objects and sensors, which it calls the internet of everything, within the future operating environment for law enforcement.',
        'يُدرج تقرير يوروبول الاستشرافي عن الأنظمة غير المأهولة شبكات الأجسام وأجهزة الاستشعار المتصلة، أو ما يسميه إنترنت كل شيء، ضمن بيئة العمل المستقبلية لأجهزة إنفاذ القانون.'),
      limits: L(
        'The only verified source is a policing foresight report that treats the topic as a future trend. No fire-specific deployment of connected sensors in buildings, on firefighters or at scenes has yet been verified.',
        'المصدر الموثّق الوحيد تقرير استشرافي في مجال العمل الشرطي يتناول الموضوع بوصفه اتجاهاً مستقبلياً. ولم يُتحقق بعد من أي استخدام لأجهزة الاستشعار المتصلة خاص بالحرائق، سواء في المباني أو لدى رجال الإطفاء أو في مسارح الحوادث.'),
      opportunities: [
        L('Earlier alerts from connected detectors and building systems.', 'تنبيهات أبكر من أجهزة الكشف المتصلة وأنظمة المباني.'),
        L('Sensor records that help investigators reconstruct when and where a fire developed.', 'سجلات أجهزة الاستشعار تساعد المحققين على إعادة بناء توقيت تطور الحريق ومكانه.'),
        L('Better awareness of conditions and crew locations for commanders at the scene.', 'وعي أفضل بالظروف ومواقع الفرق لدى القادة في الموقع.')
      ],
      challenges: [
        L('Device data held by many different owners, with differing access and retention rules.', 'بيانات الأجهزة موزعة على جهات مالكة متعددة تختلف قواعد الوصول إليها والاحتفاظ بها.'),
        L('Security of connected devices and the integrity of their records as evidence.', 'أمن الأجهزة المتصلة وسلامة سجلاتها بوصفها أدلة.'),
        L('Devices damaged by the very fire they recorded.', 'تضرر الأجهزة بالحريق نفسه الذي سجّلته.')
      ],
      watch: L(
        'Published fire-service or fire investigation use of connected building or scene sensors, with the operating agency named.',
        'استخدام منشور لأجهزة الاستشعار المتصلة في المباني أو مسارح الحوادث لدى أجهزة الإطفاء أو جهات التحقيق في الحرائق، مع تسمية الجهة المشغّلة.'),
      technologies: ['iot'],
      domains: ['prevention-risk', 'emergency-response', 'origin-cause'],
      sources: ['ev-europol-unmanned']
    }
  ];

  return { schema: 'fain.outlook/1', reviewed: '2026-12-06', status: 'draft', grades, lenses, themes };
});
