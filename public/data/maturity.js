'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: MATURITY BY USE CASE (fain.maturity/1)

   One assessment per portal use case (content/<domain>.js), of how mature that specific
   application is in the real world, assessed only on the evidence register (data/evidence.js).
   Not a judgement of the technology as a whole, and not a measure of adoption: the portal
   publishes no adoption figures or ratings.

     levels  the four levels, shared with Discover Technologies:
             established   routine operational use shown by published, verified evidence
             emerging      pilots, trials or early deployments, or validated research moving into
                           practice; routine use not yet shown
             experimental  research, prototypes, concepts or policy intentions only; no operational
                           use verified
             insufficient  not enough published evidence could be verified to assess maturity
     items   { uc: 'domain/use-case', level, application: what exactly is assessed (shown before the
             assessment, so it ends without a full stop), assessment: what the evidence shows and where
             it stops, sources: evidence register ids (none when the evidence is insufficient) }

   A source reported in INTERPOL Innovation Snapshots (`via`) is secondary, and the assessment says so.
   Secondary evidence counts one level lower until the operating organisation confirms it: routine use
   known only from a secondary report is at most emerging, and a pilot known only that way is at most
   experimental. Established needs evidence from the organisation that runs it or a public authority.
   Predictive wildfire risk and predictive structural fire risk are different applications and are
   never graded together. Checked by test/maturity.test.js; loaded by domain.js and context.js as
   the browser global FAIN_MATURITY.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_MATURITY = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const levels = {
    established: {
      title: { en: 'Established', ar: 'راسخ' },
      text: { en: 'Routine operational use of this application is shown by published, verified evidence from the organisation that runs it or a public authority.',
        ar: 'تُظهر أدلة منشورة وموثّقة، صادرة عن الجهة المشغّلة أو عن جهة رسمية، أن هذا التطبيق مستخدم بصورة اعتيادية في العمل التشغيلي.' }
    },
    emerging: {
      title: { en: 'Emerging', ar: 'ناشئ' },
      text: { en: 'The published evidence verified so far shows pilots, trials or early deployments, or validated research moving into practice. Routine operational use has not yet been shown, or is known only from a secondary report that the operating organisation has not yet confirmed.',
        ar: 'تُظهر الأدلة المنشورة الموثّقة حتى الآن مشاريع تجريبية أو تجارب ميدانية أو مراحل نشر أولى، أو أبحاثاً جرى التحقق منها وبدأت تنتقل إلى الممارسة. ولم يتبيّن بعد استخدام هذا التطبيق بصورة اعتيادية في العمل التشغيلي، أو أنه لا يُعرف إلا من مصدر ثانوي لم تؤكده الجهة المشغّلة بعد.' }
    },
    experimental: {
      title: { en: 'Experimental', ar: 'قيد البحث والتجريب' },
      text: { en: 'The published evidence verified so far shows research, prototypes, concepts or policy intentions, or a pilot known only from a secondary report. No operational use has been verified.',
        ar: 'تقتصر الأدلة المنشورة الموثّقة حتى الآن على أبحاث أو نماذج أولية أو تصورات أو توجهات في السياسات العامة، أو على مشروع تجريبي لا يُعرف إلا من مصدر ثانوي، ولم يُتحقق من أي استخدام تشغيلي.' }
    },
    insufficient: {
      title: { en: 'Insufficient evidence', ar: 'الأدلة غير كافية' },
      text: { en: 'Not enough published evidence could be verified to assess the maturity of this application.',
        ar: 'لم يُتحقق من أدلة منشورة كافية لتقييم مدى نضج هذا التطبيق.' }
    }
  };

  const items = [
    /* ---- firefighting and emergency response ---- */
    { uc: 'emergency-response/command', level: 'established',
      application: { en: 'Live information from callers, cameras and satellites for emergency centres and incident command',
        ar: 'معلومات حية من المبلّغين والكاميرات والأقمار الصناعية لمراكز الطوارئ وقيادة الحادث' },
      assessment: { en: 'Satellite rapid mapping of wildfires in Europe and camera alerts in CAL FIRE dispatch centres are in operational use. So are live video and location sharing from callers to the Korean police emergency centre, and a public app in Hong Kong that alerts the police emergency centre to possible accidents, both reported in a secondary newsletter. A single live picture that combines the building hazards on record with fireground conditions, as in the showcase, has not been verified in published evidence.',
        ar: 'تُستخدم تشغيلياً خرائط الأقمار الصناعية السريعة لحرائق الغابات في أوروبا وتنبيهات الكاميرات في مراكز الإرسال لدى إدارة الغابات والحماية من الحرائق في كاليفورنيا. ويُستخدم كذلك تبادل البث المرئي والموقع بين المبلّغين ومركز طوارئ الشرطة الكورية، وتطبيق متاح للجمهور في هونغ كونغ ينبّه مركز طوارئ الشرطة إلى الحوادث المحتملة، وكلاهما وارد في نشرة إخبارية ثانوية. أما الصورة الحية الموحّدة التي تجمع مخاطر المبنى المسجّلة وظروف موقع الحريق، كما يعرضها النموذج التوضيحي، فلم يُتحقق منها في أدلة منشورة.' },
      sources: ['ev-copernicus-ems', 'ev-calfire-ai-dispatch', 'ev-korea-reporting', 'ev-hk-rescue'] },
    { uc: 'emergency-response/resources', level: 'emerging',
      application: { en: 'Incident data and analytics to inform the allocation of fire and emergency resources',
        ar: 'بيانات الحوادث وتحليلاتها لدعم توزيع موارد الإطفاء والطوارئ' },
      assessment: { en: 'The US national incident reporting and analytics platform, live since January 2025, is designed to support resource allocation with near real-time incident data. Its routine use for allocation, and dynamic modelling of cover and move-up options while appliances are committed, have not been verified in published evidence.',
        ar: 'صُمّمت المنصة الوطنية الأمريكية للإبلاغ عن الحوادث وتحليلها، العاملة منذ يناير 2025، لدعم توزيع الموارد ببيانات شبه آنية عن الحوادث. ولم يُتحقق في أدلة منشورة من استخدامها الاعتيادي في توزيع الموارد، ولا من النمذجة الديناميكية للتغطية وخيارات إعادة تمركز الآليات أثناء انشغالها بالحوادث.' },
      sources: ['ev-usfa-neris'] },
    { uc: 'emergency-response/response', level: 'established',
      application: { en: 'Analysis of response times to fires, broken down into their components',
        ar: 'تحليل أزمنة الاستجابة للحرائق مقسّمةً إلى مكوّناتها' },
      assessment: { en: 'Accredited official statistics for England analyse response times to fires by call handling, crew turnout and drive time, using incident data collected through the national Fire and Rescue Data Platform. Automated flagging of patterns by station and month, as in the showcase, has not been verified in published evidence.',
        ar: 'تحلّل الإحصاءات الرسمية المعتمدة في إنجلترا أزمنة الاستجابة للحرائق حسب معالجة البلاغ وخروج الطاقم وزمن القيادة، استناداً إلى بيانات الحوادث المجمّعة عبر منصة بيانات الإطفاء والإنقاذ الوطنية. أما الرصد الآلي للأنماط حسب المركز والشهر، كما يعرضه النموذج التوضيحي، فلم يُتحقق منه في أدلة منشورة.' },
      sources: ['ev-uk-response-times'] },
    { uc: 'emergency-response/monitoring', level: 'established',
      application: { en: 'Camera and satellite monitoring of wildfires, with AI-assisted smoke detection',
        ar: 'رصد حرائق الغابات بالكاميرات والأقمار الصناعية، مع كشف الدخان بمساعدة الذكاء الاصطناعي' },
      assessment: { en: 'After a trial in several units, AI smoke detection on a wildfire camera network became available to all CAL FIRE dispatch centres in 2023, with trained staff vetting each alert before crews respond. The European Forest Fire Information System maps burnt areas from satellite imagery and compares each season with previous years. Monitoring conditions inside burning buildings is a different application: forecasting flashover from heat detector data has been shown only in NIST research.',
        ar: 'بعد تجربة في عدد من الوحدات، أصبح كشف الدخان بالذكاء الاصطناعي عبر شبكة كاميرات لرصد حرائق الغابات متاحاً لجميع مراكز الإرسال لدى إدارة الغابات والحماية من الحرائق في كاليفورنيا في عام 2023، ويتحقق موظفون مدرَّبون من كل تنبيه قبل تحرك الطواقم. ويرسم نظام معلومات حرائق الغابات الأوروبي خرائط المناطق المحترقة من صور الأقمار الصناعية ويقارن كل موسم بالسنوات السابقة. أما رصد الظروف داخل المباني المحترقة فتطبيق مختلف، إذ لم يظهر التنبؤ بالاشتعال الوميضي من بيانات كواشف الحرارة إلا في أبحاث المعهد الوطني للمعايير والتقنية.' },
      sources: ['ev-calfire-ai-dispatch', 'ev-calfire-ai-trial', 'ev-jrc-effis', 'ev-nist-pflash'] },
    { uc: 'emergency-response/recon', level: 'established',
      application: { en: 'Drones with live and thermal imaging for reconnaissance and search at incidents',
        ar: 'طائرات مسيّرة بتصوير حي وحراري للاستطلاع والبحث في الحوادث' },
      assessment: { en: 'London Fire Brigade uses drones fitted with thermal imaging cameras to help locate people in the water. Docked drones flown remotely in New South Wales and drones that fly autonomously to public safety alerts in New York are pilots, and Hong Kong police use drones that can pick up signals from people in distress; these are reported in a secondary newsletter. Aerial thermal overviews of fires themselves and ground robots for hazardous areas, as in the showcase, have not been verified in published evidence.',
        ar: 'تستخدم فرقة إطفاء لندن طائرات مسيّرة مزودة بكاميرات تصوير حراري للمساعدة في تحديد مواقع الأشخاص في المياه. أما الطائرات المسيّرة المتمركزة في محطات إرساء والمشغّلة عن بُعد في نيو ساوث ويلز، والطائرات التي تنطلق ذاتياً إلى بلاغات السلامة العامة في نيويورك، فهي مشاريع تجريبية، وتستخدم شرطة هونغ كونغ طائرات مسيّرة قادرة على التقاط إشارات الأشخاص المحتاجين إلى النجدة، وكل ذلك وارد في نشرة إخبارية ثانوية. ولم يُتحقق في أدلة منشورة من التصوير الحراري الجوي للحرائق نفسها ولا من الروبوتات الأرضية للمناطق الخطرة، كما يعرضها النموذج التوضيحي.' },
      sources: ['ev-lfb-drones', 'ev-nsw-drones', 'ev-nypd-dfr', 'ev-hk-rescue'] },

    /* ---- fire origin and cause investigation ---- */
    { uc: 'origin-cause/documentation', level: 'emerging',
      application: { en: 'Drone imagery and three-dimensional scanning to document scenes',
        ar: 'التصوير بالطائرات المسيّرة والمسح ثلاثي الأبعاد لتوثيق مسارح الحوادث' },
      assessment: { en: 'A secondary newsletter reports that the New York City Police Department has used drones since 2018 for three-dimensional scanning and mapping and to document collision and crime scenes, Europol lists three-dimensional crime scene mapping among current uses of unmanned systems in law enforcement, and NIJ-supported research compared the accuracy of aerial and ground scanning on staged scenes. None of these concerns fire scenes specifically, and live checking of what has been captured against the scene plan, as in the showcase, has not been verified.',
        ar: 'تفيد نشرة إخبارية ثانوية بأن شرطة مدينة نيويورك تستخدم الطائرات المسيّرة منذ عام 2018 في المسح والنمذجة ثلاثية الأبعاد وفي توثيق مواقع الحوادث المرورية ومسارح الجرائم، ويُدرج يوروبول رسم الخرائط ثلاثية الأبعاد لمسارح الجرائم ضمن الاستخدامات الحالية للأنظمة غير المأهولة في أجهزة إنفاذ القانون، وقارن بحث بدعم من المعهد الوطني للعدالة دقة المسح الجوي والأرضي في مسارح أُعدّت لهذا الغرض. ولا يتعلق أي من ذلك بمسارح الحرائق تحديداً، ولم يُتحقق من التدقيق الحي لما جرى التقاطه مقارنةً بمخطط المسرح، كما يعرضه النموذج التوضيحي.' },
      sources: ['ev-nypd-dfr', 'ev-europol-unmanned', 'ev-nij-aerial'] },
    { uc: 'origin-cause/correlation', level: 'insufficient',
      application: { en: 'Bringing scene records onto one timeline and plan, with conflicts flagged',
        ar: 'جمع سجلات مسرح الحريق على خط زمني ومخطط واحد، مع إبراز التعارضات' },
      assessment: { en: 'No published evidence of this application in fire investigation, whether in operational use, in a pilot or in research, could be verified. The evidence is insufficient to assess its maturity.',
        ar: 'لم يُتحقق من أي أدلة منشورة على هذا التطبيق في التحقيق في الحرائق، سواء في الاستخدام التشغيلي أو في المشاريع التجريبية أو في البحث. والأدلة غير كافية لتقييم مدى نضجه.' },
      sources: [] },
    { uc: 'origin-cause/hypotheses', level: 'emerging',
      application: { en: 'Testing origin and cause hypotheses against fire modelling and physical evidence',
        ar: 'اختبار فرضيات منشأ الحريق وسببه في ضوء نمذجة الحريق والأدلة المادية' },
      assessment: { en: 'Drawing on the FDNY and ATF investigations of a hardware store fire, NIST used fire modelling to test which fire sizes and locations were consistent with the reported conditions, and NIJ-sponsored research offers a pathway for relating model predictions to the damage patterns on walls. These are individual studies and validation research; structured, software-supported assessment of competing hypotheses, as in the showcase, has not been verified in published evidence.',
        ar: 'استناداً إلى تحقيقات إدارة إطفاء نيويورك ومكتب الكحول والتبغ والأسلحة النارية والمتفجرات في حريق متجر للأدوات، استخدم المعهد الوطني للمعايير والتقنية نمذجة الحريق لاختبار أحجام الحريق ومواقعه المتسقة مع الظروف المُبلَّغ عنها، ويقدّم بحث برعاية المعهد الوطني للعدالة سبيلاً لربط تنبؤات النماذج بأنماط الضرر على الجدران. وهذه دراسات فردية وأبحاث للتحقق من الصلاحية، أما التقييم المنهجي للفرضيات المتنافسة بدعم من البرمجيات، كما يعرضه النموذج التوضيحي، فلم يُتحقق منه في أدلة منشورة.' },
      sources: ['ev-nist-fds-hardware', 'ev-fsri-walls'] },
    { uc: 'origin-cause/reconstruction', level: 'established',
      application: { en: 'Computer fire modelling to reconstruct how a fire developed',
        ar: 'النمذجة الحاسوبية للحريق لإعادة بناء كيفية تطوره' },
      assessment: { en: 'NIST published reconstructions of real fires with its computational fire model in 2000 and 2004, drawing on fire department and ATF investigation records and on site measurements, and NIJ-sponsored research builds data to validate the fire models that investigators use. This is physics-based modelling, not AI, and its results are one input that investigators weigh with the physical evidence.',
        ar: 'نشر المعهد الوطني للمعايير والتقنية في عامي 2000 و2004 عمليات إعادة بناء لحرائق حقيقية بنموذجه الحاسوبي للحريق، استناداً إلى سجلات تحقيقات إدارات الإطفاء ومكتب الكحول والتبغ والأسلحة النارية والمتفجرات وإلى قياسات في الموقع، ويبني بحث برعاية المعهد الوطني للعدالة بيانات للتحقق من صلاحية نماذج الحريق التي يستخدمها المحققون. وهي نمذجة قائمة على الفيزياء لا على الذكاء الاصطناعي، ونتائجها مدخل واحد يزنه المحققون مع الأدلة المادية.' },
      sources: ['ev-nist-fds-cherry', 'ev-nist-fds-hardware', 'ev-fsri-walls'] },

    /* ---- arson and criminal intelligence ---- */
    { uc: 'arson-intelligence/linkage', level: 'insufficient',
      application: { en: 'Suggesting possible links between arson incidents for an analyst to review',
        ar: 'اقتراح روابط محتملة بين حوادث الحرق العمد ليراجعها المحلل' },
      assessment: { en: 'No published evidence of software-supported linkage of arson incidents, whether in operational use, in a pilot or in research, could be verified. The evidence is insufficient to assess its maturity.',
        ar: 'لم يُتحقق من أي أدلة منشورة على الربط بين حوادث الحرق العمد بدعم من البرمجيات، سواء في الاستخدام التشغيلي أو في المشاريع التجريبية أو في البحث. والأدلة غير كافية لتقييم مدى نضج هذا التطبيق.' },
      sources: [] },
    { uc: 'arson-intelligence/network', level: 'experimental',
      application: { en: 'Linking people, groups and aliases across cases in criminal intelligence',
        ar: 'ربط الأشخاص والجماعات والأسماء المستعارة عبر القضايا في الاستخبارات الجنائية' },
      assessment: { en: 'India’s National Investigation Agency launched a national platform in December 2025, reported in a secondary newsletter, that uses voice and fingerprint records to help investigators check whether separate cases or aliases relate to the same person or group. It concerns organised crime generally; network analysis applied to arson has not been verified in published evidence.',
        ar: 'أطلقت وكالة التحقيقات الوطنية في الهند في ديسمبر 2025 منصة وطنية، وفق نشرة إخبارية ثانوية، تستعين بسجلات الصوت والبصمات لمساعدة المحققين على التحقق مما إذا كانت قضايا أو أسماء مستعارة منفصلة تعود إلى الشخص أو الجماعة ذاتها. وهي تخص الجريمة المنظمة عموماً، ولم يُتحقق في أدلة منشورة من تطبيق تحليل الشبكات على الحرق العمد.' },
      sources: ['ev-india-ocnd'] },
    { uc: 'arson-intelligence/patterns', level: 'established',
      application: { en: 'Analysis of intentional fires by time, place and property to inform prevention',
        ar: 'تحليل الحرائق المتعمدة حسب الزمان والمكان ونوع العقار لدعم الوقاية' },
      assessment: { en: 'NFPA’s statistical analysis sets out the patterns of intentional structure fires in the United States by time of day, day of the week, month, property use and area of origin, from national incident data. Forecasting arson by place and day remains research: a study in Detroit found that citywide forecasts benefited from modelling how intentional fires cluster in time, while fine-scale hotspot forecasts did not.',
        ar: 'يعرض التحليل الإحصائي للجمعية الوطنية للحماية من الحرائق أنماط حرائق المباني المتعمدة في الولايات المتحدة حسب ساعة اليوم ويوم الأسبوع والشهر واستخدام العقار ومكان البدء، استناداً إلى بيانات الحوادث الوطنية. أما التنبؤ بالحرق العمد حسب المكان واليوم فلا يزال في طور البحث، إذ وجدت دراسة في ديترويت أن التنبؤات على مستوى المدينة استفادت من نمذجة تجمّع الحرائق المتعمدة زمنياً، بخلاف التنبؤات الدقيقة على مستوى البؤر.' },
      sources: ['ev-nfpa-intentional', 'ev-usfs-arson-forecast'] },
    { uc: 'arson-intelligence/integration', level: 'experimental',
      application: { en: 'Bringing intelligence reports, dossiers and case records together in one platform',
        ar: 'جمع تقارير الاستخبارات والملفات وسجلات القضايا في منصة واحدة' },
      assessment: { en: 'India’s national organised crime platform, launched in December 2025 and reported in a secondary newsletter, brings together reports, dossiers and related inputs on organised crime groups with AI support. Integration of intelligence about arson specifically, and the grading of intelligence reports, have not been verified in published evidence.',
        ar: 'تجمع المنصة الوطنية الهندية الخاصة بالجريمة المنظمة، التي أُطلقت في ديسمبر 2025 ووردت في نشرة إخبارية ثانوية، التقارير والملفات والمدخلات ذات الصلة بجماعات الجريمة المنظمة بدعم من الذكاء الاصطناعي. ولم يُتحقق في أدلة منشورة من دمج الاستخبارات المتعلقة بالحرق العمد تحديداً، ولا من تصنيف تقارير الاستخبارات حسب درجة موثوقيتها.' },
      sources: ['ev-india-ocnd'] },

    /* ---- digital and forensic intelligence ---- */
    { uc: 'digital-forensics/device', level: 'established',
      application: { en: 'Examining seized devices, with known files filtered out to focus the review',
        ar: 'فحص الأجهزة المضبوطة مع استبعاد الملفات المعروفة لتركيز المراجعة' },
      assessment: { en: 'NIST’s National Software Reference Library, which plays a frequent role in criminal investigations, lets digital forensic examiners filter known software files out of seized computers and phones. AI within forensic tools is less mature: the INTERPOL Digital Forensics Expert Group examined it with demonstrations in 2025, as a secondary newsletter reports, and the UK plans pilots of AI summaries of digital material with a view to wider use across police forces in 2027.',
        ar: 'تتيح المكتبة الوطنية المرجعية للبرمجيات لدى المعهد الوطني للمعايير والتقنية، التي تؤدي دوراً متكرراً في التحقيقات الجنائية، لفاحصي الأدلة الرقمية استبعاد ملفات البرمجيات المعروفة من الحواسيب والهواتف المضبوطة. أما الذكاء الاصطناعي داخل أدوات التحليل الجنائي فأقل نضجاً، إذ ناقشه فريق خبراء الأدلة الرقمية في الإنتربول مع عروض توضيحية في عام 2025، وفق نشرة إخبارية ثانوية، وتعتزم المملكة المتحدة تجربة ملخصات للمواد الرقمية بالذكاء الاصطناعي تمهيداً لتعميمها على قوات الشرطة في عام 2027.' },
      sources: ['ev-nist-nsrl', 'ev-interpol-dfeg', 'ev-uk-disclosure-ai', 'ev-uk-police-ai-factsheet'] },
    { uc: 'digital-forensics/cctv', level: 'experimental',
      application: { en: 'AI-assisted review and analysis of CCTV and multimedia footage for investigation',
        ar: 'مراجعة تسجيلات المراقبة والوسائط المتعددة وتحليلها بمساعدة الذكاء الاصطناعي لأغراض التحقيق' },
      assessment: { en: 'New York’s transit authority is examining AI analytics on live station camera feeds, as reported in a secondary newsletter, and rapid analysis of CCTV and digital media is a first-year focus of the UK’s National Centre for Police AI. A related application, automated redaction of media files, was in very limited use across UK policing in 2024, and a Home Office-funded review tested tools on synthetic data. Operational AI analysis of footage for investigations has not been verified.',
        ar: 'تدرس هيئة النقل في نيويورك تحليلات الذكاء الاصطناعي للبث المباشر من كاميرات المحطات، وفق نشرة إخبارية ثانوية، ويُعدّ التحليل السريع لتسجيلات المراقبة والوسائط الرقمية من أولويات المركز الوطني للذكاء الاصطناعي الشرطي في المملكة المتحدة في عامه الأول. أما الحجب الآلي في الملفات المرئية والصوتية، وهو تطبيق ذو صلة، فكان استخدامه محدوداً جداً في العمل الشرطي البريطاني في عام 2024، واختبرت مراجعة بتمويل من وزارة الداخلية أدواته على بيانات اصطناعية. ولم يُتحقق من تحليل تشغيلي للتسجيلات بالذكاء الاصطناعي لأغراض التحقيق.' },
      sources: ['ev-mta-cv', 'ev-uk-police-ai-factsheet', 'ev-ace-redaction'] },
    { uc: 'digital-forensics/lab', level: 'experimental',
      application: { en: 'Machine learning to classify fire debris samples by the presence of ignitable liquid',
        ar: 'التعلم الآلي لتصنيف عينات مخلفات الحرائق حسب احتوائها على سوائل قابلة للاشتعال' },
      assessment: { en: 'NIJ-sponsored research tested supervised machine learning classifiers on laboratory-generated fire debris samples and compared their classification of samples from large-scale test burns with that of an informed analyst. This is a validation study; use in routine laboratory casework has not been verified.',
        ar: 'اختبر بحث برعاية المعهد الوطني للعدالة مصنِّفات تعلّم آلي خاضعة للإشراف على عينات من مخلفات الحرائق أُعدّت مختبرياً، وقارن تصنيفها لعينات من حرائق اختبارية واسعة النطاق بتصنيف محلل مطّلع. وهي دراسة للتحقق من الصلاحية، ولم يُتحقق من استخدامها في العمل المختبري الاعتيادي في القضايا.' },
      sources: ['ev-nij-fire-debris-ml'] },
    { uc: 'digital-forensics/timeline', level: 'experimental',
      application: { en: 'Reconstructing events from timelines of digital artefacts',
        ar: 'إعادة بناء الأحداث من الخطوط الزمنية للآثار الرقمية' },
      assessment: { en: 'A survey of timeline-based event reconstruction in digital forensics, accepted for DFRWS USA in 2025, finds the research fragmented and sets out open challenges. Aligning phone, CCTV, vehicle and alarm records on one clock for fire investigation, as in the showcase, has not been verified in published evidence.',
        ar: 'تخلص دراسة مسحية حول إعادة بناء الأحداث من الخطوط الزمنية في التحليل الجنائي الرقمي، قُبلت للنشر في مؤتمر DFRWS USA في عام 2025، إلى أن البحث في هذا المجال مجزأ، وتعرض تحدياته المفتوحة. ولم يُتحقق في أدلة منشورة من مواءمة سجلات الهواتف وكاميرات المراقبة والمركبات وأجهزة الإنذار على توقيت واحد في التحقيق في الحرائق، كما يعرضها النموذج التوضيحي.' },
      sources: ['ev-sok-timeline'] },

    /* ---- insurance and financial fraud investigation ---- */
    { uc: 'insurance-fraud/claims', level: 'experimental',
      application: { en: 'Flagging insurance claims that may warrant investigation',
        ar: 'إبراز مطالبات التأمين التي قد تستدعي التحقيق' },
      assessment: { en: 'Peer-reviewed research with a Belgian insurer showed that features drawn from the network of claims, policyholders, brokers, experts and garages improved the supervised detection of motor insurance fraud, and a 2025 preprint with researchers from another insurer tested a graph-based method that explains its outputs. Both are research; operational use of such flags for fire claims has not been verified in published evidence.',
        ar: 'أظهر بحث محكَّم أُجري مع شركة تأمين بلجيكية أن الخصائص المستمدة من شبكة المطالبات وحاملي الوثائق والوسطاء والخبراء والورش حسّنت الكشف الموجَّه عن احتيال تأمين المركبات، واختبر بحث أولي صدر في عام 2025 بمشاركة باحثين من شركة تأمين أخرى أسلوباً قائماً على الشبكات يفسّر مخرجاته. وكلاهما في طور البحث، ولم يُتحقق في أدلة منشورة من استخدام هذه المؤشرات تشغيلياً في مطالبات تأمين الحريق.' },
      sources: ['ev-sna-insurance', 'ev-ggbm-insurance'] },
    { uc: 'insurance-fraud/motive', level: 'insufficient',
      application: { en: 'Analysing a policyholder’s finances and events to assess possible motive',
        ar: 'تحليل الأوضاع المالية لحامل الوثيقة والأحداث المتصلة به لتقدير الدافع المحتمل' },
      assessment: { en: 'No published evidence of software-supported analysis of financial motive in fire insurance investigation, whether in operational use, in a pilot or in research, could be verified. The evidence is insufficient to assess its maturity.',
        ar: 'لم يُتحقق من أي أدلة منشورة على تحليل الدافع المالي بدعم من البرمجيات في التحقيق في مطالبات تأمين الحريق، سواء في الاستخدام التشغيلي أو في المشاريع التجريبية أو في البحث. والأدلة غير كافية لتقييم مدى نضج هذا التطبيق.' },
      sources: [] },
    { uc: 'insurance-fraud/indicators', level: 'experimental',
      application: { en: 'Deriving fraud risk indicators from claims and the parties linked to them',
        ar: 'استخلاص مؤشرات مخاطر الاحتيال من المطالبات والأطراف المرتبطة بها' },
      assessment: { en: 'Peer-reviewed research with a Belgian insurer derived indicators from the network of parties linked to each claim, across lines of business including fire, and found that they improved the detection of motor insurance fraud. Operational use of such indicators for fire claims has not been verified in published evidence.',
        ar: 'استخلص بحث محكَّم أُجري مع شركة تأمين بلجيكية مؤشرات من شبكة الأطراف المرتبطة بكل مطالبة، عبر فروع تأمين منها الحريق، ووجد أنها حسّنت كشف احتيال تأمين المركبات. ولم يُتحقق في أدلة منشورة من استخدام هذه المؤشرات تشغيلياً في مطالبات تأمين الحريق.' },
      sources: ['ev-sna-insurance'] },
    { uc: 'insurance-fraud/entities', level: 'experimental',
      application: { en: 'Network analysis of the people, companies and policies connected to claims',
        ar: 'تحليل شبكات الأشخاص والشركات والوثائق المرتبطة بالمطالبات' },
      assessment: { en: 'Peer-reviewed research has linked an insurer’s claims to the policyholders, brokers, experts and garages involved, and a 2025 preprint tested a graph-based method on relationships among people, companies and policies, releasing a real-world Belgian company relationship dataset. Neither shows operational use in fire insurance investigation.',
        ar: 'ربط بحث محكَّم مطالبات شركة تأمين بحاملي الوثائق والوسطاء والخبراء والورش المعنية بها، واختبر بحث أولي صدر في عام 2025 أسلوباً قائماً على الشبكات للعلاقات بين الأشخاص والشركات والوثائق، ونشر بيانات حقيقية عن العلاقات بين الشركات في بلجيكا. ولا يُظهر أي منهما استخداماً تشغيلياً في التحقيق في مطالبات تأمين الحريق.' },
      sources: ['ev-sna-insurance', 'ev-ggbm-insurance'] },

    /* ---- fire prevention and risk assessment ---- */
    { uc: 'prevention-risk/predictive', level: 'emerging',
      application: { en: 'Predicting structural fire risk in commercial properties to target inspections',
        ar: 'التنبؤ بمخاطر الحريق في المباني التجارية لتوجيه أعمال التفتيش' },
      assessment: { en: 'This assessment concerns structural fire risk. With Atlanta Fire Rescue Department, researchers at the Georgia Institute of Technology used machine learning to estimate fire risk for commercial properties, and their 2016 paper reports that the work was already improving the department’s inspections. Use elsewhere and independent evaluation have not been verified. Predictive wildfire risk is a separate application: the wildfire evidence verified for this portal concerns detection and burnt area mapping, not risk prediction.',
        ar: 'يتعلق هذا التقييم بمخاطر الحريق في المباني. فقد استخدم باحثون في معهد جورجيا للتكنولوجيا، بالتعاون مع إدارة الإطفاء والإنقاذ في أتلانتا، التعلم الآلي لتقدير مخاطر الحريق في العقارات التجارية، وتشير ورقتهم الصادرة في عام 2016 إلى أن العمل بدأ بالفعل في تحسين عمليات التفتيش لدى الإدارة. ولم يُتحقق من استخدامه في أماكن أخرى ولا من تقييم مستقل له. أما التنبؤ بمخاطر حرائق الغابات فتطبيق منفصل، إذ تتعلق الأدلة الموثّقة في البوابة بشأن حرائق الغابات بالرصد ورسم خرائط المناطق المحترقة لا بالتنبؤ بالمخاطر.' },
      sources: ['ev-firebird-atlanta'] },
    { uc: 'prevention-risk/profile', level: 'emerging',
      application: { en: 'Profiling the fire risk of individual commercial buildings from combined data',
        ar: 'إعداد ملفات مخاطر الحريق للمباني التجارية كلٌّ على حدة من بيانات مجمّعة' },
      assessment: { en: 'The Atlanta framework combined data on commercial properties to estimate the fire risk of each one and to find properties missing from the inspection list. It is reported in a research paper written with the fire department as partner; routine use of building risk profiles elsewhere has not been verified.',
        ar: 'جمع إطار أتلانتا بيانات العقارات التجارية لتقدير مخاطر الحريق في كل منها وتحديد عقارات غير مدرجة في قوائم التفتيش. وهو وارد في ورقة بحثية أُعدّت بالشراكة مع إدارة الإطفاء، ولم يُتحقق من الاستخدام الاعتيادي لملفات مخاطر المباني في أماكن أخرى.' },
      sources: ['ev-firebird-atlanta'] },
    { uc: 'prevention-risk/prioritise', level: 'emerging',
      application: { en: 'Prioritising fire safety inspections by estimated risk',
        ar: 'ترتيب أولويات التفتيش على السلامة من الحرائق حسب المخاطر المقدّرة' },
      assessment: { en: 'Atlanta Fire Rescue Department used the framework’s interactive map of estimated risk to help prioritise commercial property inspections, as the 2016 paper reports. Planning inspections within capacity and checking coverage of high-risk premises, as in the showcase, has not been verified in published evidence.',
        ar: 'استعانت إدارة الإطفاء والإنقاذ في أتلانتا بالخريطة التفاعلية للمخاطر المقدّرة في هذا الإطار للمساعدة في ترتيب أولويات التفتيش على العقارات التجارية، وفق ما تذكره الورقة الصادرة في عام 2016. ولم يُتحقق في أدلة منشورة من تخطيط التفتيش ضمن القدرة المتاحة والتحقق من تغطية المنشآت عالية المخاطر، كما يعرضه النموذج التوضيحي.' },
      sources: ['ev-firebird-atlanta'] },
    { uc: 'prevention-risk/history', level: 'established',
      application: { en: 'Analysis of past incidents by time, cause and type to plan prevention',
        ar: 'تحليل الحوادث السابقة حسب الزمن والسبب والنوع لتخطيط الوقاية' },
      assessment: { en: 'Analysis of recorded incidents is part of routine practice: official statistics for England analyse the fires attended by fire and rescue services, NFPA sets out the patterns of intentional fires, the US national incident platform supports community risk reduction, and the European Forest Fire Information System compares each wildfire season with previous years. Automated flagging of patterns for campaign planning, as in the showcase, has not been verified in published evidence.',
        ar: 'يُعدّ تحليل الحوادث المسجّلة جزءاً من الممارسة الاعتيادية، إذ تحلّل الإحصاءات الرسمية في إنجلترا الحرائق التي تعاملت معها هيئات الإطفاء والإنقاذ، وتعرض الجمعية الوطنية للحماية من الحرائق أنماط الحرائق المتعمدة، وتدعم المنصة الوطنية الأمريكية للحوادث الحد من المخاطر في المجتمعات، ويقارن نظام معلومات حرائق الغابات الأوروبي كل موسم بالسنوات السابقة. ولم يُتحقق في أدلة منشورة من الرصد الآلي للأنماط لتخطيط الحملات، كما يعرضه النموذج التوضيحي.' },
      sources: ['ev-uk-response-times', 'ev-nfpa-intentional', 'ev-usfa-neris', 'ev-jrc-effis'] },

    /* ---- AI and agentic investigation ---- */
    { uc: 'ai-agentic/assistant', level: 'experimental',
      application: { en: 'AI assistants that support investigators with guidance and case tasks',
        ar: 'مساعدات بالذكاء الاصطناعي تدعم المحققين بالإرشاد وبمهام القضايا' },
      assessment: { en: 'Birbhum District Police in India introduced an AI chat assistant that suggests applicable legal sections and procedures to investigating officers, as a secondary newsletter reports, and a UK Police STAR Fund project built a working prototype that summarises case information within police systems. Case file assistants are among the first priorities of the UK’s National Centre for Police AI. Assistants that propose the next investigative steps for approval, as in the showcase, have not been verified in published evidence.',
        ar: 'أدخلت شرطة مقاطعة بيربهوم في الهند مساعداً محادثياً بالذكاء الاصطناعي يقترح على ضباط التحقيق المواد القانونية والإجراءات الواجبة، وفق نشرة إخبارية ثانوية، وطوّر مشروع ممول من صندوق STAR للشرطة في المملكة المتحدة نموذجاً أولياً عاملاً يلخّص معلومات القضايا داخل أنظمة الشرطة. وتأتي مساعدات ملفات القضايا ضمن الأولويات الأولى للمركز الوطني للذكاء الاصطناعي الشرطي في المملكة المتحدة. ولم يُتحقق في أدلة منشورة من مساعدات تقترح خطوات التحقيق التالية لاعتمادها، كما يعرضها النموذج التوضيحي.' },
      sources: ['ev-india-legal', 'ev-star-case-files', 'ev-uk-police-ai-factsheet'] },
    { uc: 'ai-agentic/review', level: 'experimental',
      application: { en: 'AI-assisted review of case files for gaps and inconsistencies',
        ar: 'مراجعة ملفات القضايا بمساعدة الذكاء الاصطناعي بحثاً عن الثغرات والتناقضات' },
      assessment: { en: 'A UK Police STAR Fund prototype uses large language models to summarise case information, check evidence against the elements of the offence and highlight inconsistencies for officers, with a trial being prepared. The Home Office plans pilots of AI summaries of digital material for disclosure and names case file and disclosure assistants among national priorities. No operational use has been verified.',
        ar: 'يستخدم نموذج أولي ممول من صندوق STAR للشرطة في المملكة المتحدة نماذج لغوية كبيرة لتلخيص معلومات القضايا ومقابلة الأدلة بأركان الجريمة وإبراز التناقضات للضباط، مع الإعداد لتجربته. وتعتزم وزارة الداخلية البريطانية تجربة ملخصات للمواد الرقمية بالذكاء الاصطناعي لأغراض الإفصاح، وتدرج مساعدات ملفات القضايا والإفصاح ضمن الأولويات الوطنية. ولم يُتحقق من أي استخدام تشغيلي.' },
      sources: ['ev-star-case-files', 'ev-uk-disclosure-ai', 'ev-uk-police-ai-factsheet'] },
    { uc: 'ai-agentic/custody', level: 'insufficient',
      application: { en: 'Checking chain of custody records for breaks and mismatches',
        ar: 'فحص سجلات سلسلة حيازة الأدلة بحثاً عن الانقطاعات وعدم التطابق' },
      assessment: { en: 'No published evidence of software-supported chain of custody checks, whether in operational use, in a pilot or in research, could be verified. The evidence is insufficient to assess its maturity.',
        ar: 'لم يُتحقق من أي أدلة منشورة على فحص سلسلة حيازة الأدلة بدعم من البرمجيات، سواء في الاستخدام التشغيلي أو في المشاريع التجريبية أو في البحث. والأدلة غير كافية لتقييم مدى نضج هذا التطبيق.' },
      sources: [] },
    { uc: 'ai-agentic/knowledge', level: 'experimental',
      application: { en: 'AI assistants that answer from legal codes, procedures and guidance',
        ar: 'مساعدات بالذكاء الاصطناعي تجيب استناداً إلى القوانين والإجراءات والتعليمات' },
      assessment: { en: 'Birbhum District Police’s AI chat assistant draws on the criminal codes, investigation procedures, court judgments and police orders to suggest applicable legal sections and procedures, and a secondary newsletter reports it as deployed across several police units. A governed register of the sources an assistant may draw on, as in the showcase, has not been verified in published evidence.',
        ar: 'يستند المساعد المحادثي بالذكاء الاصطناعي لدى شرطة مقاطعة بيربهوم إلى القوانين الجنائية وإجراءات التحقيق والأحكام القضائية والتعليمات الشرطية لاقتراح المواد القانونية والإجراءات الواجبة، وتفيد نشرة إخبارية ثانوية بنشره في عدد من الوحدات الشرطية. ولم يُتحقق في أدلة منشورة من سجل محوكم للمصادر التي يجوز للمساعد الاستناد إليها، كما يعرضه النموذج التوضيحي.' },
      sources: ['ev-india-legal'] },
    { uc: 'ai-agentic/reporting', level: 'experimental',
      application: { en: 'AI-assisted preparation of reports, reviewed and approved by a person',
        ar: 'إعداد التقارير بمساعدة الذكاء الاصطناعي مع مراجعتها واعتمادها من شخص مسؤول' },
      assessment: { en: 'The Singapore Police Force offers members of the public an AI-assisted service that prepares an initial version of their police report for them to review, and California’s Senate Bill 524 requires police reports written with AI assistance to be labelled and the original AI-generated version to be kept. Both are reported in a secondary newsletter. Report sections filled from a fixed template and approved one by one, as in the showcase, have not been verified in published evidence.',
        ar: 'توفّر قوة شرطة سنغافورة لأفراد الجمهور خدمة مدعومة بالذكاء الاصطناعي تُعدّ نصاً أولياً لبلاغهم الشرطي ليراجعوه، ويُلزم قانون مجلس الشيوخ رقم 524 في كاليفورنيا بوسم التقارير الشرطية المكتوبة بمساعدة الذكاء الاصطناعي وحفظ النسخة الأولية التي أنتجها. وكلاهما وارد في نشرة إخبارية ثانوية. ولم يُتحقق في أدلة منشورة من أقسام تقارير تُملأ وفق قالب ثابت وتُعتمد قسماً قسماً، كما يعرضها النموذج التوضيحي.' },
      sources: ['ev-sg-report-lodging', 'ev-ca-sb524'] },
    { uc: 'ai-agentic/statements', level: 'experimental',
      application: { en: 'Transcribing and summarising interviews and witness statements with AI',
        ar: 'تفريغ المقابلات وإفادات الشهود نصياً وتلخيصها بالذكاء الاصطناعي' },
      assessment: { en: 'The National Police Agency of Mongolia launched an AI system that transcribes interviews and statements as they are taken, with the investigator then obtaining the participant’s signature, as a secondary newsletter reports. A UK Police STAR Fund prototype summarises officers’ witness statements, and transcription pilots are a national priority in the UK. Summaries in which every sentence cites the transcript, as in the showcase, have not been verified in published evidence.',
        ar: 'أطلقت وكالة الشرطة الوطنية في منغوليا نظاماً للذكاء الاصطناعي يحوّل المقابلات والإفادات إلى نص مكتوب أثناء أخذها، ثم يحصل المحقق على توقيع صاحب الإفادة، وفق نشرة إخبارية ثانوية. ويلخّص نموذج أولي ممول من صندوق STAR للشرطة في المملكة المتحدة إفادات الشهود التي يحررها الضباط، وتُعدّ تجارب التفريغ النصي أولوية وطنية في المملكة المتحدة. ولم يُتحقق في أدلة منشورة من ملخصات تستند كل جملة فيها إلى موضعها في النص المفرّغ، كما يعرضها النموذج التوضيحي.' },
      sources: ['ev-mongolia-ai', 'ev-star-case-files', 'ev-uk-police-ai-factsheet'] }
  ];

  return { schema: 'fain.maturity/1', reviewed: '2026-12-07', levels, items };
});
