'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: INDUSTRY OUTLOOK (fain.outlook/1)

   Where the industry is heading. Maturity is assessed per application inside each theme, never for a
   theme or a technology as a whole: a theme such as drones and robots holds an established
   application (thermal drones for water rescue) next to emerging and experimental ones. Each
   application carries one evidence grade, consistent with the per use case assessments in
   data/maturity.js, and the grade sets its horizon:
     - established   Now     in routine operational use, shown by published evidence
     - emerging      Next    pilots, trials, early deployments or strong validated research moving
                             into practice
     - experimental  Beyond  research, prototypes, concepts or policy intentions, not yet in
                             operational use
     - insufficient  (none)  insufficient published evidence to assess; the uncertainty is kept and
                             stated, and a gap in the verified sources is not a finding about practice

   Predictive wildfire risk (danger, risk assessment and planning) and predictive structural fire risk
   (building risk models and inspection targeting) are separate themes, each graded on its own
   evidence.

   The assessments are qualitative. There are no adoption statistics, maturity scores or market
   projections: each application states in one sentence where its evidence stops, and each theme
   states what its cited sources show, what they do not yet show (`limits`) and the evidence that
   would change the assessment (`watch`). Every source id resolves in the evidence register
   (data/evidence.js); a theme's `sources` are exactly the union of its applications' sources, and
   only an application graded insufficient cites none.

   Fire investigation, firefighting, forensic science and emergency response sources come first.
   Most fire-sector publishers could not be reached when the sources were checked, so several themes
   rest on law enforcement, EU policy or climate sources; where they do, the limits say so, and the
   grades may move once fire-sector sources are verified. Grades await subject matter expert review.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_OUTLOOK = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const L = (en, ar) => ({ en, ar });
  /* one application: its own grade, one sentence on where the evidence stops, and its sources */
  const A = (id, grade, title, note, sources) => ({ id, title, grade, note, sources });

  const grades = {
    established: {
      title: L('Established', 'راسخ'),
      horizon: L('Now', 'الآن'),
      text: L('In routine operational use, shown by published evidence from the organisation that runs it or a public authority.', 'مستخدم تشغيلياً بصورة منتظمة، وتشهد بذلك أدلة منشورة صادرة عن الجهة المشغّلة أو عن جهة رسمية.')
    },
    emerging: {
      title: L('Emerging', 'ناشئ'),
      horizon: L('Next', 'المرحلة المقبلة'),
      text: L('Pilots, trials, early deployments or strong validated research moving into practice, or routine use known only from a secondary report.', 'تجارب ميدانية أو مشاريع تجريبية أو تطبيقات مبكرة أو أبحاث متينة جرى التحقق من نتائجها وبدأت تنتقل إلى التطبيق، أو استخدام اعتيادي لا يُعرف إلا من مصدر ثانوي.')
    },
    experimental: {
      title: L('Experimental', 'قيد البحث والتجريب'),
      horizon: L('Beyond', 'الأفق الأبعد'),
      text: L('Research, prototypes, concepts or policy intentions, or a pilot known only from a secondary report: no verified operational use yet.', 'أبحاث أو نماذج أولية أو مفاهيم أو توجهات سياساتية، أو مشروع تجريبي لا يُعرف إلا من مصدر ثانوي، دون استخدام تشغيلي موثّق حتى الآن.')
    },
    insufficient: {
      title: L('Insufficient evidence', 'الأدلة غير كافية'),
      horizon: null,
      text: L('Insufficient published evidence to assess. The uncertainty is stated rather than resolved by assumption.', 'لا تتوافر أدلة منشورة كافية لإجراء التقييم، ويُذكر هذا القصور صراحةً بدلاً من سدّه بالافتراض.')
    }
  };

  const lenses = [
    { id: 'firefighting', title: L('The future of firefighting', 'مستقبل مكافحة الحرائق') },
    { id: 'investigation', title: L('The evolution of fire and arson investigation', 'تطوّر التحقيق في الحرائق والحرق العمد') },
    { id: 'intelligence', title: L('AI-powered investigative intelligence', 'الاستخبارات التحقيقية المدعومة بالذكاء الاصطناعي') },
    { id: 'response', title: L('Autonomous and connected emergency response', 'الاستجابة للطوارئ بالأنظمة الذاتية والمتصلة') },
    { id: 'prevention', title: L('Predictive fire prevention', 'الوقاية التنبؤية من الحرائق') }
  ];

  /* themes run from those whose most mature application is established to those with nothing beyond experimental */
  const themes = [
    {
      id: 'drones-robotics', lenses: ['investigation', 'response'],
      title: L('Drones and robots for rescue, scene documentation and reconnaissance', 'الطائرات المسيّرة والروبوتات للإنقاذ وتوثيق المسارح والاستطلاع'),
      statement: L(
        'London Fire Brigade uses drones with thermal imaging cameras to locate people in the water, and some police services document collision and crime scenes with drones and three-dimensional scanning, an approach that research has compared with ground scanning. Drones operated remotely from docking stations are at trial stage, ground robots are in service with at least one police force, and robots that act autonomously remain a forward view.',
        'تستخدم فرقة إطفاء لندن طائرات مسيّرة مزودة بكاميرات حرارية لتحديد مواقع الأشخاص في المياه، وتوثّق بعض أجهزة الشرطة مسارح حوادث السير والجرائم بالطائرات المسيّرة والمسح ثلاثي الأبعاد، وهو نهج قارنته الأبحاث بالمسح الأرضي. أما الطائرات المسيّرة التي تُشغَّل عن بُعد من محطات إرساء فما زالت في مرحلة التجربة، ولدى جهاز شرطة واحد على الأقل روبوتات أرضية في الخدمة، فيما تبقى الروبوتات ذاتية التشغيل تصوراً مستقبلياً.'),
      limits: L(
        'Apart from London Fire Brigade’s water rescue drones, the evidence comes from police services and research rather than fire services, and the New York and New South Wales reports are summaries in an INTERPOL newsletter that does not authenticate its contents. Europol notes that uptake across law enforcement is still limited, and aerial thermal overviews of fires and drone documentation of fire scenes have not yet been verified.',
        'باستثناء الطائرات المسيّرة التي تستخدمها فرقة إطفاء لندن في الإنقاذ المائي، تأتي الأدلة من أجهزة الشرطة ومن الأبحاث لا من أجهزة الإطفاء، وتقريرا نيويورك ونيو ساوث ويلز ملخصان في نشرة للإنتربول لا تتحقق من صحة محتواها. ويشير يوروبول إلى أن اعتماد هذه الأنظمة في أجهزة إنفاذ القانون ما زال محدوداً، ولم يُتحقق بعد من الرؤية الحرارية الجوية لمواقع الحرائق ولا من توثيق مسارح الحرائق بالطائرات المسيّرة.'),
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
      sources: ['ev-lfb-drones', 'ev-nypd-dfr', 'ev-nij-aerial', 'ev-europol-unmanned', 'ev-nsw-drones'],
      applications: [
        A('water-rescue', 'established',
          L('Thermal imaging drones to locate people in the water during rescues', 'طائرات مسيّرة مزودة بكاميرات حرارية لتحديد مواقع الأشخاص في المياه أثناء الإنقاذ'),
          L('Part of London Fire Brigade’s specialist water rescue resources by its own account, with no published results and no link to thermal overviews of fires.', 'جزء من الموارد المتخصصة للإنقاذ المائي لدى فرقة إطفاء لندن بحسب ما تذكره، دون نتائج منشورة ودون صلة بالرؤية الحرارية لمواقع الحرائق.'),
          ['ev-lfb-drones']),
        A('scene-documentation', 'emerging',
          L('Drone imagery and three-dimensional scanning to document collision and crime scenes', 'التصوير بالطائرات المسيّرة والمسح ثلاثي الأبعاد لتوثيق مسارح حوادث السير والجرائم'),
          L('Used by one police department since 2018 according to a secondary newsletter and compared with ground scanning in research, while use at fire scenes has not been verified.', 'تستخدمه إدارة شرطة واحدة منذ عام 2018 بحسب نشرة ثانوية، وقارنته الأبحاث بالمسح الأرضي، فيما لم يُتحقق بعد من استخدامه في مسارح الحرائق.'),
          ['ev-nypd-dfr', 'ev-nij-aerial', 'ev-europol-unmanned']),
        A('docked-drones', 'experimental',
          L('Drones flown remotely from docking stations', 'طائرات مسيّرة تُشغَّل عن بُعد من محطات إرساء'),
          L('One police trial, reported in a secondary newsletter, with no results published yet.', 'تجربة شرطية واحدة وردت في نشرة ثانوية، ولم تُنشر نتائجها بعد.'),
          ['ev-nsw-drones']),
        A('ground-robots', 'emerging',
          L('Remotely operated ground robots for hazardous scenes in policing', 'روبوتات أرضية تُشغَّل عن بُعد في المواقع الخطرة ضمن العمل الشرطي'),
          L('In service with at least one police force, while Europol notes that uptake across law enforcement is still limited and fire service use is not shown.', 'في الخدمة لدى جهاز شرطة واحد على الأقل، فيما يشير يوروبول إلى أن اعتمادها في أجهزة إنفاذ القانون ما زال محدوداً، ولا يظهر استخدامها لدى أجهزة الإطفاء.'),
          ['ev-europol-unmanned']),
        A('autonomous-robots', 'experimental',
          L('Robots moving through hazardous buildings autonomously', 'روبوتات تتحرك ذاتياً داخل المباني الخطرة'),
          L('A foresight expectation that AI will drive the next wave of robotics, with no autonomous robot described in operational use.', 'توقع استشرافي بأن يقود الذكاء الاصطناعي الموجة المقبلة من الروبوتات، دون وصف لأي روبوت ذاتي قيد الاستخدام التشغيلي.'),
          ['ev-europol-unmanned'])
      ]
    },
    {
      id: 'earth-observation', lenses: ['firefighting', 'response'],
      title: L('Satellite earth observation for wildfire monitoring and damage mapping', 'رصد الأرض بالأقمار الصناعية لمتابعة حرائق الغابات ورسم خرائط الأضرار'),
      statement: L(
        'European satellite services give emergency managers free wildfire detection, burnt area mapping and impact assessment, with trained analysts delineating fire perimeters, and very high-resolution rapid mapping on request during response and recovery. Activations for wildfires in Greece, Croatia and Spain in September 2026 show the service in routine use.',
        'توفر الخدمات الأوروبية للأقمار الصناعية لمديري الطوارئ خدمة مجانية لرصد حرائق الغابات ورسم خرائط المساحات المحترقة وتقييم آثارها، يحدد فيها محللون مدرَّبون محيط كل حريق، إلى جانب خرائط سريعة عالية الدقة جداً عند الطلب خلال مرحلتي الاستجابة والتعافي. وتُظهر عمليات تفعيلها لحرائق في اليونان وكرواتيا وإسبانيا في سبتمبر 2026 أنها مستخدمة بانتظام.'),
      limits: L(
        'The evidence covers European wildfires and comes from the European Commission and the service itself. It does not show use for structure fires or in origin and cause investigation, and the individual activation maps could not be opened when the sources were checked. The factsheet does not say whether the near real-time satellite enhancement is already in service.',
        'تغطي الأدلة حرائق الغابات في أوروبا، وتصدر عن المفوضية الأوروبية والخدمة نفسها. ولا تُظهر استخدامها في حرائق المباني أو في التحقيق في منشأ الحريق وسببه، كما تعذّر فتح خرائط التفعيل منفردة عند التحقق من المصادر. ولا تذكر صحيفة الوقائع ما إذا كان التعزيز بالبيانات شبه الآنية من الأقمار الصناعية قد دخل الخدمة.'),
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
      sources: ['ev-jrc-effis', 'ev-eu-com330', 'ev-copernicus-ems', 'ev-eu-factsheet'],
      applications: [
        A('wildfire-mapping', 'established',
          L('Satellite detection, mapping and impact assessment of wildfires', 'رصد حرائق الغابات ورسم خرائطها وتقييم آثارها بالأقمار الصناعية'),
          L('The European Forest Fire Information System maps burnt areas from satellite imagery, with trained analysts delineating perimeters, as a free service for emergency managers that covers wildfires rather than structure fires.', 'يرسم النظام الأوروبي لمعلومات حرائق الغابات خرائط المساحات المحترقة من صور الأقمار الصناعية، ويحدد محللون مدرَّبون محيط كل حريق، في خدمة مجانية لمديري الطوارئ تغطي حرائق الغابات لا حرائق المباني.'),
          ['ev-jrc-effis', 'ev-eu-com330']),
        A('rapid-mapping', 'established',
          L('On-demand rapid damage mapping during response and recovery', 'الرسم السريع لخرائط الأضرار عند الطلب خلال الاستجابة والتعافي'),
          L('Wildfire activations in Greece, Croatia and Spain in September 2026 were listed, although the individual activation maps could not be opened.', 'أُدرجت تفعيلات لحرائق غابات في اليونان وكرواتيا وإسبانيا في سبتمبر 2026، وإن تعذّر فتح خرائط التفعيل منفردة.'),
          ['ev-copernicus-ems', 'ev-eu-com330']),
        A('near-real-time', 'experimental',
          L('Near real-time data from several satellites for wildfire monitoring', 'بيانات شبه آنية من عدة أقمار صناعية لمتابعة حرائق الغابات'),
          L('Listed among the EU wildfire measures without saying whether it is already in service, so it is treated as an intended enhancement.', 'مُدرج ضمن الإجراءات الأوروبية لمواجهة حرائق الغابات دون بيان ما إذا كان قد دخل الخدمة، ولذلك يُعامَل بوصفه تعزيزاً مزمعاً.'),
          ['ev-eu-factsheet']),
        A('investigation-use', 'insufficient',
          L('Satellite imagery in fire origin and cause investigation', 'صور الأقمار الصناعية في التحقيق في منشأ الحريق وسببه'),
          L('No verified source shows satellite products used in fire investigation reports or court proceedings.', 'لا يُظهر أي مصدر موثّق استخدام منتجات الأقمار الصناعية في تقارير التحقيق في الحرائق أو أمام القضاء.'),
          [])
      ]
    },
    {
      id: 'fire-forecasting', lenses: ['firefighting', 'prevention'],
      title: L('Fire and smoke forecasting and early warning, including AI', 'التنبؤ بالحرائق والدخان والإنذار المبكر، بما في ذلك دور الذكاء الاصطناعي'),
      statement: L(
        'AI smoke detection on a wildfire camera network has been available in all CAL FIRE emergency dispatch centres since 2023, and smoke dispersion forecasts are issued through the World Meteorological Organization’s warning and advisory system. AI forecasts of fire occurrence and smoke are still research, the EU lists AI fire behaviour modelling among its intended wildfire measures, and a WMO task team began work in 2025 on a global strategy for fire early warning and advisory services.',
        'أصبح الرصد الآلي للدخان بالذكاء الاصطناعي على شبكة كاميرات لحرائق الغابات متاحاً في جميع مراكز الإرسال لدى إدارة الغابات والحماية من الحرائق في كاليفورنيا منذ عام 2023، وتصدر توقعات انتشار الدخان عبر نظام الإنذار والإرشاد التابع للمنظمة العالمية للأرصاد الجوية. أما توقعات اندلاع الحرائق وانتشار دخانها بالذكاء الاصطناعي فما زالت بحثية، ويُدرج الاتحاد الأوروبي نمذجة سلوك النار بالذكاء الاصطناعي ضمن إجراءاته المزمعة لمواجهة حرائق الغابات، وبدأ فريق عمل تابع للمنظمة في عام 2025 إعداد استراتيجية عالمية لخدمات الإنذار المبكر والإرشاد بشأن الحرائق.'),
      limits: L(
        'Camera-based smoke detection and smoke forecasting are shown in operational use, the first in one US state service without published detection or false alarm rates. The AI forecasting work is research, the EU modelling is an intended measure and the global strategy is still being written, and the sources concern wildfires and smoke, not fires in buildings.',
        'يظهر قيد التشغيل كلٌّ من رصد الدخان بالكاميرات والتنبؤ بانتشار الدخان، والأول لدى جهاز واحد في ولاية أمريكية دون معدلات منشورة للرصد أو للإنذارات الكاذبة. أما عمل التنبؤ بالذكاء الاصطناعي فبحثي، والنمذجة الأوروبية إجراء مزمع، والاستراتيجية العالمية ما زالت قيد الإعداد، وتتناول المصادر حرائق الغابات والدخان لا حرائق المباني.'),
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
        'Published evaluations of AI fire or smoke forecasts in operational use, or published detection and false alarm rates for camera-based smoke detection.',
        'تقييمات منشورة لتوقعات الحرائق أو الدخان المعتمدة على الذكاء الاصطناعي قيد التشغيل، أو معدلات منشورة للرصد وللإنذارات الكاذبة في رصد الدخان بالكاميرات.'),
      technologies: ['ai-ml', 'cv', 'predictive', 'geo'],
      domains: ['emergency-response', 'prevention-risk'],
      sources: ['ev-calfire-ai-dispatch', 'ev-calfire-ai-trial', 'ev-wmo-smoke', 'ev-eu-factsheet', 'ev-wmo-firehub'],
      applications: [
        A('camera-detection', 'established',
          L('AI detection of wildfire smoke on camera networks', 'رصد دخان حرائق الغابات بالذكاء الاصطناعي عبر شبكات الكاميرات'),
          L('Available in all CAL FIRE emergency dispatch centres since 2023, with trained staff vetting each alert before crews respond, although no detection or false alarm rates have been published.', 'متاح في جميع مراكز الإرسال لدى إدارة الغابات والحماية من الحرائق في كاليفورنيا منذ عام 2023، ويتحقق موظفون مدرَّبون من كل تنبيه قبل تحرك الطواقم، وإن لم تُنشر معدلات للرصد أو للإنذارات الكاذبة.'),
          ['ev-calfire-ai-dispatch', 'ev-calfire-ai-trial']),
        A('smoke-forecasting', 'established',
          L('Smoke dispersion forecasts for air quality and health advisories', 'توقعات انتشار الدخان لإرشادات جودة الهواء والصحة'),
          L('Delivered through a WMO warning and advisory system with formally recognised regional centres, as public health forecasts rather than fire service risk tools.', 'تُقدَّم عبر نظام إنذار وإرشاد تابع للمنظمة العالمية للأرصاد الجوية بمراكز إقليمية معترف بها رسمياً، بوصفها توقعات لأغراض الصحة العامة لا أدوات لتقدير المخاطر لدى أجهزة الإطفاء.'),
          ['ev-wmo-smoke']),
        A('ai-forecast-research', 'experimental',
          L('AI-enhanced forecasts of fire occurrence, emissions and smoke', 'توقعات معززة بالذكاء الاصطناعي لاندلاع الحرائق وانبعاثاتها ودخانها'),
          L('Research initiatives in the meteorological community, with no validation results or operational service reported.', 'مبادرات بحثية في أوساط الأرصاد الجوية، دون نتائج تحقق أو خدمة تشغيلية معلنة.'),
          ['ev-wmo-smoke']),
        A('ai-fire-behaviour', 'experimental',
          L('AI fire behaviour modelling during emergencies', 'نمذجة سلوك النار بالذكاء الاصطناعي أثناء الطوارئ'),
          L('An intended EU measure, not yet shown as a tool in operational use or validated against observed fires.', 'إجراء أوروبي مزمع، لم يظهر بعد أداةً قيد التشغيل ولم يُتحقق منه مقابل حرائق فعلية.'),
          ['ev-eu-factsheet']),
        A('early-warning-strategy', 'experimental',
          L('Coordinated fire weather forecasts and advisories under a global strategy', 'توقعات وإرشادات منسقة لطقس الحرائق في إطار استراتيجية عالمية'),
          L('A WMO task team began the strategy in 2025, and the source describes its intent rather than services delivered under it.', 'بدأ فريق عمل تابع للمنظمة العالمية للأرصاد الجوية إعداد الاستراتيجية في عام 2025، ويصف المصدر غايتها لا خدمات قُدّمت في إطارها.'),
          ['ev-wmo-firehub'])
      ]
    },
    {
      id: 'connected-response', lenses: ['response'],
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
      sources: ['ev-korea-reporting', 'ev-nypd-dfr', 'ev-hk-rescue'],
      applications: [
        A('caller-video', 'emerging',
          L('Callers sharing live video and location with emergency centres', 'مشاركة المتصلين الفيديو المباشر وموقعهم مع مراكز الطوارئ'),
          L('In nationwide police use in South Korea since 2022 according to a secondary newsletter, with fire service use not described.', 'مستخدم لدى الشرطة على المستوى الوطني في كوريا الجنوبية منذ عام 2022 بحسب نشرة ثانوية، ولا يُوصف استخدامه لدى أجهزة الإطفاء.'),
          ['ev-korea-reporting']),
        A('autonomous-dispatch', 'experimental',
          L('Drones dispatched autonomously by public safety alerts', 'طائرات مسيّرة تُرسَل ذاتياً بناءً على تنبيهات السلامة العامة'),
          L('A police pilot reported in a secondary newsletter, without published results.', 'تجربة شرطية وردت في نشرة ثانوية دون نتائج منشورة.'),
          ['ev-nypd-dfr']),
        A('rescue-apps', 'emerging',
          L('Rescue apps linked to emergency centres and drone systems', 'تطبيقات إنقاذ مرتبطة بمراكز الطوارئ ومنظومات الطائرات المسيّرة'),
          L('One police service’s deployment for rescue, known from a secondary newsletter, with no results on how well it detects danger.', 'تطبيق لدى جهاز شرطة واحد لأغراض الإنقاذ، لا يُعرف إلا من نشرة ثانوية، دون نتائج عن مدى دقته في رصد الخطر.'),
          ['ev-hk-rescue']),
        A('connected-equipment', 'insufficient',
          L('Connected firefighter equipment linked to dispatch and command', 'معدات رجال الإطفاء المتصلة بأنظمة الإرسال والقيادة'),
          L('No verified source covers fire service dispatch integration or connected firefighter equipment.', 'لا يغطي أي مصدر موثّق ربط أنظمة الإرسال لدى أجهزة الإطفاء أو معدات رجال الإطفاء المتصلة.'),
          []),
        A('autonomous-firefighting', 'insufficient',
          L('Autonomous firefighting systems', 'أنظمة المكافحة الذاتية للحرائق'),
          L('No verified source describes autonomous firefighting systems in trial or in use.', 'لا يصف أي مصدر موثّق أنظمة ذاتية لمكافحة الحرائق قيد التجربة أو الاستخدام.'),
          [])
      ]
    },
    {
      id: 'computer-vision', lenses: ['investigation', 'intelligence'],
      title: L('Computer vision for scene and evidence analysis', 'الرؤية الحاسوبية لتحليل المسارح والأدلة'),
      statement: L(
        'AI smoke detection on a wildfire camera network is in routine use in one US state’s dispatch centres, and unmanned systems have begun to include automatic object detection and tracking. AI analysis of CCTV and live camera feeds is being considered by a transit authority and set as a UK policing priority, and INTERPOL’s report on synthetic media addresses image authentication at pixel level.',
        'يُستخدم الرصد الآلي للدخان بالذكاء الاصطناعي على شبكة كاميرات لحرائق الغابات بصورة منتظمة في مراكز الإرسال لدى جهاز في ولاية أمريكية واحدة، وبدأت الأنظمة غير المأهولة تتضمن قدرات آلية لرصد الأجسام وتتبعها. أما تحليل تسجيلات كاميرات المراقبة والبث المباشر بالذكاء الاصطناعي فتدرسه هيئة نقل وتعدّه المملكة المتحدة من أولويات العمل الشرطي، ويتناول تقرير الإنتربول عن الوسائط المُصطنعة التحقق من أصالة الصور على مستوى البكسل.'),
      limits: L(
        'No verified source covers computer vision at fire scenes or on CCTV in fire investigations, and the smoke detection evidence comes from one US state service without published detection or false alarm rates. The other evidence comes from policing and transit security: the transit work is under consideration and reported through an INTERPOL newsletter, and the remaining sources are a foresight report, a policy factsheet and a threat assessment rather than evaluations of tools in use.',
        'لا يتناول أي مصدر موثّق الرؤية الحاسوبية في مسارح الحرائق أو في تسجيلات كاميرات المراقبة ضمن التحقيق في الحرائق، وتأتي أدلة رصد الدخان من جهاز واحد في ولاية أمريكية دون معدلات منشورة للرصد أو للإنذارات الكاذبة. أما بقية الأدلة فمن العمل الشرطي وأمن النقل: فعمل هيئة النقل ما زال قيد الدراسة ومنقول عبر نشرة للإنتربول، والمصادر الأخرى تقرير استشرافي وصحيفة وقائع سياساتية وتقييم للتهديدات، لا تقييمات لأدوات قيد الاستخدام.'),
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
      domains: ['origin-cause', 'digital-forensics', 'emergency-response'],
      sources: ['ev-calfire-ai-dispatch', 'ev-calfire-ai-trial', 'ev-europol-unmanned', 'ev-mta-cv', 'ev-uk-police-ai-factsheet', 'ev-interpol-illusions'],
      applications: [
        A('smoke-detection', 'established',
          L('AI detection of wildfire smoke in camera feeds, vetted by trained staff', 'رصد دخان حرائق الغابات بالذكاء الاصطناعي في بث الكاميرات، مع تحقق موظفين مدرَّبين منه'),
          L('Available in all CAL FIRE emergency dispatch centres since 2023, with each alert vetted before crews respond, but it concerns wildfires in open country rather than fire scenes or CCTV.', 'متاح في جميع مراكز الإرسال لدى إدارة الغابات والحماية من الحرائق في كاليفورنيا منذ عام 2023، ويُتحقق من كل تنبيه قبل تحرك الطواقم، لكنه يتعلق بحرائق الغابات في المناطق المفتوحة لا بمسارح الحرائق أو تسجيلات كاميرات المراقبة.'),
          ['ev-calfire-ai-dispatch', 'ev-calfire-ai-trial']),
        A('unmanned-detection', 'experimental',
          L('Automatic object detection and tracking on unmanned systems', 'الرصد والتتبّع الآلي للأجسام على الأنظمة غير المأهولة'),
          L('Described by Europol as an early trend in law enforcement systems, with no performance results and no fire scene use.', 'يصفه يوروبول اتجاهاً مبكراً في أنظمة إنفاذ القانون، دون نتائج للأداء ودون استخدام في مسارح الحرائق.'),
          ['ev-europol-unmanned']),
        A('cctv-video', 'experimental',
          L('AI analysis of live and recorded CCTV footage', 'تحليل البث المباشر والتسجيلات المحفوظة لكاميرات المراقبة بالذكاء الاصطناعي'),
          L('Under consideration by a transit authority, as a secondary newsletter reports, and a first-year focus of the UK’s National Centre for Police AI, with nothing deployed or evaluated yet.', 'قيد الدراسة لدى هيئة نقل، وفق ما ورد في نشرة ثانوية، ومن أولويات السنة الأولى للمركز الوطني للذكاء الاصطناعي الشرطي في المملكة المتحدة، دون أي تطبيق أو تقييم حتى الآن.'),
          ['ev-mta-cv', 'ev-uk-police-ai-factsheet']),
        A('image-authentication', 'experimental',
          L('Pixel-level statistical analysis to authenticate images', 'التحليل الإحصائي للصور على مستوى البكسل للتحقق من أصالتها'),
          L('Discussed in an INTERPOL threat assessment of synthetic media, not evaluated as a tool in casework.', 'يتناوله تقييم للإنتربول بشأن تهديدات الوسائط المُصطنعة، دون تقييمه أداةً في القضايا الفعلية.'),
          ['ev-interpol-illusions']),
        A('fire-scene-imagery', 'insufficient',
          L('Computer vision on fire scene and fireground imagery', 'الرؤية الحاسوبية في صور مسارح الحرائق ومواقع العمليات'),
          L('No verified source covers smoke, burn pattern or hotspot analysis in fire scene or fireground imagery.', 'لا يتناول أي مصدر موثّق تحليل الدخان أو أنماط الاحتراق أو البؤر الساخنة في صور مسارح الحرائق أو مواقع العمليات.'),
          [])
      ]
    },
    {
      id: 'digital-forensics', lenses: ['investigation', 'intelligence'],
      title: L('Digital forensics in fire investigation, including damaged devices and synthetic media', 'الأدلة الرقمية في التحقيق في الحرائق، بما فيها الأجهزة المتضررة والوسائط المُصطنعة'),
      statement: L(
        'Filtering known software files out of seized devices with a national reference library is established practice in criminal investigations. INTERPOL’s digital forensics experts have examined evidence recovery from damaged devices, volatile memory and wearables and the use of AI in forensic tools, the UK plans pilots of AI summaries of digital material, and a UK framework tests deepfake detection tools against scenarios drawn from reported crime.',
        'يُعدّ استبعاد ملفات البرمجيات المعروفة من الأجهزة المضبوطة بالاستعانة بمكتبة مرجعية وطنية ممارسة راسخة في التحقيقات الجنائية. وقد بحث خبراء الأدلة الرقمية في الإنتربول استرجاع الأدلة من الأجهزة المتضررة والذاكرة المتطايرة والأجهزة القابلة للارتداء، وتوظيف الذكاء الاصطناعي في أدوات التحليل الجنائي، وتعتزم المملكة المتحدة تجربة ملخصات للمواد الرقمية بالذكاء الاصطناعي، كما يختبر إطار بريطاني أدوات كشف التزييف العميق في سيناريوهات مستمدة من جرائم مُبلّغ عنها.'),
      limits: L(
        'None of the sources names fire: the relevance of damaged-device recovery to fire scenes is the portal’s reading, not a conclusion of the sources. Apart from the reference library, the evidence is an expert meeting, a policy plan, a research project and summaries in an INTERPOL newsletter that does not authenticate its contents, not published casework.',
        'لا يذكر أي من المصادر الحرائق صراحةً: فصلة استرجاع الأدلة من الأجهزة المتضررة بمسارح الحرائق قراءةٌ تقدمها البوابة، لا نتيجة خلصت إليها المصادر. وباستثناء المكتبة المرجعية، فالأدلة اجتماع للخبراء وخطة سياساتية ومشروع بحثي وملخصات في نشرة للإنتربول لا تتحقق من صحة محتواها، لا قضايا منشورة.'),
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
      sources: ['ev-nist-nsrl', 'ev-interpol-dfeg', 'ev-uk-disclosure-ai', 'ev-uk-deepfake', 'ev-synthwave-plus'],
      applications: [
        A('known-file-filtering', 'established',
          L('Filtering known software files out of seized devices with a reference hash library', 'استبعاد ملفات البرمجيات المعروفة من الأجهزة المضبوطة بالاستعانة بمكتبة مرجعية للبصمات الرقمية'),
          L('A national reference library that plays a frequent role in criminal investigations, which does not use AI and leaves the examiner to decide what is relevant.', 'مكتبة مرجعية وطنية تؤدي دوراً متكرراً في التحقيقات الجنائية، لا تعتمد على الذكاء الاصطناعي، وتترك للفاحص تقرير ما يتصل بالقضية.'),
          ['ev-nist-nsrl']),
        A('damaged-devices', 'experimental',
          L('Recovering evidence from damaged devices, volatile memory and wearables', 'استرجاع الأدلة من الأجهزة المتضررة والذاكرة المتطايرة والأجهزة القابلة للارتداء'),
          L('Methods examined and shared among practitioners at an expert meeting reported in a secondary newsletter, none of the sources mentioning fire damage.', 'منهجيات بحثها الممارسون وتبادلوها في اجتماع للخبراء ورد في نشرة ثانوية، دون أن يذكر أي من المصادر الأضرار الناجمة عن الحريق.'),
          ['ev-interpol-dfeg']),
        A('deepfake-detection', 'experimental',
          L('Tested detection of synthetic images, video and audio', 'كشف الصور ومقاطع الفيديو والتسجيلات الصوتية المُصطنعة بأدوات مُختبَرة'),
          L('Detection tools are being evaluated under a UK framework known from a secondary newsletter and supported by an INTERPOL programme, with no results on fire-related evidence.', 'تخضع أدوات الكشف للتقييم وفق إطار بريطاني لا يُعرف إلا من نشرة ثانوية، ويدعمها برنامج للإنتربول، دون نتائج على الأدلة المتصلة بالحرائق.'),
          ['ev-uk-deepfake', 'ev-synthwave-plus']),
        A('ai-forensic-tools', 'experimental',
          L('AI and large language models in forensic tools', 'الذكاء الاصطناعي والنماذج اللغوية الكبيرة في أدوات الفحص الجنائي'),
          L('Demonstrated at an expert meeting reported in a secondary newsletter, with UK pilots of AI summaries of digital material planned, which records interest and plans rather than evaluated use.', 'عُرضت في اجتماع للخبراء ورد في نشرة ثانوية، مع تجارب بريطانية مزمعة لملخصات المواد الرقمية بالذكاء الاصطناعي، وهو ما يعكس اهتماماً وخططاً لا استخداماً خضع للتقييم.'),
          ['ev-interpol-dfeg', 'ev-uk-disclosure-ai']),
        A('fire-casework', 'insufficient',
          L('Digital evidence from fire-damaged devices in fire investigation casework', 'الأدلة الرقمية من الأجهزة المتضررة بالحريق في قضايا التحقيق في الحرائق'),
          L('No verified source describes fire investigation casework or guidance on this kind of recovery.', 'لا يصف أي مصدر موثّق قضايا للتحقيق في الحرائق أو إرشادات بشأن هذا النوع من الاسترجاع.'),
          [])
      ]
    },
    {
      id: 'digital-twins', lenses: ['prevention', 'response'],
      title: L('Digital twins and fire modelling for reconstruction, risk simulation and incident response', 'التوائم الرقمية ونمذجة الحريق لإعادة البناء ومحاكاة المخاطر والاستجابة للحوادث'),
      statement: L(
        'NIST has published reconstructions of real fires with its computer fire model, drawing on investigation records, and validation work relates model predictions to the damage investigators see on walls. The European Commission promotes digital twins and other platforms, powered by high-resolution models and supercomputers, to simulate wildfire risk with integrated data.',
        'نشر المعهد الوطني للمعايير والتقنية في الولايات المتحدة عمليات إعادة بناء لحرائق فعلية باستخدام نموذجه الحاسوبي للحريق، مستنداً إلى سجلات التحقيق، فيما تربط أعمال التحقق من الصحة بين تنبؤات النماذج والأضرار التي يلاحظها المحققون على الجدران. وتشجّع المفوضية الأوروبية على استخدام التوائم الرقمية ومنصات أخرى، تعمل بنماذج عالية الدقة وحواسيب فائقة، لمحاكاة مخاطر حرائق الغابات ببيانات متكاملة.'),
      limits: L(
        'The fire reconstructions are physics-based models built for individual investigations, not continuously updated digital twins and not AI, and the wildfire twins are a policy intention. No verified source shows digital twins or building information models in operational incident response.',
        'عمليات إعادة بناء الحرائق نماذج فيزيائية تُبنى لتحقيقات بعينها، لا توائم رقمية تُحدَّث باستمرار ولا ذكاء اصطناعي، أما التوائم الرقمية لحرائق الغابات فتوجّه سياساتي. ولا يُظهر أي مصدر موثّق استخدام التوائم الرقمية أو نماذج معلومات المباني في الاستجابة التشغيلية للحوادث.'),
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
        'A published pilot in which a fire service or investigation team uses a continuously updated digital twin during response or reconstruction.',
        'تجربة منشورة يستخدم فيها جهاز إطفاء أو فريق تحقيق توأماً رقمياً يُحدَّث باستمرار أثناء الاستجابة أو إعادة بناء الحادث.'),
      technologies: ['twins', 'predictive', 'geo'],
      domains: ['origin-cause', 'prevention-risk', 'emergency-response'],
      sources: ['ev-nist-fds-cherry', 'ev-nist-fds-hardware', 'ev-fsri-walls', 'ev-eu-com330'],
      applications: [
        A('scene-reconstruction', 'established',
          L('Computer fire models that reconstruct how a particular fire developed', 'نماذج الحريق الحاسوبية لإعادة بناء تطور حريق بعينه'),
          L('NIST published reconstructions of real fires in 2000 and 2004 from investigation records and site measurements, using physics-based models built for individual investigations rather than continuously updated twins or AI.', 'نشر المعهد الوطني للمعايير والتقنية في عامي 2000 و2004 عمليات إعادة بناء لحرائق فعلية استناداً إلى سجلات التحقيق وقياسات ميدانية، باستخدام نماذج فيزيائية تُبنى لتحقيقات بعينها لا توائم رقمية تُحدَّث باستمرار ولا ذكاء اصطناعي.'),
          ['ev-nist-fds-cherry', 'ev-nist-fds-hardware', 'ev-fsri-walls']),
        A('hypothesis-testing', 'emerging',
          L('Fire modelling to test origin hypotheses against physical evidence', 'نمذجة الحريق لاختبار فرضيات المنشأ في ضوء الأدلة المادية'),
          L('An individual NIST study tested fire sizes and locations against reported conditions, and NIJ-sponsored validation work relates model predictions to wall damage, while routine structured testing of competing hypotheses has not been verified.', 'اختبرت دراسة منفردة للمعهد الوطني للمعايير والتقنية أحجام الحريق ومواقعه مقابل الظروف المُبلّغ عنها، وتربط أعمال للتحقق من الصحة يرعاها المعهد الوطني للعدالة تنبؤات النماذج بأضرار الجدران، فيما لم يُتحقق من اختبار منظّم ومنتظم للفرضيات المتنافسة.'),
          ['ev-nist-fds-hardware', 'ev-fsri-walls']),
        A('wildfire-risk-simulation', 'experimental',
          L('Simulating wildfire risk with digital twins and high-resolution models', 'محاكاة مخاطر حرائق الغابات بالتوائم الرقمية والنماذج عالية الدقة'),
          L('Promoted in EU policy, with no twin described in operational use or validated against observed fires.', 'تروّج لها السياسات الأوروبية، دون وصف لتوأم رقمي قيد التشغيل أو جرى التحقق منه مقابل حرائق فعلية.'),
          ['ev-eu-com330']),
        A('building-models', 'insufficient',
          L('Live building models for incident command', 'نماذج حيّة للمباني لدعم قيادة الحوادث'),
          L('No verified source shows building information models or digital twins in operational incident response.', 'لا يُظهر أي مصدر موثّق استخدام نماذج معلومات المباني أو التوائم الرقمية في الاستجابة التشغيلية للحوادث.'),
          [])
      ]
    },
    {
      id: 'genai-investigations', lenses: ['intelligence', 'investigation'],
      title: L('Generative AI in investigations, with disclosure and oversight', 'الذكاء الاصطناعي التوليدي في التحقيقات، مع الإفصاح والرقابة'),
      statement: L(
        'Police services have begun using AI language tools to transcribe interviews, give investigators legal and procedural guidance and help members of the public prepare reports, and a UK prototype summarises case files within police systems. Governments and agencies are responding with labelling rules for AI-assisted reports, plans for AI in disclosure review, and bias guidance that calls for testing and human oversight.',
        'بدأت أجهزة شرطة باستخدام أدوات لغوية قائمة على الذكاء الاصطناعي لتفريغ المقابلات نصياً وتزويد المحققين بالإرشاد القانوني والإجرائي ومساعدة أفراد الجمهور على إعداد بلاغاتهم، ويلخّص نموذج أولي بريطاني ملفات القضايا داخل أنظمة الشرطة. وتستجيب الحكومات والجهات المختصة بقواعد تُلزم بالإفصاح عن التقارير المُعدّة بمساعدة الذكاء الاصطناعي، وبخطط لاستخدامه في مراجعة الأدلة لأغراض الإفصاح، وبإرشادات لمعالجة التحيز تدعو إلى الاختبار والإشراف البشري.'),
      limits: L(
        'All the uses are in policing, none in fire services or fire investigation, and several are reported through an INTERPOL newsletter that does not authenticate its contents. The sources describe what the tools do, not how accurate they are or how their outputs are treated in court; the case file summaries are a prototype and a policy plan, and the bias guidance sets out safeguards without showing how widely they are applied.',
        'جميع الاستخدامات في مجال العمل الشرطي، ولا يوجد منها شيء لدى أجهزة الإطفاء أو جهات التحقيق في الحرائق، وعدد منها منقول عبر نشرة للإنتربول لا تتحقق من صحة محتواها. وتصف المصادر وظائف الأدوات، لا مدى دقتها ولا كيفية التعامل مع مخرجاتها أمام القضاء، أما تلخيص ملفات القضايا فنموذج أولي وخطة سياساتية، كما تحدد إرشادات التحيز ضمانات دون أن تبيّن مدى تطبيقها.'),
      opportunities: [
        L('Less time on transcription, summaries and report writing, and more on analysis and scene work.', 'وقت أقل في التفريغ وإعداد الملخصات وكتابة التقارير، ووقت أكثر للتحليل والعمل الميداني.'),
        L('Consistent access to procedure and legal requirements at the point of need.', 'وصول متسق إلى الإجراءات والمتطلبات القانونية عند الحاجة إليها.'),
        L('Clear disclosure rules that make AI assistance visible and auditable.', 'قواعد إفصاح واضحة تجعل الاستعانة بالذكاء الاصطناعي ظاهرة وقابلة للتدقيق.')
      ],
      challenges: [
        L('Errors or bias in generated text entering statements and reports unnoticed.', 'تسرّب أخطاء أو تحيزات من النصوص المولّدة إلى الإفادات والتقارير دون أن تُلاحَظ.'),
        L('Keeping the initial AI-generated version and an audit trail, as disclosure laws begin to require.', 'الاحتفاظ بالنسخة الأولية التي أعدّها الذكاء الاصطناعي وبسجل تدقيق، كما بدأت قوانين الإفصاح تشترط.'),
        L('Ensuring that the investigator, not the tool, remains the author of every conclusion.', 'ضمان أن يبقى المحقق، لا الأداة، صاحب كل استنتاج.')
      ],
      watch: L(
        'Published use of generative AI by fire investigation units, independent evaluations of its accuracy, or court rulings on AI-assisted reports.',
        'استخدام منشور للذكاء الاصطناعي التوليدي لدى وحدات التحقيق في الحرائق، أو تقييمات مستقلة لدقته، أو أحكام قضائية بشأن التقارير المُعدّة بمساعدته.'),
      technologies: ['genai', 'ai-ml'],
      domains: ['ai-agentic', 'arson-intelligence', 'origin-cause'],
      sources: ['ev-mongolia-ai', 'ev-india-legal', 'ev-sg-report-lodging', 'ev-ca-sb524', 'ev-star-case-files', 'ev-uk-disclosure-ai', 'ev-europol-bias'],
      applications: [
        A('interview-transcription', 'experimental',
          L('Transcribing interviews and preparing statements for signature', 'تفريغ المقابلات نصياً وإعداد الإفادات للتوقيع'),
          L('One national police deployment, reported in a secondary newsletter, with no published accuracy results.', 'تطبيق لدى جهاز شرطة وطني واحد، ورد في نشرة ثانوية، دون نتائج منشورة عن دقته.'),
          ['ev-mongolia-ai']),
        A('legal-guidance', 'experimental',
          L('Legal and procedural guidance for investigators from a case description', 'إرشاد قانوني وإجرائي للمحققين انطلاقاً من وصف القضية'),
          L('A district police deployment reported in a secondary newsletter, with no evaluation of the accuracy of its answers.', 'تطبيق لدى شرطة إحدى المقاطعات ورد في نشرة ثانوية، دون تقييم لدقة إجاباته.'),
          ['ev-india-legal']),
        A('report-preparation', 'experimental',
          L('AI-assisted preparation of police reports, labelled and reviewed by a person', 'إعداد تقارير الشرطة بمساعدة الذكاء الاصطناعي مع وسمها ومراجعتها من قبل شخص مسؤول'),
          L('A Singapore service that prepares an initial version of a member of the public’s police report for review, and a state law requiring the original AI-generated version to be kept, both reported in a secondary newsletter without results on how accurate the reports are.', 'خدمة في سنغافورة تُعدّ نسخة أولية من بلاغ الشخص لدى الشرطة ليراجعه، وقانون ولاية يشترط الاحتفاظ بالنسخة الأولية التي أنتجها الذكاء الاصطناعي، وكلاهما ورد في نشرة ثانوية دون نتائج عن دقة التقارير.'),
          ['ev-sg-report-lodging', 'ev-ca-sb524']),
        A('case-file-summaries', 'experimental',
          L('Summarising case files and digital material for officers to check', 'تلخيص ملفات القضايا والمواد الرقمية ليتحقق منها الضباط'),
          L('A UK police prototype that runs within police systems and planned Home Office pilots for disclosure, with no operational use or accuracy results published yet.', 'نموذج أولي لدى الشرطة البريطانية يعمل داخل أنظمتها، وتجارب تعتزمها وزارة الداخلية البريطانية لأغراض الإفصاح، دون أي استخدام تشغيلي أو نتائج منشورة عن الدقة حتى الآن.'),
          ['ev-star-case-files', 'ev-uk-disclosure-ai']),
        A('bias-safeguards', 'experimental',
          L('Bias testing and human oversight for AI language tools', 'اختبار التحيز والإشراف البشري على أدوات الذكاء الاصطناعي اللغوية'),
          L('Recommended in Europol’s practical guide for law enforcement, but no verified source shows the checks applied to the tools above.', 'يوصي بها الدليل العملي ليوروبول لأجهزة إنفاذ القانون، غير أن أي مصدر موثّق لا يُظهر تطبيق هذه الفحوص على الأدوات المذكورة.'),
          ['ev-europol-bias'])
      ]
    },
    {
      id: 'structural-risk', lenses: ['prevention'],
      title: L('Predictive structural fire risk and inspection targeting', 'التنبؤ بمخاطر الحريق في المباني وتوجيه أعمال التفتيش'),
      statement: L(
        'With Atlanta Fire Rescue Department, university researchers used machine learning to estimate the fire risk of commercial properties, find properties missing from the inspection list and help the department prioritise inspections, and their 2016 paper reports that the work was already improving its inspections. EU attention to building fire statistics, and policing experience that predictive models can reinforce bias through skewed data and feedback loops, show what such models depend on and must guard against.',
        'استخدم باحثون جامعيون، بالتعاون مع إدارة الإطفاء والإنقاذ في أتلانتا، تعلّم الآلة لتقدير مخاطر الحريق في العقارات التجارية، والكشف عن عقارات لم تكن مدرجة في قائمة التفتيش، ومساعدة الإدارة على ترتيب أولويات التفتيش، وتفيد ورقتهم المنشورة عام 2016 بأن هذا العمل كان يُحسّن فعلاً أعمال التفتيش لديها. ويُظهر الاهتمام الأوروبي بإحصاءات حرائق المباني، والتجربة الشرطية التي تبيّن أن النماذج التنبؤية قد ترسّخ التحيز بفعل البيانات المنحازة وحلقات التغذية الراجعة، ما تعتمد عليه هذه النماذج وما يجب أن تحترز منه.'),
      limits: L(
        'The evidence for building risk models and inspection targeting is one fire department’s use, reported in a research paper written with the department as partner: independent evaluation of the accuracy and fairness of the estimates, and use by other services, have not been verified. The EU platform is a forum for exchanging knowledge rather than a risk model, the bias evidence comes from policing, and none of the wildfire evidence carries over to buildings.',
        'تقتصر أدلة نماذج مخاطر المباني وتوجيه التفتيش على استخدام لدى إدارة إطفاء واحدة، ورد في ورقة بحثية كُتبت بالشراكة مع الإدارة نفسها، ولم يُتحقق من أي تقييم مستقل لدقة التقديرات وإنصافها، ولا من استخدامها لدى أجهزة أخرى. والمنصة الأوروبية منتدى لتبادل المعرفة لا نموذج للمخاطر، وأدلة التحيز مستمدة من العمل الشرطي، ولا ينطبق شيء من أدلة حرائق الغابات على المباني.'),
      opportunities: [
        L('Directing inspection and prevention effort to the buildings and periods of highest risk.', 'توجيه جهود التفتيش والوقاية إلى المباني والفترات الأعلى خطورة.'),
        L('A documented, reviewable basis for prevention priorities.', 'أساس موثّق وقابل للمراجعة لتحديد أولويات الوقاية.'),
        L('Comparable building fire statistics that let services learn from each other’s incidents.', 'إحصاءات لحرائق المباني قابلة للمقارنة تتيح للأجهزة التعلم من حوادث بعضها بعضاً.')
      ],
      challenges: [
        L('Historical incident data can carry reporting bias that models then repeat.', 'قد تحمل بيانات الحوادث التاريخية تحيزاً في الإبلاغ تكرره النماذج لاحقاً.'),
        L('Feedback loops: places inspected more often generate more records and appear riskier.', 'حلقات التغذية الراجعة: فالأماكن التي تُفتَّش أكثر تُنتج سجلات أكثر فتبدو أعلى خطورة.'),
        L('Keeping each risk indication open to challenge, with the inspection decision taken by a named officer.', 'إبقاء كل مؤشر للمخاطر قابلاً للمراجعة والاعتراض، على أن يتخذ قرار التفتيش مسؤول محدد بالاسم.')
      ],
      watch: L(
        'Independent evaluations of fire services using predictive models to plan inspections, including how accuracy and bias were tested and who made the decisions.',
        'تقييمات مستقلة لأجهزة إطفاء تستخدم نماذج تنبؤية لتخطيط التفتيش، تبيّن كيفية اختبار الدقة والتحيز ومن اتخذ القرارات.'),
      technologies: ['predictive', 'ai-ml', 'geo'],
      domains: ['prevention-risk'],
      sources: ['ev-firebird-atlanta', 'ev-eu-fiep', 'ev-europol-bias'],
      applications: [
        A('building-risk-models', 'emerging',
          L('Models that estimate the fire risk of individual commercial buildings', 'نماذج تقدّر مخاطر الحريق في كل مبنى تجاري على حدة'),
          L('One fire department’s use with university researchers, whose 2016 paper reports improved inspections, with no independent evaluation of accuracy or fairness verified.', 'استخدام لدى إدارة إطفاء واحدة بالتعاون مع باحثين جامعيين، تفيد ورقتهم المنشورة عام 2016 بتحسّن أعمال التفتيش، دون التحقق من أي تقييم مستقل للدقة أو الإنصاف.'),
          ['ev-firebird-atlanta']),
        A('inspection-targeting', 'emerging',
          L('Targeting fire safety inspections by estimated risk', 'توجيه تفتيش السلامة من الحرائق وفق المخاطر المقدّرة'),
          L('The same department used a map of estimated risk to help prioritise commercial inspections, with no published evaluation against later fires.', 'استخدمت الإدارة نفسها خريطة للمخاطر المقدّرة للمساعدة في ترتيب أولويات تفتيش العقارات التجارية، دون تقييم منشور مقابل الحرائق اللاحقة.'),
          ['ev-firebird-atlanta']),
        A('fire-statistics', 'experimental',
          L('Shared building fire statistics and lessons from fire accidents', 'إحصاءات مشتركة لحرائق المباني ودروس مستفادة من حوادث الحريق'),
          L('Priority areas of an EU knowledge exchange platform whose secretariat is being procured, which concern the data such models need but are not themselves a risk model.', 'من المجالات ذات الأولوية لمنصة أوروبية لتبادل المعرفة يجري التعاقد على أمانتها الفنية، وهي تتعلق بالبيانات التي تحتاجها هذه النماذج لكنها ليست نموذجاً للمخاطر بحد ذاتها.'),
          ['ev-eu-fiep']),
        A('bias-testing', 'experimental',
          L('Testing building risk models for bias and feedback loops', 'اختبار نماذج مخاطر المباني بحثاً عن التحيز وحلقات التغذية الراجعة'),
          L('Recommended for predictive policing in Europol guidance and carried over to fire risk models by the portal, not shown in any fire service.', 'يوصي بها دليل يوروبول في مجال الشرطة التنبؤية، وتنقلها البوابة إلى نماذج مخاطر الحريق دون أن يظهر تطبيقها لدى أي جهاز إطفاء.'),
          ['ev-europol-bias'])
      ]
    },
    {
      id: 'wildfire-risk', lenses: ['prevention', 'firefighting', 'investigation'],
      title: L('Predictive wildfire risk: danger, risk assessment and planning', 'التنبؤ بمخاطر حرائق الغابات: درجة الخطر وتقييم المخاطر والتخطيط'),
      statement: L(
        'The European Commission already supports Member States in developing wildfire risk assessment methods and commits to standardised wildfire risk modelling at European scale by 2027. It also encourages Member States to investigate fire causes further, to understand better how wildfires are ignited.',
        'تدعم المفوضية الأوروبية حالياً الدول الأعضاء في تطوير منهجيات لتقييم مخاطر حرائق الغابات، وتلتزم ببناء نمذجة موحّدة لهذه المخاطر على المستوى الأوروبي بحلول عام 2027. كما تحث الدول الأعضاء على التعمق في التحقيق في أسباب الحرائق لفهم كيفية اندلاع حرائق الغابات فهماً أفضل.'),
      limits: L(
        'The evidence is EU policy: method development is supported now but not yet shown in operational use, while the European modelling capability and further cause investigation are a commitment and a recommendation rather than evaluated tools. The verified wildfire evidence in operational use concerns detection and burnt area mapping, not risk prediction; no verified source describes operational fire danger rating, which is a gap in the verified sources rather than a finding that such systems are absent, and none of this evidence applies to buildings.',
        'الأدلة سياسات أوروبية: فدعم تطوير المنهجيات قائم حالياً دون أن يظهر استخدامها تشغيلياً بعد، أما قدرة النمذجة الأوروبية والتعمق في التحقيق في الأسباب فهما التزام وتوصية لا أدوات خضعت للتقييم. وتتعلق الأدلة الموثّقة عن حرائق الغابات قيد التشغيل بالرصد ورسم خرائط المساحات المحترقة لا بالتنبؤ بالمخاطر، ولا يصف أي مصدر موثّق تصنيفاً تشغيلياً لدرجة خطر الحرائق، وهي ثغرة في المصادر الموثّقة لا استنتاج بغياب هذه الأنظمة، ولا ينطبق شيء من هذه الأدلة على المباني.'),
      opportunities: [
        L('Comparable wildfire risk assessments across regions and borders.', 'تقييمات لمخاطر حرائق الغابات قابلة للمقارنة بين المناطق وعبر الحدود.'),
        L('Prevention and preparedness directed to the landscapes and periods of highest risk.', 'توجيه جهود الوقاية والجاهزية إلى المناطق والفترات الأعلى خطورة.'),
        L('Cause investigation results that feed back into prevention planning.', 'نتائج التحقيق في أسباب الحرائق تُغذّي تخطيط الوقاية.')
      ],
      challenges: [
        L('Validating risk models against where fires actually start and spread.', 'التحقق من نماذج المخاطر بمقارنتها بالمواقع التي تندلع فيها الحرائق وتنتشر فعلاً.'),
        L('Incomplete records of fire causes, which limit what any model can learn.', 'نقص سجلات أسباب الحرائق، وهو ما يحدّ مما يمكن لأي نموذج أن يتعلمه.'),
        L('Aligning national methods with a European standard that is still being built.', 'مواءمة المنهجيات الوطنية مع معيار أوروبي ما زال قيد البناء.')
      ],
      watch: L(
        'Published evaluations of wildfire risk models or danger rating systems in operational use, including the European capability due by 2027.',
        'تقييمات منشورة لنماذج مخاطر حرائق الغابات أو أنظمة تصنيف درجة الخطر قيد التشغيل، بما فيها القدرة الأوروبية المقرر إنجازها بحلول عام 2027.'),
      technologies: ['predictive', 'geo'],
      domains: ['prevention-risk', 'origin-cause'],
      sources: ['ev-eu-com330'],
      applications: [
        A('danger-rating', 'insufficient',
          L('Fire weather and wildfire danger rating', 'تصنيف طقس الحرائق ودرجة خطر حرائق الغابات'),
          L('No verified source describes an operational danger rating service, a gap in the verified sources rather than evidence that such services are absent.', 'لا يصف أي مصدر موثّق خدمة تشغيلية لتصنيف درجة الخطر، وهي ثغرة في المصادر الموثّقة لا دليل على غياب مثل هذه الخدمات.'),
          []),
        A('risk-assessment-methods', 'experimental',
          L('National wildfire risk assessment methods developed with EU support', 'منهجيات وطنية لتقييم مخاطر حرائق الغابات تُطوَّر بدعم أوروبي'),
          L('The Commission supports this method development now, but its policy document describes methods still being developed, with no risk assessment shown in operational use or evaluated.', 'تدعم المفوضية تطوير هذه المنهجيات حالياً، لكن وثيقتها السياساتية تصف منهجيات ما زالت قيد التطوير، دون أن تُظهر أي تقييم للمخاطر قيد الاستخدام التشغيلي أو خضع للتقييم.'),
          ['ev-eu-com330']),
        A('european-risk-modelling', 'experimental',
          L('Standardised wildfire risk modelling at European scale', 'نمذجة موحّدة لمخاطر حرائق الغابات على المستوى الأوروبي'),
          L('A policy commitment for 2027, not yet a model in use.', 'التزام سياساتي لعام 2027، لا نموذج قيد الاستخدام بعد.'),
          ['ev-eu-com330']),
        A('cause-informed-prevention', 'experimental',
          L('Fire cause investigation to inform wildfire prevention planning', 'التحقيق في أسباب الحرائق لخدمة تخطيط الوقاية من حرائق الغابات'),
          L('A policy recommendation to investigate causes further, with no source yet showing cause data feeding risk assessment.', 'توصية سياساتية بالتعمق في التحقيق في الأسباب، دون أن يُظهر أي مصدر بعد توظيف بيانات الأسباب في تقييم المخاطر.'),
          ['ev-eu-com330'])
      ]
    },
    {
      id: 'battery-ev-fires', lenses: ['firefighting', 'investigation', 'prevention'],
      title: L('Lithium-ion battery and electric vehicle fires', 'حرائق بطاريات الليثيوم أيون والمركبات الكهربائية'),
      statement: L(
        'The European Commission states that building electrification, including solar installations, batteries and recharging infrastructure, changes fire safety risks, and is procuring guidance for Member States. A separate EU workstream is developing fire safety guidelines for electric vehicle charging in covered car parks.',
        'تؤكد المفوضية الأوروبية أن كهربة المباني، بما في ذلك منظومات الطاقة الشمسية والبطاريات وبنية الشحن، تغيّر مخاطر السلامة من الحرائق، وتعمل على إعداد إرشادات للدول الأعضاء. ويعمل مسار أوروبي مستقل على إعداد إرشادات للسلامة من الحرائق عند شحن المركبات الكهربائية في مواقف السيارات المغطاة.'),
      limits: L(
        'The only verified source is a regulator’s tender for guidance, which refers to batteries in general rather than lithium-ion chemistry, and it does not cover firefighting tactics or investigation methods. Both guidance strands were in preparation when the source was issued, and fire-sector research has not yet been checked.',
        'المصدر الموثّق الوحيد مناقصة أطلقتها جهة تنظيمية لإعداد إرشادات، وهي تشير إلى البطاريات عموماً لا إلى تقنية الليثيوم أيون تحديداً، ولا تتناول أساليب المكافحة أو مناهج التحقيق. وكان مسارا الإرشادات كلاهما قيد الإعداد عند صدور المصدر، ولم يُتحقق بعد من أبحاث قطاع الحرائق.'),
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
      sources: ['ev-eu-electrification'],
      applications: [
        A('building-guidance', 'experimental',
          L('EU fire safety guidance for batteries, solar installations and charging in buildings', 'إرشادات أوروبية للسلامة من الحرائق تخص البطاريات ومنظومات الطاقة الشمسية والشحن في المباني'),
          L('Guidance the European Commission was procuring when the tender was issued, which the source does not show as published or in use.', 'إرشادات كانت المفوضية الأوروبية تعمل على إعدادها عند طرح المناقصة، ولا يُظهر المصدر نشرها أو استخدامها.'),
          ['ev-eu-electrification']),
        A('car-park-guidance', 'experimental',
          L('Fire safety guidelines for electric vehicle charging in covered car parks', 'إرشادات السلامة من الحرائق لشحن المركبات الكهربائية في مواقف السيارات المغطاة'),
          L('Under development in a separate EU workstream that the same tender mentions without showing the guidelines themselves.', 'قيد الإعداد ضمن مسار أوروبي مستقل تشير إليه المناقصة نفسها دون أن تعرض الإرشادات ذاتها.'),
          ['ev-eu-electrification']),
        A('investigation-methods', 'insufficient',
          L('Origin and cause methods for battery and electric vehicle fires', 'مناهج تحديد المنشأ والسبب في حرائق البطاريات والمركبات الكهربائية'),
          L('No verified source on investigating these fires could be opened, so the evidence is insufficient to assess this application.', 'لم يتسنَّ فتح أي مصدر موثّق بشأن التحقيق في هذه الحرائق، ولذلك فالأدلة غير كافية لتقييم هذا التطبيق.'),
          []),
        A('firefighting-tactics', 'insufficient',
          L('Firefighting tactics for battery and electric vehicle fires', 'أساليب مكافحة حرائق البطاريات والمركبات الكهربائية'),
          L('No verified source covers how these fires are fought or how damaged batteries are made safe.', 'لا يتناول أي مصدر موثّق أساليب مكافحة هذه الحرائق أو تأمين البطاريات المتضررة.'),
          [])
      ]
    },
    {
      id: 'iot-sensors', lenses: ['firefighting', 'prevention'],
      title: L('IoT and smart sensors in buildings and at scenes', 'إنترنت الأشياء وأجهزة الاستشعار الذكية في المباني ومسارح الحوادث'),
      statement: L(
        'NIST researchers have developed a machine learning model that forecasts flashover from a building’s heat detector readings, even after some detectors fail. Europol’s foresight report on unmanned systems places networks of connected objects and sensors, which it calls the internet of everything, within the future operating environment for law enforcement.',
        'طوّر باحثون في المعهد الوطني للمعايير والتقنية في الولايات المتحدة نموذجاً لتعلّم الآلة يتنبأ بالاشتعال الوميضي الشامل من قراءات كواشف الحرارة في المبنى، حتى بعد تعطّل بعضها. ويُدرج تقرير يوروبول الاستشرافي عن الأنظمة غير المأهولة شبكات الأجسام وأجهزة الاستشعار المتصلة، أو ما يسميه إنترنت كل شيء، ضمن بيئة العمل المستقبلية لأجهزة إنفاذ القانون.'),
      limits: L(
        'The verified sources are a research model that its developers say needs further development before use at the fireground, and a policing foresight report that treats connected sensors as a future trend. No fire service deployment of connected sensors in buildings, on firefighters or at scenes has yet been verified.',
        'المصادر الموثّقة نموذج بحثي يذكر مطوّروه أنه يحتاج إلى مزيد من التطوير قبل استخدامه في مواقع الحرائق، وتقرير استشرافي في مجال العمل الشرطي يتناول أجهزة الاستشعار المتصلة بوصفها اتجاهاً مستقبلياً. ولم يُتحقق بعد من أي استخدام لأجهزة الاستشعار المتصلة لدى أجهزة الإطفاء، سواء في المباني أو لدى رجال الإطفاء أو في مسارح الحوادث.'),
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
        'Published fire-service or fire investigation use of connected building or scene sensors, or a field evaluation of flashover forecasting, with the operating agency named.',
        'استخدام منشور لأجهزة الاستشعار المتصلة في المباني أو مسارح الحوادث لدى أجهزة الإطفاء أو جهات التحقيق في الحرائق، أو تقييم ميداني للتنبؤ بالاشتعال الوميضي الشامل، مع تسمية الجهة المشغّلة.'),
      technologies: ['iot', 'ai-ml'],
      domains: ['prevention-risk', 'emergency-response', 'origin-cause'],
      sources: ['ev-nist-pflash', 'ev-europol-unmanned'],
      applications: [
        A('flashover-forecasting', 'experimental',
          L('Forecasting flashover from building heat detector readings to warn crews', 'التنبؤ بالاشتعال الوميضي الشامل من قراءات كواشف الحرارة في المبنى لتحذير الطواقم'),
          L('A NIST machine learning model tested on simulated and real fires, which NIST says needs further development before use at the fireground.', 'نموذج لتعلّم الآلة طوّره المعهد الوطني للمعايير والتقنية واختُبر على حرائق محاكاة وحرائق فعلية، ويذكر المعهد أنه يحتاج إلى مزيد من التطوير قبل استخدامه في مواقع الحرائق.'),
          ['ev-nist-pflash']),
        A('connected-sensors', 'experimental',
          L('Networks of connected sensors in the future operating environment', 'شبكات أجهزة الاستشعار المتصلة في بيئة العمل المستقبلية'),
          L('A trend in a policing foresight report, with no deployment described.', 'اتجاه يرد في تقرير استشرافي للعمل الشرطي، دون وصف لأي تطبيق فعلي.'),
          ['ev-europol-unmanned']),
        A('building-logs', 'insufficient',
          L('Detector and building system logs for reconstructing fires', 'سجلات الكواشف وأنظمة المباني لإعادة بناء مجريات الحريق'),
          L('No verified source describes connected building records used in fire investigation.', 'لا يصف أي مصدر موثّق توظيف سجلات أنظمة المباني المتصلة في التحقيق في الحرائق.'),
          []),
        A('crew-sensors', 'insufficient',
          L('Fireground and firefighter sensors for commanders', 'أجهزة استشعار موقع الحريق ورجال الإطفاء لخدمة القادة'),
          L('No verified source describes connected sensors worn by firefighters or placed at scenes in fire service use.', 'لا يصف أي مصدر موثّق أجهزة استشعار متصلة يرتديها رجال الإطفاء أو توضع في مسارح الحوادث قيد الاستخدام لدى أجهزة الإطفاء.'),
          [])
      ]
    }
  ];

  return { schema: 'fain.outlook/1', reviewed: '2026-12-07', status: 'draft', grades, lenses, themes };
});
