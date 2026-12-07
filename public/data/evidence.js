'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: EVIDENCE REGISTER (fain.evidence/1)

   Every published source the portal relies on for a real-world statement: Industry Pulse curated
   items, technology evidence, Outlook themes and the real-world applications of a use case all cite
   these ids. Each entry was opened and checked on the date in `verified`; the title is the source's
   own (kept in its original language), the organisation is the one that published or operates it,
   and `via` names a secondary publication where the item was reported rather than published by the
   operating organisation (INTERPOL Innovation Snapshots states that INTERPOL does not authenticate
   its contents, so those items are marked as reported).

   Nothing here is illustrative. A statement the register cannot support is not made: the page says
   that no evidence has been verified yet. Research notes: docs/research/2026-12-06/.

   Evidence of a real-world application also carries (checked by test/maturity.test.js):
     impl     operational (routine use) · pilot (pilot, trial or early deployment) · research
              (research, prototype or experimental application), for the application it shows
     country  where it was implemented or carried out
     implFor  where the same source shows a different kind for one of its use cases, that kind by use
              case (a police drone pilot that also reports routine scene documentation since 2018)
     uses     the use cases it illustrates, as 'domain/use-case' (ids from content/<domain>.js)
     summary  who did what, and its status, in English and Arabic (capabilities described
              generically: no product or supplier names)
   Use case maturity (data/maturity.js) is assessed on these items only.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_EVIDENCE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const V = '2026-12-06';
  const IS = (vol, url) => ({ via: `INTERPOL Innovation Snapshots, ${vol}`, url });
  const IS51 = IS('Vol. 5 Issue 1', 'https://www.interpol.int/content/download/22643/file/Innovation%20Snapshots%20Volume%205%20Issue%201%20FEB%202025.pdf');
  const IS54 = IS('Vol. 5 Issue 4', 'https://www.interpol.int/content/download/23281/file/Innovation%20Snapshots%20Volume%205%20Issue%204%20AUG%202025.pdf');
  const IS56 = IS('Vol. 5 Issue 6', 'https://www.interpol.int/content/download/23829/file/Innovation%20Snapshots%20Volume%205%20Issue%206%20DEC%202025.pdf');
  const IS61 = IS('Vol. 6 Issue 1', 'https://www.interpol.int/content/download/24365/file/Innovation%20Snapshots%20February%202026.pdf');
  const IS62 = IS('Vol. 6 Issue 2', 'https://www.interpol.int/content/download/24374/file/Innovation%20Snapshots%20April%202026.pdf');

  /* kind: policy · standard · research · report · implementation · pilot · event */
  const items = [
    { id: 'ev-eu-com330', kind: 'policy', date: '2026-03-25', org: 'European Commission',
      title: 'Communication from the Commission on integrated wildfire risk management, COM(2026) 330 final',
      url: 'https://ec.europa.eu/echo/files/civil_protection/communication_on_integrated_wildfire_risk_management.pdf' },
    { id: 'ev-eu-factsheet', kind: 'report', date: '2026-03', org: 'European Commission',
      title: 'What is the EU doing about wildfires? Factsheet: integrated wildfire risk management',
      url: 'https://ec.europa.eu/commission/presscorner/api/files/attachment/882390/Factsheet%20-%20Integrated%20wildfire%20risk%20management.pdf' },
    { id: 'ev-eu-fiep', kind: 'policy', date: '2026-09-08', org: 'European Commission, DG GROW',
      title: 'Call for tenders EC-GROW/2026/OP/0079: Technical Secretariat for the Fire Information Exchange Platform (FIEP)',
      url: 'https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/tender-details/docs/cff88f5b-ada8-4d2a-be6f-6e525c56f00f-CN/EN_TENDER_SPECIFICATIONS_EC-GROW2026OP0079_TS%20for%20FIEP_V1.pdf' },
    { id: 'ev-eu-electrification', kind: 'standard', date: '2025-02-21', org: 'European Commission, DG ENER',
      title: 'Call for tenders ENER/B3/2024-517: Guidance on fire safety linked to the electrification and renovation of buildings',
      url: 'https://ec.europa.eu/info/funding-tenders/opportunities/portal/screen/opportunities/tender-details/docs/f762535d-cef8-4774-b779-8b7f8f0c5b34-CN/Tender%20specifications%20Fire%20safety%20guidance%202024-517_final_V1.pdf' },
    { id: 'ev-copernicus-ems', kind: 'implementation', date: '2026-09-15', org: 'Copernicus Emergency Management Service',
      title: 'Copernicus EMS rapid mapping activations for wildfires in Greece, Croatia and Spain',
      url: 'https://emergency.copernicus.eu/news',
      impl: 'operational', country: 'European Union', uses: ['emergency-response/command'],
      summary: { en: 'The Copernicus Emergency Management Service published rapid mapping activations for wildfires in Spain, Croatia and Greece in September 2026, giving responders satellite-based maps of the affected areas. An operational service of the EU space programme.',
        ar: 'نشرت خدمة كوبرنيكوس لإدارة الطوارئ في سبتمبر 2026 تفعيلات للخرائط السريعة لحرائق الغابات في إسبانيا وكرواتيا واليونان، توفّر للجهات المستجيبة خرائط للمناطق المتأثرة مستندة إلى صور الأقمار الصناعية. وهي خدمة تشغيلية ضمن برنامج الفضاء الأوروبي.' } },
    { id: 'ev-wmo-firehub', kind: 'event', date: '2025-06-11', org: 'World Meteorological Organization',
      title: 'Global Fire Management Hub takes place as wildfires rage',
      url: 'https://wmo.int/media/news/global-fire-management-hub-takes-place-wildfires-rage' },
    { id: 'ev-wmo-smoke', kind: 'research', date: '2026-06-19', org: 'World Meteorological Organization',
      title: 'The Long Shadow of Wildfires: Smoke, Air Quality and Health (WMO Bulletin Vol. 75 (1))',
      url: 'https://wmo.int/resources/wmo-bulletin/wmo-bulletin-vol-7501-air-issue/long-shadow-of-wildfires-smoke-air-quality-and-health' },
    { id: 'ev-wmo-ews', kind: 'report', date: '2026-11-11', org: 'World Meteorological Organization',
      title: 'Global Status of Multi-Hazard Early Warning Systems 2026',
      url: 'https://wmo.int/resources/publication-series/global-status-of-multi-hazard-early-warning-systems/gsmhews-2026' },
    { id: 'ev-europol-unmanned', kind: 'research', date: '2025', org: 'Europol Innovation Lab',
      title: 'The Unmanned Future(s): The impact of robotics and unmanned systems on law enforcement',
      url: 'https://www.europol.europa.eu/cms/sites/default/files/documents/The-Unmanned-Future-Report.pdf' },
    { id: 'ev-europol-bias', kind: 'research', date: '2025', org: 'Europol Innovation Lab',
      title: 'AI bias in law enforcement: A practical guide',
      url: 'https://www.europol.europa.eu/cms/sites/default/files/documents/AI_bias_in_law_enforcement_-_practical_guide.pdf' },
    { id: 'ev-europol-assess', kind: 'standard', date: '2025-01', org: 'Europol Innovation Lab and the European Clearing Board',
      title: 'Assessing Technologies in Law Enforcement: A method for ethical decision-making',
      url: 'https://www.europol.europa.eu/cms/sites/default/files/documents/Assessing-Technologies-in-Law-enforcement.pdf' },
    { id: 'ev-interpol-illusions', kind: 'research', date: '2024-06', org: 'INTERPOL',
      title: 'Beyond Illusions: Unmasking the threat of synthetic media for law enforcement',
      url: 'https://www.interpol.int/content/download/21179/file/BEYOND%20ILLUSIONS_Report_2024.pdf' },
    { id: 'ev-nypd-dfr', kind: 'implementation', date: '2025-02', org: 'New York City Police Department', ...IS51,
      title: "New York Police pioneer 'Drone as First Responder' programme",
      impl: 'pilot', implFor: { 'origin-cause/documentation': 'operational' }, country: 'United States', uses: ['emergency-response/recon', 'origin-cause/documentation'],
      summary: { en: 'The New York City Police Department piloted drones that fly autonomously to the location of public safety alerts in several police commands and stream live video to officers. The newsletter also reports police drone use since 2018 for three-dimensional scanning and mapping and for documenting collision and crime scenes.',
        ar: 'جرّبت شرطة مدينة نيويورك في عدد من قياداتها طائرات مسيّرة تنطلق ذاتياً إلى مواقع بلاغات السلامة العامة وتبث مقاطع حية إلى الضباط. وتشير النشرة كذلك إلى استخدام الشرطة للطائرات المسيّرة منذ عام 2018 في المسح والنمذجة ثلاثية الأبعاد وفي توثيق مواقع الحوادث المرورية ومسارح الجرائم.' } },
    { id: 'ev-korea-reporting', kind: 'implementation', date: '2025-02', org: 'Korean National Police Agency', ...IS51,
      title: 'Korean Police: real-time reporting technology to aid victims',
      impl: 'operational', country: 'Republic of Korea', uses: ['emergency-response/command'],
      summary: { en: 'The Korean National Police Agency’s video emergency reporting system lets a caller share live video and an accurate location from their phone with the emergency call centre, including in large fires. Developed from 2019 to 2021 and introduced to police departments across the country from 2022.',
        ar: 'يتيح نظام البلاغات المرئية لدى وكالة الشرطة الوطنية الكورية للمبلّغ أن يشارك من هاتفه بثاً مباشراً وموقعاً دقيقاً مع مركز تلقي البلاغات، بما في ذلك في الحرائق الكبيرة. طُوّر النظام بين عامي 2019 و2021، وبدأ تعميمه على أقسام الشرطة في أنحاء البلاد منذ عام 2022.' } },
    { id: 'ev-interpol-dfeg', kind: 'event', date: '2025-08', org: 'INTERPOL Digital Forensics Expert Group', ...IS54,
      title: 'Digital forensics experts explore AI, deepfakes, and evolving digital threats',
      impl: 'research', country: 'Hong Kong SAR, China', uses: ['digital-forensics/device'],
      summary: { en: 'At its July 2025 meeting in Hong Kong, the INTERPOL Digital Forensics Expert Group examined the use of AI and large language models in digital forensic tools, with demonstrations of how they can help interpret digital artefacts and manage large volumes of data. An expert exchange with demonstrations, not a deployment.',
        ar: 'ناقش فريق خبراء الأدلة الرقمية في الإنتربول، في اجتماعه بهونغ كونغ في يوليو 2025، استخدام الذكاء الاصطناعي والنماذج اللغوية الكبيرة في أدوات التحليل الجنائي الرقمي، مع عروض توضيحية لكيفية مساعدتها في تفسير الآثار الرقمية والتعامل مع أحجام البيانات الكبيرة. وهو تبادل للخبرات مصحوب بعروض توضيحية، وليس تطبيقاً تشغيلياً.' } },
    { id: 'ev-hk-rescue', kind: 'implementation', date: '2025-08', org: 'Hong Kong Police Force', ...IS54,
      title: "Hong Kong Police Force's smart rescue ecosystem",
      impl: 'operational', country: 'Hong Kong SAR, China', uses: ['emergency-response/command', 'emergency-response/recon'],
      summary: { en: 'The Hong Kong Police Force’s smart rescue ecosystem combines a public mobile app, which uses AI to detect possible accidents and alert the emergency centre, with drones that can pick up signals from people in distress. The app is in public use.',
        ar: 'تجمع منظومة الإنقاذ الذكية لدى شرطة هونغ كونغ بين تطبيق للهواتف متاح للجمهور يستخدم الذكاء الاصطناعي لرصد الحوادث المحتملة وتنبيه مركز الطوارئ، وطائرات مسيّرة قادرة على التقاط إشارات الأشخاص المحتاجين إلى النجدة. والتطبيق مستخدم لدى الجمهور.' } },
    { id: 'ev-ca-sb524', kind: 'standard', date: '2025-12', org: 'State of California', ...IS56,
      title: 'California requires transparency in AI-drafted police reports (Senate Bill 524)',
      country: 'United States',
      summary: { en: 'California’s Senate Bill 524 requires any police report written with AI assistance to be labelled as such, an audit trail of who used the tool and which recordings were used, and the original AI-generated version to be kept alongside the final report.',
        ar: 'يُلزم قانون مجلس الشيوخ رقم 524 في ولاية كاليفورنيا بوسم أي تقرير شرطي كُتب بمساعدة الذكاء الاصطناعي، والاحتفاظ بسجل تدقيق يبيّن من استخدم الأداة والتسجيلات التي استُند إليها، وحفظ النسخة الأولية التي أنتجها الذكاء الاصطناعي إلى جانب التقرير النهائي.' } },
    { id: 'ev-nsw-drones', kind: 'pilot', date: '2026-02', org: 'NSW Police Force', ...IS61,
      title: 'Local police in Australia trial remote-operated drones',
      impl: 'pilot', country: 'Australia', uses: ['emergency-response/recon'],
      summary: { en: 'NSW Police Force began a six-month trial of drones docked on the roof of Moree Police Station and flown remotely by its Aviation Command, streaming live footage to officers and responders at incidents, serious collisions and searches.',
        ar: 'بدأت شرطة نيو ساوث ويلز تجربة مدتها ستة أشهر لطائرات مسيّرة متمركزة في محطات إرساء على سطح مركز شرطة موري، تشغّلها قيادة الطيران في الشرطة عن بُعد، لبث مقاطع حية إلى الضباط والمستجيبين في الحوادث والتصادمات الخطيرة وعمليات البحث.' } },
    { id: 'ev-mongolia-ai', kind: 'pilot', date: '2026-02', org: 'National Police Agency of Mongolia', ...IS61,
      title: 'Mongolian police integrate AI into investigative procedures',
      impl: 'pilot', country: 'Mongolia', uses: ['ai-agentic/statements'],
      summary: { en: 'The National Police Agency of Mongolia launched an AI system that transcribes police interviews and statements as they are taken, so that investigators can concentrate on the interview. The investigator then downloads the document and obtains the participant’s signature.',
        ar: 'أطلقت وكالة الشرطة الوطنية في منغوليا نظاماً للذكاء الاصطناعي يحوّل المقابلات والإفادات إلى نص مكتوب أثناء أخذها، ليتفرغ المحققون لإدارة المقابلة. ثم ينزّل المحقق المستند ويحصل على توقيع صاحب الإفادة.' } },
    { id: 'ev-mta-cv', kind: 'pilot', date: '2026-02', org: 'New York Metropolitan Transportation Authority', ...IS61,
      title: "Monitoring threat in New York's urban transit using AI",
      impl: 'research', country: 'United States', uses: ['digital-forensics/cctv'],
      summary: { en: 'The New York Metropolitan Transportation Authority is examining how AI video analytics could scan live feeds from its station cameras for predefined risk indicators and alert human operators. Operators would judge whether to intervene. Under consideration, not deployed.',
        ar: 'تدرس هيئة النقل الحضري في نيويورك كيف يمكن لتحليلات الفيديو بالذكاء الاصطناعي أن تفحص البث المباشر من كاميرات المحطات بحثاً عن مؤشرات خطر محددة مسبقاً وأن تنبّه المشغّلين. ويقدّر المشغّلون الحاجة إلى التدخل. ولا يزال الأمر قيد الدراسة ولم يُطبَّق.' } },
    { id: 'ev-uk-deepfake', kind: 'standard', date: '2026-04', org: 'UK Government', ...IS62,
      title: 'UK develops deepfake detection evaluation framework' },
    { id: 'ev-synthwave-plus', kind: 'research', date: '2026-04', org: 'INTERPOL Innovation Centre', url: IS62.url,
      title: 'Project SynthWave PLUS expands global response to synthetic media' },
    { id: 'ev-india-legal', kind: 'implementation', date: '2026-04', org: 'Birbhum District Police, West Bengal', ...IS62,
      title: 'AI app for real-time legal guidance in India',
      impl: 'pilot', country: 'India', uses: ['ai-agentic/knowledge', 'ai-agentic/assistant'],
      summary: { en: 'Birbhum District Police introduced an AI chat assistant that suggests the applicable legal sections and required procedures from a brief case description, drawing on the criminal codes, investigation procedures, court judgments and police orders. It is reported as deployed across several police units for investigating officers.',
        ar: 'أدخلت شرطة مقاطعة بيربهوم مساعداً محادثياً بالذكاء الاصطناعي يقترح المواد القانونية والإجراءات الواجبة انطلاقاً من وصف موجز للقضية، مستنداً إلى القوانين الجنائية وإجراءات التحقيق والأحكام القضائية والتعليمات الشرطية. وتفيد التقارير بنشره في عدد من الوحدات الشرطية لخدمة ضباط التحقيق.' } },

    /* ---- verified real-world applications of the use cases, by domain ---- */
    /* firefighting and emergency response */
    { id: 'ev-calfire-ai-trial', kind: 'pilot', date: '2023-07-10', org: 'California Department of Forestry and Fire Protection (CAL FIRE)',
      title: 'CAL FIRE and University of California San Diego’s ALERTCalifornia Program Join Forces to Enhance Wildfire Response with Artificial Intelligence Implementation Trial',
      url: 'https://alertcalifornia.org/cal-fire-and-university-of-california-san-diegos-alertcalifornia-program-join-forces-to-enhance-wildfire-response-with-artificial-intelligence-implementation-trial/',
      impl: 'pilot', country: 'United States', uses: ['emergency-response/monitoring'],
      summary: { en: 'CAL FIRE announced an AI implementation trial in several of its units on the ALERTCalifornia camera network run by UC San Diego: a machine-learned tool flags anomalies such as possible smoke in the camera feeds and notifies emergency command centres for further investigation.',
        ar: 'أعلنت إدارة الغابات والحماية من الحرائق في كاليفورنيا تجربة لتطبيق الذكاء الاصطناعي في عدد من وحداتها على شبكة كاميرات برنامج ALERTCalifornia التابع لجامعة كاليفورنيا في سان دييغو، إذ ترصد أداة مدرَّبة آلياً حالات غير اعتيادية في بث الكاميرات، كالدخان المحتمل، وتُبلغ مراكز قيادة الطوارئ لمزيد من التحقق.' } },
    { id: 'ev-calfire-ai-dispatch', kind: 'implementation', date: '2023-10-24', org: 'UC San Diego ALERTCalifornia and CAL FIRE',
      title: 'ALERTCalifornia and CAL FIRE’s fire detection AI program named one of TIME’s Best Inventions of 2023',
      url: 'https://alertcalifornia.org/alertcalifornia-and-cal-fires-fire-detection-ai-program-named-one-of-times-best-inventions-of-2023/',
      impl: 'operational', country: 'United States', uses: ['emergency-response/monitoring', 'emergency-response/command'],
      summary: { en: 'The AI wildfire detection tool became available to all of CAL FIRE’s emergency dispatch centres in September 2023. When it spots a potential fire on the camera network it alerts firefighters with an estimated location, and trained watchstanders vet the incident before crews respond.',
        ar: 'أصبحت أداة رصد حرائق الغابات بالذكاء الاصطناعي متاحة لجميع مراكز الإرسال لدى إدارة الغابات والحماية من الحرائق في كاليفورنيا منذ سبتمبر 2023. وعندما ترصد حريقاً محتملاً عبر شبكة الكاميرات تنبّه رجال الإطفاء مع موقع تقديري، ويتحقق مراقبون مدرَّبون من الحادث قبل تحرك الطواقم.' } },
    { id: 'ev-nist-pflash', kind: 'research', date: '2021-06-01', org: 'National Institute of Standards and Technology (NIST)',
      title: 'How AI Could Alert Firefighters of Imminent Danger',
      url: 'https://www.nist.gov/news-events/news/2021/06/how-ai-could-alert-firefighters-imminent-danger',
      impl: 'research', country: 'United States', uses: ['emergency-response/monitoring'],
      summary: { en: 'NIST researchers developed a machine learning model that uses temperature data from a building’s heat detectors, even after some of them fail, to forecast flashover. It was tested on simulated fires and a set of real fires, and NIST describes it as needing further development before use at the fireground.',
        ar: 'طوّر باحثون في المعهد الوطني للمعايير والتقنية نموذجاً للتعلم الآلي يستخدم بيانات الحرارة من كواشف الحرارة في المبنى، حتى بعد تعطل بعضها، للتنبؤ بحدوث الاشتعال الوميضي. واختُبر النموذج على حرائق محاكاة ومجموعة من الحرائق الحقيقية، ويرى المعهد أنه يحتاج إلى مزيد من التطوير قبل استخدامه في موقع الحريق.' } },
    { id: 'ev-usfa-neris', kind: 'implementation', date: '2026-06-29', org: 'U.S. Fire Administration (FEMA)',
      title: 'National Emergency Response Information System (NERIS) Surpasses 15 million in All-Hazards Reporting',
      url: 'https://www.usfa.fema.gov/about/media-releases/neris-surpasses-15-million-in-all-hazards-reporting/',
      impl: 'operational', country: 'United States', uses: ['emergency-response/resources', 'prevention-risk/history'],
      summary: { en: 'NERIS, the national all-hazards incident reporting and analytics platform developed by the U.S. Fire Administration with UL’s Fire Safety Research Institute, went live in January 2025. It consolidates near real-time incident data from fire and emergency medical organisations to support resource allocation and community risk reduction.',
        ar: 'انطلقت في يناير 2025 منصة NERIS، المنصة الوطنية للإبلاغ عن الحوادث بجميع أنواعها وتحليلها، التي طوّرتها الإدارة الأمريكية للحرائق مع معهد أبحاث السلامة من الحرائق. وهي تجمع بيانات شبه آنية عن الحوادث من أجهزة الإطفاء والإسعاف لدعم توزيع الموارد والحد من المخاطر في المجتمعات.' } },
    { id: 'ev-uk-response-times', kind: 'report', date: '2026-08-19', org: 'Ministry of Housing, Communities and Local Government',
      title: 'Detailed analysis of fires and response times to fires attended by fire and rescue services, England, year ending March 2026',
      url: 'https://www.gov.uk/government/statistics/detailed-analysis-of-fires-england-year-ending-march-2026/detailed-analysis-of-fires-and-response-times-to-fires-attended-by-fire-and-rescue-services-england-year-ending-march-2026',
      impl: 'operational', country: 'United Kingdom (England)', uses: ['emergency-response/response', 'prevention-risk/history'],
      summary: { en: 'Accredited official statistics analyse response times to fires in England by component (call handling, crew turnout and drive time) and by type of fire and rescue authority, using incident data collected through the national Fire and Rescue Data Platform.',
        ar: 'تحلّل الإحصاءات الرسمية المعتمدة أزمنة الاستجابة للحرائق في إنجلترا حسب مكوّناتها، أي معالجة البلاغ وخروج الطاقم وزمن القيادة، وحسب نوع هيئة الإطفاء والإنقاذ، استناداً إلى بيانات الحوادث المجمّعة عبر منصة بيانات الإطفاء والإنقاذ الوطنية.' } },
    { id: 'ev-jrc-effis', kind: 'implementation', date: '2026-11-06', org: 'European Commission, Joint Research Centre',
      title: 'Current wildfire situation in Europe',
      url: 'https://joint-research-centre.ec.europa.eu/scientific-activities/natural-and-man-made-hazards/forest-fires/current-wildfire-situation-europe_en',
      impl: 'operational', country: 'European Union', uses: ['emergency-response/monitoring', 'prevention-risk/history'],
      summary: { en: 'The European Forest Fire Information System, implemented by the JRC within the Copernicus Emergency Management Service, maps burnt areas from satellite imagery, with trained analysts delineating fire perimeters, and compares each season with the record of previous years.',
        ar: 'يرسم نظام معلومات حرائق الغابات الأوروبي، الذي ينفّذه مركز البحوث المشترك ضمن خدمة كوبرنيكوس لإدارة الطوارئ، خرائط المناطق المحترقة من صور الأقمار الصناعية، إذ يحدد محللون مدرَّبون حدود الحرائق، ويقارن كل موسم بسجل السنوات السابقة.' } },
    { id: 'ev-lfb-drones', kind: 'implementation', date: '2025-07-25', org: 'London Fire Brigade',
      title: 'London Fire Brigade urges caution around water as drownings rise',
      url: 'https://www.london-fire.gov.uk/news/2025-news/july/london-fire-brigade-urges-caution-around-water-as-drownings-rise',
      impl: 'operational', country: 'United Kingdom', uses: ['emergency-response/recon'],
      summary: { en: 'London Fire Brigade states that its specialist water rescue resources include drones fitted with thermal imaging cameras to help locate and rescue people in the water.',
        ar: 'تذكر فرقة إطفاء لندن أن مواردها المتخصصة في الإنقاذ المائي تشمل طائرات مسيّرة مزودة بكاميرات تصوير حراري للمساعدة في تحديد مواقع الأشخاص في المياه وإنقاذهم.' } },

    /* fire origin and cause investigation */
    { id: 'ev-nist-fds-hardware', kind: 'report', date: '2004-05-01', org: 'National Institute of Standards and Technology (NIST)',
      title: 'Simulation of the Dynamics of a Fire in the Basement of a Hardware Store- New York, June 17, 2001',
      url: 'https://www.nist.gov/publications/simulation-dynamics-fire-basement-hardware-store-new-york-june-17-2001',
      impl: 'operational', country: 'United States', uses: ['origin-cause/reconstruction', 'origin-cause/hypotheses'],
      summary: { en: 'NIST used its Fire Dynamics Simulator to reconstruct part of a fire in the basement of a hardware store, building the model from information and photographs from the FDNY and ATF investigations and testing which fire sizes and locations were consistent with the reported conditions.',
        ar: 'استخدم المعهد الوطني للمعايير والتقنية برنامجه لمحاكاة ديناميكيات الحريق لإعادة بناء جزء من حريق في قبو متجر للأدوات، مستنداً إلى معلومات وصور من تحقيقات إدارة إطفاء نيويورك ومكتب الكحول والتبغ والأسلحة النارية والمتفجرات، لاختبار أحجام الحريق ومواقعه المتسقة مع الظروف المُبلَّغ عنها.' } },
    { id: 'ev-nist-fds-cherry', kind: 'report', date: '2000-04-30', org: 'National Institute of Standards and Technology (NIST)',
      title: 'Simulation of the Dynamics of the Fire at 3146 Cherry Road NE Washington D.C., May 30, 1999 (NISTIR 6510)',
      url: 'https://www.nist.gov/publications/simulation-dynamics-fire-3146-cherry-road-ne-washington-dc-may-30-1999-nistir-6510',
      impl: 'operational', country: 'United States', uses: ['origin-cause/reconstruction'],
      summary: { en: 'NIST ran Fire Dynamics Simulator calculations to give insight into the thermal conditions during a house fire in Washington, D.C., with inputs from the District of Columbia Fire and Emergency Medical Services Department’s reconstruction committee and from NIST’s own site measurements.',
        ar: 'أجرى المعهد الوطني للمعايير والتقنية حسابات ببرنامج محاكاة ديناميكيات الحريق لفهم الظروف الحرارية خلال حريق منزل في واشنطن العاصمة، مستنداً إلى مدخلات من لجنة إعادة البناء في إدارة الإطفاء والخدمات الطبية الطارئة بالمقاطعة وإلى قياسات المعهد في الموقع.' } },
    { id: 'ev-fsri-walls', kind: 'research', date: '2024-09', org: 'UL Research Institutes, Fire Safety Research Institute',
      title: 'Measurement of Heat Transfer and Fire Damage Patterns on Walls for Fire Model Validation',
      url: 'https://doi.org/10.54206/102376/HNKR9109',
      impl: 'research', country: 'United States', uses: ['origin-cause/reconstruction', 'origin-cause/hypotheses'],
      summary: { en: 'An NIJ-sponsored technical report sets out experiments in which walls were exposed to controlled fires to build a dataset for validating the fire models used by investigators. It found a distinct relationship between mass loss in plasterboard walls, which fire models can predict, and the discolouration damage patterns seen on them, a pathway for relating fire model predictions to physical evidence collected in an investigation.',
        ar: 'يعرض تقرير فني برعاية المعهد الوطني للعدالة تجارب عُرّضت فيها جدران لحرائق مضبوطة لبناء مجموعة بيانات تُستخدم في التحقق من صلاحية نماذج الحريق التي يعتمد عليها المحققون. ووجد التقرير علاقة واضحة بين فقدان الكتلة في جدران الألواح الجبسية، وهو ما يمكن لنماذج الحريق التنبؤ به، وأنماط ضرر تغيّر اللون الظاهرة عليها، بما يفتح سبيلاً لربط تنبؤات نماذج الحريق بالأدلة المادية التي تُجمع أثناء التحقيق.' } },
    { id: 'ev-nij-aerial', kind: 'research', date: '2021-10-04', org: 'National Institute of Justice',
      title: 'Evaluating Aerial Systems for Crime-Scene Reconstruction',
      url: 'https://nij.ojp.gov/topics/articles/evaluating-aerial-systems-crime-scene-reconstruction',
      impl: 'research', country: 'United States', uses: ['origin-cause/documentation'],
      summary: { en: 'NIJ-supported researchers at Kansas State University compared drone photogrammetry and drone-mounted lidar with terrestrial laser scanning on staged outdoor crime scenes. Ground scanning was the most accurate, and combining ground and aerial capture was faster while keeping accuracy high.',
        ar: 'قارن باحثون في جامعة ولاية كانساس، بدعم من المعهد الوطني للعدالة، بين التصوير المساحي بالطائرات المسيّرة والمسح بالليدار المحمول عليها والمسح الليزري الأرضي في مسارح جرائم خارجية أُعدّت لهذا الغرض. فكان المسح الأرضي الأدق، فيما أتاح الجمع بين الالتقاط الأرضي والجوي عملاً أسرع مع الحفاظ على دقة عالية.' } },

    /* arson and criminal intelligence */
    { id: 'ev-usfs-arson-forecast', kind: 'research', date: '2013', org: 'USDA Forest Service, Southern Research Station, and NIST',
      title: 'Exploiting autoregressive properties to develop prospective urban arson forecasts by target',
      url: 'https://research.fs.usda.gov/treesearch/45099',
      impl: 'research', country: 'United States', uses: ['arson-intelligence/patterns'],
      summary: { en: 'A peer-reviewed study by USDA Forest Service and NIST economists tested statistical models that forecast daily arson in Detroit by target type and spatial unit. Citywide forecasts benefited from modelling how intentional fires cluster in time; fine-scale hotspot forecasts did not.',
        ar: 'اختبرت دراسة محكّمة أعدّها اقتصاديون في دائرة الغابات الأمريكية والمعهد الوطني للمعايير والتقنية نماذج إحصائية للتنبؤ اليومي بحوادث الحرق العمد في مدينة ديترويت حسب نوع الهدف والوحدة المكانية. واستفادت التنبؤات على مستوى المدينة من نمذجة تجمّع الحرائق المتعمدة زمنياً، بخلاف التنبؤات الدقيقة على مستوى البؤر.' } },
    { id: 'ev-nfpa-intentional', kind: 'report', date: '2021-09', org: 'National Fire Protection Association (NFPA)',
      title: 'Intentional Structure Fires',
      url: 'https://www.nfpa.org/education-and-research/research/nfpa-research/fire-statistical-reports/intentional-fires',
      impl: 'operational', country: 'United States', uses: ['arson-intelligence/patterns', 'prevention-risk/history'],
      summary: { en: 'NFPA’s statistical analysis of intentional structure fires attended by US fire departments, based on national incident reporting data, sets out their patterns by time of day, day of the week, month, property use, area of origin and heat source to inform prevention.',
        ar: 'يعرض التحليل الإحصائي الذي أعدّته الجمعية الوطنية للحماية من الحرائق لحرائق المباني المتعمدة التي تعاملت معها أجهزة الإطفاء الأمريكية، استناداً إلى بيانات الإبلاغ الوطنية عن الحوادث، أنماطها حسب ساعة اليوم ويوم الأسبوع والشهر واستخدام العقار ومكان البدء ومصدر الحرارة، بما يدعم أعمال الوقاية.' } },
    { id: 'ev-india-ocnd', kind: 'implementation', date: '2026-02', org: 'National Investigation Agency (India)', ...IS61,
      title: 'India’s AI-enabled organized crime analytical platform',
      impl: 'pilot', country: 'India', uses: ['arson-intelligence/integration', 'arson-intelligence/network'],
      summary: { en: 'India’s National Investigation Agency launched an AI-supported national platform in December 2025 that brings together reports, dossiers and related inputs on organised crime groups, using voice and fingerprint records to help investigators check whether separate cases or aliases relate to the same person or group. Not specific to arson.',
        ar: 'أطلقت وكالة التحقيقات الوطنية في الهند في ديسمبر 2025 منصة وطنية مدعومة بالذكاء الاصطناعي تجمع التقارير والملفات والمدخلات ذات الصلة بجماعات الجريمة المنظمة، وتستعين بسجلات الصوت والبصمات لمساعدة المحققين على التحقق مما إذا كانت قضايا أو أسماء مستعارة منفصلة تعود إلى الشخص أو الجماعة ذاتها. وهي غير مخصصة للحرق العمد.' } },

    /* digital and forensic intelligence */
    { id: 'ev-nist-nsrl', kind: 'implementation', date: '2022-06-27', org: 'National Institute of Standards and Technology (NIST)',
      title: 'NIST Update to Software Reference Library Will Aid in Criminal Investigations',
      url: 'https://www.nist.gov/news-events/news/2022/06/nist-update-software-reference-library-will-aid-criminal-investigations',
      impl: 'operational', country: 'United States', uses: ['digital-forensics/device'],
      summary: { en: 'NIST’s National Software Reference Library, which plays a frequent role in criminal investigations, publishes hash records of known software files so that digital forensic examiners can filter routine files out of seized computers and phones and focus on what may be relevant. NIST released a major update in 2022.',
        ar: 'تنشر المكتبة الوطنية المرجعية للبرمجيات لدى المعهد الوطني للمعايير والتقنية، التي تؤدي دوراً متكرراً في التحقيقات الجنائية، بصمات رقمية لملفات البرمجيات المعروفة، ليتمكن فاحصو الأدلة الرقمية من استبعاد الملفات الاعتيادية من الحواسيب والهواتف المضبوطة والتركيز على ما قد يكون ذا صلة. وأصدر المعهد تحديثاً رئيسياً لها في عام 2022.' } },
    { id: 'ev-nij-fire-debris-ml', kind: 'research', date: '2021-12', org: 'National Institute of Justice',
      title: 'Validation of ground truth fire debris classification by supervised machine learning',
      url: 'https://nij.ojp.gov/library/publications/validation-ground-truth-fire-debris-classification-supervised-machine-learning',
      impl: 'research', country: 'United States', uses: ['digital-forensics/lab'],
      summary: { en: 'NIJ-sponsored research tested supervised machine learning classifiers on laboratory-generated fire debris samples of known composition, then compared their classification of samples from large-scale test burns with that of an informed analyst. A validation study, not routine casework.',
        ar: 'اختبر بحث برعاية المعهد الوطني للعدالة مصنِّفات تعلّم آلي خاضعة للإشراف على عينات من مخلفات الحرائق أُعدّت مختبرياً بتركيب معروف، ثم قارن تصنيفها لعينات من حرائق اختبارية واسعة النطاق بتصنيف محلل مطّلع. وهي دراسة للتحقق من الصلاحية، وليست ممارسة اعتيادية في القضايا.' } },
    { id: 'ev-ace-redaction', kind: 'research', date: '2024-03-13', org: 'Accelerated Capability Environment (Home Office)',
      title: 'Helping police redact sensitive information in media files',
      url: 'https://www.gov.uk/government/case-studies/helping-police-redact-sensitive-information-in-media-files',
      impl: 'research', country: 'United Kingdom', uses: ['digital-forensics/cctv'],
      summary: { en: 'Funded by the Home Office, the Accelerated Capability Environment reviewed automated redaction tools for video, audio and body-worn footage and tested them on synthetic data, noting very limited use of auto-redaction across policing, to inform national adoption.',
        ar: 'راجعت بيئة القدرات المعجّلة، بتمويل من وزارة الداخلية البريطانية، أدوات الحجب الآلي لمقاطع الفيديو والتسجيلات الصوتية وتسجيلات الكاميرات المحمولة على الجسم، واختبرتها على بيانات اصطناعية، ولاحظت محدودية استخدام الحجب الآلي في العمل الشرطي، تمهيداً لاعتماده على المستوى الوطني.' } },
    { id: 'ev-sok-timeline', kind: 'research', date: '2025-04-25', org: 'University of Augsburg, Institut Teknologi Sepuluh Nopember and University of Oxford',
      title: 'SoK: Timeline based event reconstruction for digital forensics: Terminology, methodology, and current challenges',
      url: 'https://arxiv.org/abs/2504.18131',
      impl: 'research', country: 'Germany, Indonesia and United Kingdom', uses: ['digital-forensics/timeline'],
      summary: { en: 'A survey accepted for DFRWS USA proposes a common framework for reconstructing events from timelines of digital artefacts and finds the research fragmented, with open challenges beyond data volume.',
        ar: 'تقترح دراسة مسحية قُبلت للنشر في مؤتمر DFRWS USA إطاراً موحداً لإعادة بناء الأحداث من الخطوط الزمنية للآثار الرقمية، وتخلص إلى أن البحث في هذا المجال مجزأ وأن تحدياته المفتوحة تتجاوز حجم البيانات.' } },

    /* insurance and financial fraud investigation */
    { id: 'ev-sna-insurance', kind: 'research', date: '2021-02-06', org: 'Reykjavik University, KU Leuven and AG Insurance',
      title: 'Social Network Analytics for Supervised Fraud Detection in Insurance',
      url: 'https://pubmed.ncbi.nlm.nih.gov/33547691/',
      impl: 'research', country: 'Belgium', uses: ['insurance-fraud/claims', 'insurance-fraud/entities', 'insurance-fraud/indicators'],
      summary: { en: 'Peer-reviewed research linked an insurer’s claims to the policyholders, brokers, experts and garages involved, across lines of business including fire, and showed that network-derived features improved supervised detection of motor insurance fraud, highlighting claims for investigators to examine.',
        ar: 'ربط بحث محكَّم مطالبات شركة تأمين بحاملي الوثائق والوسطاء والخبراء والورش المعنية بها، عبر فروع تأمين منها الحريق، وأظهر أن الخصائص المستمدة من الشبكة حسّنت الكشف الموجَّه عن احتيال تأمين المركبات، إذ تُبرز المطالبات التي تستدعي فحص المحققين.' } },
    { id: 'ev-ggbm-insurance', kind: 'research', date: '2025-10-07', org: 'KU Leuven, University of Antwerp-imec and Allianz Benelux',
      title: 'Inductive inference of gradient-boosted decision trees on graphs for insurance fraud detection',
      url: 'https://arxiv.org/abs/2510.05676',
      impl: 'research', country: 'Belgium', uses: ['insurance-fraud/entities', 'insurance-fraud/claims'],
      summary: { en: 'Researchers presented a graph-based machine learning method for insurance fraud detection that draws on the relationships among people, companies and policies and explains its outputs at feature level, tested on an open dataset and on real-world Belgian company relationship data that they released publicly. A preprint.',
        ar: 'قدّم باحثون أسلوباً للتعلم الآلي قائماً على الشبكات لكشف احتيال التأمين، يستفيد من العلاقات بين الأشخاص والشركات والوثائق ويفسّر مخرجاته على مستوى الخصائص، واختبروه على مجموعة بيانات مفتوحة وعلى بيانات حقيقية عن العلاقات بين الشركات في بلجيكا نشروها للعموم. وهو بحث أولي لم يُنشر بعد في مجلة محكّمة.' } },

    /* fire prevention and risk assessment */
    { id: 'ev-firebird-atlanta', kind: 'research', date: '2016-02-29', org: 'Georgia Institute of Technology and Atlanta Fire Rescue Department',
      title: 'Firebird: Predicting Fire Risk and Prioritizing Fire Inspections in Atlanta',
      url: 'https://arxiv.org/abs/1602.09067',
      impl: 'pilot', country: 'United States', uses: ['prevention-risk/predictive', 'prevention-risk/profile', 'prevention-risk/prioritise'],
      summary: { en: 'Developed with Atlanta Fire Rescue Department, the framework used machine learning, geocoding and an interactive map to estimate fire risk for commercial properties, identify properties not yet on the inspection list and help the department prioritise inspections. The paper reports that it was already improving the department’s inspection process.',
        ar: 'طُوّر هذا الإطار بالتعاون مع إدارة الإطفاء والإنقاذ في أتلانتا، واستخدم التعلم الآلي والترميز الجغرافي وخريطة تفاعلية لتقدير مخاطر الحريق في العقارات التجارية، وتحديد عقارات لم تكن مدرجة في قوائم التفتيش، ومساعدة الإدارة على ترتيب أولويات التفتيش. وتشير الورقة إلى أنه بدأ بالفعل في تحسين عمليات التفتيش لدى الإدارة.' } },

    /* AI and agentic investigation */
    { id: 'ev-star-case-files', kind: 'research', date: '2025-08', org: 'South Yorkshire Police and Sheffield Hallam University (Police STAR Fund)',
      title: 'AI Assistants in Policing: Freeing up Time for the Frontline',
      url: 'https://science.police.uk/site/assets/files/3795/ai_assistants_in_policing_star_fund_take_2_-_complete.pdf',
      impl: 'research', country: 'United Kingdom', uses: ['ai-agentic/review', 'ai-agentic/assistant', 'ai-agentic/statements'],
      summary: { en: 'A Police STAR Fund project built a working prototype that runs open-source large language models within police systems to summarise case information, identify people and key events, assess evidence against the elements of the offence, highlight inconsistencies and summarise officers’ witness statements. A trial with another force was being prepared.',
        ar: 'طوّر مشروع ممول من صندوق STAR للشرطة نموذجاً أولياً عاملاً يشغّل نماذج لغوية كبيرة مفتوحة المصدر داخل أنظمة الشرطة لتلخيص معلومات القضية، وتحديد الأشخاص والأحداث الرئيسية، وتقييم الأدلة في ضوء أركان الجريمة، وإبراز التناقضات، وتلخيص إفادات الشهود التي يحررها الضباط. وكان يجري الإعداد لتجربته لدى قوة شرطة أخرى.' } },
    { id: 'ev-sg-report-lodging', kind: 'implementation', date: '2025-12', org: 'Singapore Police Force', ...IS56,
      title: 'Singapore’s AI chatbot for police report lodging',
      impl: 'pilot', country: 'Singapore', uses: ['ai-agentic/reporting'],
      summary: { en: 'The Singapore Police Force offers an AI-assisted service that guides members of the public through lodging a police report in a step-by-step conversation and prepares an initial version of the report for them to review before submission. Officers remain available to assist.',
        ar: 'توفّر قوة شرطة سنغافورة خدمة مدعومة بالذكاء الاصطناعي ترشد أفراد الجمهور خلال تقديم البلاغ الشرطي عبر محادثة متدرجة، وتُعدّ نصاً أولياً للبلاغ يراجعه صاحبه قبل تقديمه. ويبقى الضباط متاحين للمساعدة.' } },
    { id: 'ev-uk-disclosure-ai', kind: 'policy', date: '2026-07-14', org: 'Home Office',
      title: 'AI to speed up justice under major disclosure reforms',
      url: 'https://www.gov.uk/government/news/ai-to-speed-up-justice-under-major-disclosure-reforms',
      country: 'United Kingdom',
      summary: { en: 'The Home Office accepted recommendations to allow AI to be used in reviewing evidence for disclosure. PoliceAI, the National Centre for Police AI, will pilot tools that generate summaries of digital material, with a view to scaling across police forces in 2027.',
        ar: 'قبلت وزارة الداخلية البريطانية توصيات تسمح باستخدام الذكاء الاصطناعي في مراجعة الأدلة لأغراض الإفصاح. وسيجرّب المركز الوطني للذكاء الاصطناعي الشرطي أدوات تُعدّ ملخصات للمواد الرقمية، تمهيداً لتعميمها على قوات الشرطة في عام 2027.' } },
    { id: 'ev-uk-police-ai-factsheet', kind: 'policy', date: '2026-06-09', org: 'Home Office',
      title: 'Police use of artificial intelligence (AI): factsheet',
      url: 'https://www.gov.uk/government/publications/police-use-of-artificial-intelligence-ai-factsheet/police-use-of-artificial-intelligence-ai-factsheet-accessible',
      country: 'United Kingdom',
      summary: { en: 'The Home Office factsheet lists high-potential police uses of AI, among them triaging digital evidence, redaction, summarising case files and transcribing witness statements, and sets PoliceAI’s first-year focus on case file and disclosure assistants, rapid analysis of CCTV and digital media, and transcription pilots. Chief officers remain responsible for decisions on use.',
        ar: 'تعدّد ورقة الحقائق الصادرة عن وزارة الداخلية البريطانية استخدامات الذكاء الاصطناعي الواعدة في العمل الشرطي، ومنها فرز الأدلة الرقمية والحجب وتلخيص ملفات القضايا وتفريغ إفادات الشهود، وتحدد أولويات المركز الوطني للذكاء الاصطناعي الشرطي في عامه الأول، ومنها مساعدات إعداد ملفات القضايا والإفصاح والتحليل السريع لتسجيلات المراقبة والوسائط الرقمية وتجارب التفريغ النصي. ويبقى كبار الضباط مسؤولين عن قرارات الاستخدام.' } }
  ].map(x => ({ verified: V, via: null, ...x, via: x.via || null }));

  return { schema: 'fain.evidence/1', verified: V, items, byId: id => items.find(x => x.id === id) || null };
});
