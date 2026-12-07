'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: INDUSTRY PULSE (fain.pulse/1)

   Industry Pulse is industry intelligence, not an incident news feed: innovation, research,
   technology adoption, standards and events in fire investigation, firefighting, forensic science
   and emergency response. This module holds:
     - the five categories every item belongs to
     - the source list, in priority order (fire investigation, firefighting, forensic science and
       emergency response first; general law enforcement and climate sources only where an item
       is directly relevant), with how each source reaches the portal: `feed` (read automatically
       from the publisher's own RSS or Atom feed by server/pulse.js) or `curated` (no permitted
       automated access: items are found and verified by hand)
     - the relevance rules the engine applies to automatic items
     - the curated items, each citing the evidence register (data/evidence.js) for its title,
       publisher, date and link, with a bilingual summary written for the portal.

   Automatic items are written to data/pulse-feed.json by the engine (every 6 hours on the public
   site, every 30 minutes on a self-hosted server). A feed URL here is a candidate until a refresh
   reads dated items from it; the Sources panel shows each one's last result. Nothing is invented:
   when a source fails, its last verified items stay, marked as cached.
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FAIN_PULSE = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  const categories = [
    { id: 'industry-news', icon: 'news', title: { en: 'Industry News', ar: 'أخبار القطاع' },
      text: { en: 'Developments across fire investigation, firefighting, forensic science and emergency response.', ar: 'مستجدات تحقيقات الحرائق ومكافحتها والعلوم الجنائية والاستجابة للطوارئ.' } },
    { id: 'emerging-use-cases', icon: 'spark', title: { en: 'Emerging Use Cases', ar: 'حالات استخدام ناشئة' },
      text: { en: 'Pilots, trials and first uses of new technology in the field.', ar: 'تجارب ومشاريع أولى لتوظيف التقنيات الحديثة في الميدان.' } },
    { id: 'research-innovation', icon: 'lab', title: { en: 'Research & Innovation', ar: 'البحث والابتكار' },
      text: { en: 'Studies, reports and research programmes from institutes, agencies and journals.', ar: 'دراسات وتقارير وبرامج بحثية من المعاهد والجهات المختصة والدوريات العلمية.' } },
    { id: 'implementations', icon: 'globe', title: { en: 'Global Technology Implementations', ar: 'تطبيقات تقنية حول العالم' },
      text: { en: 'Technology in operational use, named by the organisation that runs it.', ar: 'تقنيات في الاستخدام التشغيلي، مع تسمية الجهة التي تشغّلها.' } },
    { id: 'events-standards', icon: 'scales', title: { en: 'Events & Standards', ar: 'الفعاليات والمعايير' },
      text: { en: 'Conferences, standards, regulation and guidance, with the organiser’s or publisher’s own dates.', ar: 'المؤتمرات والمعايير والتشريعات والإرشادات، بتواريخ الجهة المنظِّمة أو الناشرة.' } }
  ];

  /* priority: 1 fire investigation and fire research · 2 firefighting, forensic science, fire engineering
     journals and emergency management · 3 general sources, kept only for directly relevant items.
     scope 'industry': the whole source is about the sector; 'general': an item must also match the
     sector topics. requireTech: true asks for a technology, research or standards signal; 'strict'
     (journals) asks for a technology or innovation signal in the title itself. match: a source's own
     topic (forensic journals keep only fire and explosion papers). perSource: a lower cap per source.

     access and adapter (server/pulse.js), always by a permitted route:
       feed     the publisher's own RSS or Atom feed (feeds, verified on the publisher's site)
       api      an official public API: 'crossref' (the Crossref REST API, the registry publishers
                deposit their articles with; by ISSN or DOI prefix, linked through doi.org)
       curated  no permitted automated access (no feed, the site refuses automated requests, or its
                terms forbid them): items are found and verified by hand, and the site is never polled */
  const NOTE = {
    terms: { en: 'Its terms of use do not permit automated access: its site is never polled, and items are curated by hand.', ar: 'لا تسمح شروط استخدامه بالوصول الآلي: لا يُستطلع موقعه آلياً، وتُنتقى العناصر يدوياً.' },
    nofeed: { en: 'Publishes no current feed: items are curated by hand.', ar: 'لا ينشر خدمة تلقيم حالية: تُنتقى العناصر يدوياً.' },
    blocks: { en: 'Refuses automated requests: items are curated by hand.', ar: 'يرفض الطلبات الآلية: تُنتقى العناصر يدوياً.' }
  };
  const J = (id, name, issn, extra) => ({ id, name, org: name + ' (peer-reviewed)', priority: 2, access: 'api', adapter: 'crossref', scope: 'industry', requireTech: 'strict', fixedCategory: true,
    category: 'research-innovation', perSource: 3, feeds: [], issn, ...extra });
  const FIRE_ONLY = '\\b(fire|fires|arson\\w*|ignit\\w*|accelerants?|burn(?:s|t|ed|ing|ers?)?|combustion|explosi\\w*|flammab\\w*|wildfires?|fire debris|soot)\\b';
  /* NIST's public safety feed also carries measurement science well outside the sector (quantum location,
     drug chemistry, allergens): only headlines on fire, forensic science, rescue or public safety are kept */
  const NIST_SECTOR = '\\b(fire|fires|firefight\\w*|arson\\w*|wildfire\\w*|wildland|burn(?:s|t|ed|ing|ers?)?|flame\\w*|smoke|combustion|ignit\\w*|explosi\\w*|forensic\\w*|crime lab\\w*|first responders?|public safety|emergency|rescue|evacuat\\w*)\\b';
  const sources = [
    { id: 'nist', name: 'NIST', org: 'National Institute of Standards and Technology', priority: 1, access: 'feed', scope: 'general', requireTech: false, category: 'research-innovation',
      url: 'https://www.nist.gov/', feeds: ['https://www.nist.gov/news-events/news/rss.xml'], domains: ['nist.gov'] },
    { id: 'nist-fire', name: 'NIST fire research', org: 'National Institute of Standards and Technology: fire, forensic science and public safety', priority: 1, access: 'feed', scope: 'industry', requireTech: false, category: 'research-innovation',
      url: 'https://www.nist.gov/coo/nist-rss-feeds', discover: false, domains: ['nist.gov'],
      feeds: ['https://www.nist.gov/news-events/fire/rss.xml', 'https://www.nist.gov/news-events/forensic%20science/rss.xml', 'https://www.nist.gov/news-events/Public%20safety/rss.xml'], allFeeds: true, match: NIST_SECTOR },
    { id: 'fsri', name: 'UL FSRI', org: 'UL Fire Safety Research Institute', priority: 1, access: 'curated', scope: 'industry', requireTech: false, category: 'research-innovation',
      url: 'https://fsri.org/', feeds: [], domains: ['fsri.org', 'ul.org'], note: NOTE.terms },
    { id: 'nfpa', name: 'NFPA', org: 'National Fire Protection Association', priority: 1, access: 'curated', scope: 'industry', requireTech: true, category: 'industry-news',
      url: 'https://www.nfpa.org/news-blogs-and-articles', feeds: [], domains: ['nfpa.org'], note: NOTE.nofeed },
    { id: 'usfa', name: 'USFA', org: 'U.S. Fire Administration', priority: 1, access: 'feed', scope: 'industry', requireTech: true, category: 'industry-news',
      url: 'https://www.usfa.fema.gov/blog/', discover: false, domains: ['usfa.fema.gov', 'fema.gov'],
      feeds: ['https://www.usfa.fema.gov/rss/blog.xml'] }, /* its bulletin service answers automated requests with HTTP 406, so it is not polled */
    { id: 'iaai', name: 'IAAI', org: 'International Association of Arson Investigators', priority: 1, access: 'curated', scope: 'industry', requireTech: false, category: 'industry-news',
      url: 'https://www.firearson.com/', feeds: [], domains: ['firearson.com'], note: NOTE.nofeed },
    { id: 'atf', name: 'ATF', org: 'Bureau of Alcohol, Tobacco, Firearms and Explosives', priority: 1, access: 'curated', scope: 'general', requireTech: true, category: 'industry-news',
      url: 'https://www.atf.gov/', feeds: [], domains: ['atf.gov'], note: NOTE.blocks },
    { id: 'ctif', name: 'CTIF', org: 'International Association of Fire and Rescue Services', priority: 2, access: 'curated', scope: 'industry', requireTech: true, category: 'industry-news',
      url: 'https://www.ctif.org/', feeds: [], domains: ['ctif.org'], note: NOTE.nofeed },
    { id: 'iafc', name: 'IAFC', org: 'International Association of Fire Chiefs', priority: 2, access: 'curated', scope: 'industry', requireTech: true, category: 'industry-news',
      url: 'https://www.iafc.org/', feeds: [], domains: ['iafc.org'], note: NOTE.nofeed },
    { id: 'ife', name: 'IFE', org: 'Institution of Fire Engineers', priority: 2, access: 'curated', scope: 'industry', requireTech: true, category: 'industry-news',
      url: 'https://www.ife.org.uk/', feeds: [], domains: ['ife.org.uk'], note: NOTE.nofeed },
    { id: 'govuk-fire', name: 'GOV.UK fire and rescue', org: 'UK Government: fire prevention and rescue', priority: 2, access: 'feed', scope: 'industry', requireTech: true, category: 'events-standards',
      url: 'https://www.gov.uk/government/fire-prevention-and-rescue', discover: false, domains: ['gov.uk'], allFeeds: true,
      feeds: ['https://www.gov.uk/search/guidance-and-regulation.atom?topic%5B%5D=1c17540f-f4a3-435b-a5b2-5c36e4200be8', 'https://www.gov.uk/search/news-and-communications.atom?topic%5B%5D=1c17540f-f4a3-435b-a5b2-5c36e4200be8'] },
    J('fire-safety-journal', 'Fire Safety Journal', ['0379-7112', '1873-7226'], { url: 'https://www.sciencedirect.com/journal/fire-safety-journal', domains: ['sciencedirect.com'] }),
    J('fire-technology', 'Fire Technology', ['0015-2684', '1572-8099'], { url: 'https://link.springer.com/journal/10694', domains: ['springer.com'] }),
    J('fire-and-materials', 'Fire and Materials', ['0308-0501', '1099-1018'], { url: 'https://onlinelibrary.wiley.com/journal/10991018', domains: ['wiley.com'] }),
    J('journal-of-fire-sciences', 'Journal of Fire Sciences', ['0734-9041', '1530-8049'], { url: 'https://journals.sagepub.com/home/jfs', domains: ['sagepub.com'] }),
    J('fire-mdpi', 'Fire', ['2571-6255'], { org: 'Fire, MDPI (peer-reviewed, open access)', url: 'https://www.mdpi.com/journal/fire', domains: ['mdpi.com'] }),
    J('ijwf', 'International Journal of Wildland Fire', ['1049-8001', '1448-5516'], { url: 'https://www.publish.csiro.au/wf', domains: ['csiro.au'] }),
    J('fsi', 'Forensic Science International', ['0379-0738', '1872-6283'], { requireTech: false, match: FIRE_ONLY, url: 'https://www.sciencedirect.com/journal/forensic-science-international', domains: ['sciencedirect.com'] }),
    J('journal-of-forensic-sciences', 'Journal of Forensic Sciences', ['0022-1198', '1556-4029'], { requireTech: false, match: FIRE_ONLY, url: 'https://onlinelibrary.wiley.com/journal/15564029', domains: ['wiley.com'] }),
    { id: 'eu-civil-protection', name: 'EU Civil Protection', org: 'European Commission, DG ECHO', priority: 2, access: 'feed', scope: 'general', requireTech: true, category: 'industry-news',
      url: 'https://civil-protection-humanitarian-aid.ec.europa.eu/news-stories/news_en', discover: false, domains: ['ec.europa.eu', 'europa.eu'], allFeeds: true,
      feeds: ['https://civil-protection-humanitarian-aid.ec.europa.eu/node/2/rss_en', 'https://civil-protection-humanitarian-aid.ec.europa.eu/node/1009/rss_en'] },
    { id: 'jrc', name: 'Joint Research Centre', org: 'European Commission, Joint Research Centre', priority: 2, access: 'feed', scope: 'general', requireTech: false, category: 'research-innovation',
      url: 'https://joint-research-centre.ec.europa.eu/jrc-news-and-updates_en', discover: false, domains: ['ec.europa.eu', 'europa.eu'],
      feeds: ['https://joint-research-centre.ec.europa.eu/node/2/rss_en'] },
    { id: 'copernicus', name: 'Copernicus EMS', org: 'Copernicus Emergency Management Service', priority: 2, access: 'curated', scope: 'general', requireTech: false, category: 'implementations',
      url: 'https://emergency.copernicus.eu/', feeds: [], domains: ['copernicus.eu'], note: { en: 'Publishes activations without a feed: items are curated by hand.', ar: 'ينشر عمليات التفعيل دون خدمة تلقيم: تُنتقى العناصر يدوياً.' } },
    { id: 'ec', name: 'European Commission', org: 'European Commission', priority: 3, access: 'feed', scope: 'general', requireTech: false, category: 'industry-news',
      url: 'https://ec.europa.eu/commission/presscorner/', feeds: ['https://ec.europa.eu/commission/presscorner/api/rss'], domains: ['ec.europa.eu', 'europa.eu'] },
    { id: 'interpol', name: 'INTERPOL', org: 'INTERPOL Innovation Centre', priority: 3, access: 'curated', scope: 'general', requireTech: true, category: 'research-innovation',
      url: 'https://www.interpol.int/', feeds: [], domains: ['interpol.int'], note: { en: 'Law enforcement source that refuses automated requests: only items directly relevant to the sector, curated by hand.', ar: 'مصدر لإنفاذ القانون يرفض الطلبات الآلية: تُنتقى يدوياً العناصر ذات الصلة المباشرة بالقطاع فقط.' } },
    { id: 'europol', name: 'Europol', org: 'Europol Innovation Lab', priority: 3, access: 'curated', scope: 'general', requireTech: true, category: 'research-innovation',
      url: 'https://www.europol.europa.eu/', feeds: [], domains: ['europol.europa.eu'], note: { en: 'Its feed carries no item dates: directly relevant items are curated by hand.', ar: 'خدمة التلقيم لديه بلا تواريخ: تُنتقى يدوياً العناصر ذات الصلة المباشرة.' } },
    { id: 'wmo', name: 'WMO', org: 'World Meteorological Organization', priority: 3, access: 'curated', scope: 'general', requireTech: true, category: 'research-innovation',
      url: 'https://wmo.int/', feeds: [], domains: ['wmo.int'], note: { en: 'Climate source with no current feed: only fire early warning items, curated by hand.', ar: 'مصدر مناخي بلا خدمة تلقيم حالية: تُنتقى يدوياً عناصر الإنذار المبكر بالحرائق فقط.' } }
  ];

  /* relevance rules for automatic items (server/pulse.js). An item is kept only when it is about
     the sector, carries a technology or innovation signal where the source requires one, and is
     not an incident report, a casualty or court story, a journal commentary or correction, or a product
     announcement. Filtering is by context, never by a generic technical word: a headline on battery
     energy storage, evidence storage or digital storage is judged on its subject like any other.
     Unrelated commercial branding and product marketing are kept out by server/wording.js. */
  const rules = {
    topic: '\\b(fire|fires|firefight\\w*|arson\\w*|wildfire\\w*|wildland|burn(?:s|t|ed|ing|ers?)?|flame\\w*|smoke|combustion|ignit\\w*|explosi\\w*|forensic\\w*|incident command|emergency (?:response|management|services|medical)|rescue|civil protection|first responders?|hazmat|fire investigat\\w*|scene examination)\\b',
    tech: '\\b(ai|artificial intelligence|machine learning|deep learning|neural|algorithm\\w*|generative|large language|llm|drones?|uas|uav|unmanned|robot\\w*|sensors?|iot|internet of things|connected|data|dataset\\w*|analytics|digital|software|technolog\\w*|innovat\\w*|research\\w*|study|studies|experiment\\w*|model\\w*|simulat\\w*|standards?|codes?|guidance|guideline\\w*|regulat\\w*|detect\\w*|thermal|infrared|imaging|lidar|3d|mapping|satellite\\w*|geospatial|gis|camera\\w*|video|virtual|twin\\w*|automat\\w*|predict\\w*|forecast\\w*|early warning|pilot\\w*|trial\\w*|deploy\\w*|conference|symposium|summit|webinar|workshop|laborator\\w*|forensic\\w*|dna|spectrometr\\w*|chromatograph\\w*|lithium|batter\\w*|electric vehicle\\w*)\\b',
    exclude: '\\b(killed|kills|dies|died|dead|deaths?|fatal\\w*|injur\\w*|hospitali[sz]ed|arrest\\w*|charged with|sentenced|convicted|pleads?|indicted|obituar\\w*|funeral|line[- ]of[- ]duty|house fire|apartment fire|brush fire|crews battle|blaze|evacuation order|sale|discount|sponsored|giveaway|commentary on|correction to|erratum|corrigendum|retraction)\\b',
    product: '\\b(launch(?:es|ed)?|unveil\\w*|introduc\\w*|announc\\w*)\\b.{0,40}\\b(new|latest|next[- ]generation)\\b.{0,30}\\b(product|platform|solution|device|model|range|line)\\b',
    /* the stricter signal for journals ('strict'), whose every title is research: a technology or innovation in the title itself */
    innovation: '\\b(ai|artificial intelligence|machine learning|deep learning|neural network\\w*|computer vision|generative|large language|llm|drones?|uas|uavs?|unmanned|robot\\w*|sensors?|iot|internet of things|digital twins?|lidar|3d (?:scan\\w*|model\\w*|reconstruct\\w*)|photogrammetr\\w*|thermal imag\\w*|infrared|hyperspectral|satellite\\w*|remote sensing|geospatial|gis|early warning|predict\\w*|forecast\\w*|data-driven|automat\\w*|smart|real-time|video analytics|image analysis|spectrometr\\w*|chromatograph\\w*|e-?nose|electronic nose|digital evidence|deepfakes?|virtual reality|augmented reality|cfd|computational|simulat\\w*|wearables?|lithium|batter\\w*|electric vehicles?)\\b',
    windowDays: 120, widenDays: 365, minItems: 12, perSource: 6, maxItems: 48
  };

  /* curated items: title, publisher, date and link come from the evidence register. `uses` links a
     verified implementation or pilot to the use cases it illustrates (domain/use case), so the use
     case page can show it under "Real-world applications" next to the illustrative showcase. */
  const USES = {
    'ev-copernicus-ems': ['emergency-response/monitoring'],
    'ev-nypd-dfr': ['emergency-response/recon', 'origin-cause/documentation'],
    'ev-hk-rescue': ['emergency-response/command'],
    'ev-nsw-drones': ['emergency-response/recon'],
    'ev-mongolia-ai': ['ai-agentic/statements']
  };
  const C = (evidence, source, category, technologies, domains, en, ar) => ({ evidence, source, category, tags: { technologies, domains }, summary: { en, ar } });
  const curated = [
    C('ev-eu-com330', 'ec', 'events-standards', ['predictive', 'twins', 'geo'], ['prevention-risk', 'emergency-response'],
      'EU framework for integrated wildfire risk management across prevention, preparedness and response, including standardised risk modelling by 2027 and digital twins to simulate wildfire risk.',
      'إطار أوروبي لإدارة مخاطر حرائق الغابات بصورة متكاملة يشمل الوقاية والاستعداد والاستجابة، ويتضمن نمذجة موحدة للمخاطر بحلول عام 2027 واستخدام التوائم الرقمية لمحاكاة مخاطر الحرائق.'),
    C('ev-eu-electrification', 'ec', 'events-standards', ['iot'], ['prevention-risk', 'origin-cause'],
      'Commission tender for guidance on the fire safety risks that building electrification introduces, including solar installations, batteries and recharging infrastructure for electric vehicles.',
      'مناقصة أطلقتها المفوضية لإعداد إرشادات حول مخاطر السلامة من الحرائق الناتجة عن كهربة المباني، بما في ذلك منظومات الطاقة الشمسية والبطاريات وبنية شحن المركبات الكهربائية.'),
    C('ev-eu-fiep', 'ec', 'industry-news', [], ['prevention-risk'],
      'Tender to run the technical secretariat of the Fire Information Exchange Platform, the EU forum for exchanging knowledge and good practice on fire safety in buildings, including lessons from fire accidents.',
      'مناقصة لتشغيل الأمانة الفنية لمنصة تبادل معلومات الحرائق، وهي المنتدى الأوروبي لتبادل المعارف والممارسات الجيدة في السلامة من الحرائق في المباني، بما فيها الدروس المستفادة من حوادث الحريق.'),
    C('ev-eu-factsheet', 'ec', 'industry-news', ['geo', 'ai-ml', 'predictive'], ['emergency-response', 'prevention-risk'],
      'Summary of EU wildfire action, including near real-time satellite data in the European Forest Fire Information System and AI fire modelling for predictive analytics of fire behaviour during emergencies.',
      'ملخص للإجراءات الأوروبية بشأن حرائق الغابات، ومنها بيانات الأقمار الصناعية شبه الفورية في نظام معلومات حرائق الغابات الأوروبي، ونمذجة الحرائق بالذكاء الاصطناعي للتحليل التنبؤي لسلوك النار أثناء الطوارئ.'),
    C('ev-copernicus-ems', 'copernicus', 'implementations', ['geo'], ['emergency-response'],
      'Satellite rapid mapping activated for wildfires in Greece, Croatia and Spain in September 2026, giving emergency managers damage assessments during response and recovery.',
      'تفعيل خدمة الخرائط السريعة بالأقمار الصناعية لحرائق غابات في اليونان وكرواتيا وإسبانيا في سبتمبر 2026، لتزويد مديري الطوارئ بتقييمات الأضرار خلال الاستجابة والتعافي.'),
    C('ev-nypd-dfr', 'interpol', 'implementations', ['drones', 'cv'], ['emergency-response', 'origin-cause'],
      'Drones fly autonomously to locations flagged by public safety alerts in a city-wide programme; the department has used drones since 2018 for 3D scanning, mapping and scene documentation.',
      'طائرات مسيّرة تتوجه ذاتياً إلى المواقع التي تحددها بلاغات السلامة العامة ضمن برنامج على مستوى المدينة، وتستخدم الإدارة الطائرات المسيّرة منذ عام 2018 للمسح ثلاثي الأبعاد ورسم الخرائط وتوثيق المسارح.'),
    C('ev-hk-rescue', 'interpol', 'implementations', ['iot', 'drones', 'geo'], ['emergency-response'],
      'A smart rescue app connects callers directly to the emergency response centre and is integrated with drone systems.',
      'تطبيق إنقاذ ذكي يربط المتصلين مباشرة بمركز الاستجابة للطوارئ ومتكامل مع منظومات الطائرات المسيّرة.'),
    C('ev-nsw-drones', 'interpol', 'emerging-use-cases', ['drones'], ['emergency-response'],
      'Six-month trial of remotely operated drones housed in self-charging docks on a regional police station and flown from a distant operations centre.',
      'تجربة مدتها ستة أشهر لطائرات مسيّرة تُدار عن بُعد، مثبّتة في محطات شحن ذاتي على مركز شرطة إقليمي وتُشغَّل من مركز عمليات بعيد.'),
    C('ev-mongolia-ai', 'interpol', 'emerging-use-cases', ['genai'], ['ai-agentic'],
      'An AI system supports police interviews and statement handling, transcribing interviews and producing documents for signature.',
      'نظام ذكاء اصطناعي يدعم المقابلات وإدارة الإفادات لدى الشرطة، فيفرّغ المقابلات نصياً ويُعدّ المستندات للتوقيع.'),
    C('ev-europol-unmanned', 'europol', 'research-innovation', ['drones', 'cv', 'iot'], ['emergency-response', 'origin-cause'],
      'Foresight report on robotics and unmanned systems in policing, including 3D mapping of scenes with LiDAR and ground robots in operational use, while noting that overall uptake is still limited.',
      'تقرير استشرافي حول الروبوتات والأنظمة غير المأهولة في العمل الشرطي، يتناول رسم المسارح ثلاثي الأبعاد بتقنية الليدار والروبوتات الأرضية العاملة، ويشير إلى أن الاعتماد الإجمالي ما زال محدوداً.'),
    C('ev-europol-bias', 'europol', 'research-innovation', ['ai-ml', 'genai', 'predictive'], ['ai-agentic', 'arson-intelligence'],
      'Practical guide to identifying and reducing bias in AI used for investigations, recommending documentation, testing before deployment and human oversight.',
      'دليل عملي لرصد التحيز في أنظمة الذكاء الاصطناعي المستخدمة في التحقيقات والحد منه، يوصي بالتوثيق والاختبار قبل التشغيل والإشراف البشري.'),
    C('ev-synthwave-plus', 'interpol', 'research-innovation', ['genai', 'forensics'], ['digital-forensics'],
      'INTERPOL project running from March 2026 to February 2027 to support investigators against AI-generated synthetic media.',
      'مشروع للإنتربول يمتد من مارس 2026 إلى فبراير 2027 لدعم المحققين في مواجهة الوسائط المُصطنعة المولَّدة بالذكاء الاصطناعي.'),
    C('ev-interpol-dfeg', 'interpol', 'events-standards', ['forensics', 'genai'], ['digital-forensics'],
      'Digital forensics experts met in Hong Kong in July 2025 to examine AI, deepfakes, wearable devices and evidence recovery from physically damaged devices.',
      'اجتمع خبراء الأدلة الرقمية في هونغ كونغ في يوليو 2025 لبحث الذكاء الاصطناعي والتزييف العميق والأجهزة القابلة للارتداء واسترجاع الأدلة من الأجهزة المتضررة مادياً.'),
    C('ev-ca-sb524', 'interpol', 'events-standards', ['genai'], ['ai-agentic'],
      'California requires police reports written with AI assistance to be clearly labelled and the original AI-generated version to be preserved.',
      'تشترط كاليفورنيا وسم تقارير الشرطة المكتوبة بمساعدة الذكاء الاصطناعي بوضوح، والاحتفاظ بالنسخة الأصلية التي ولّدها الذكاء الاصطناعي.'),
    C('ev-uk-deepfake', 'interpol', 'events-standards', ['forensics', 'cv', 'genai'], ['digital-forensics'],
      'The UK is developing a framework for evaluating how well deepfake detection performs.',
      'تعمل المملكة المتحدة على إطار لتقييم مدى كفاءة أدوات كشف التزييف العميق.'),
    C('ev-europol-assess', 'europol', 'events-standards', ['ai-ml'], ['ai-agentic'],
      'A structured method for the ethical assessment of new technologies before investigative services adopt them.',
      'منهجية منظّمة لتقييم التقنيات الجديدة من الناحية الأخلاقية قبل أن تعتمدها الجهات التحقيقية.'),
    C('ev-wmo-firehub', 'wmo', 'events-standards', ['predictive'], ['emergency-response', 'prevention-risk'],
      'International fire management meeting at which a WMO task team began work on a global strategy for fire early warning and advisory services.',
      'اجتماع دولي لإدارة الحرائق بدأ خلاله فريق عمل تابع للمنظمة العالمية للأرصاد الجوية إعداد استراتيجية عالمية لخدمات الإنذار المبكر بالحرائق والإرشاد بشأنها.')
  ].map((x, i) => ({ id: 'cur-' + String(i + 1).padStart(2, '0'), ...x, uses: USES[x.evidence] || [] }));

  /* upcoming events: only those whose dates the organiser has published on its own site, verified there
     on the stated date. Names stay in the organiser's own wording; place and summary are bilingual. */
  const EV = (id, name, organiser, start, end, place, url, technologies, domains, en, ar) =>
    ({ id, name, organiser, start, end, place, url, verified: '2026-12-06', category: 'events-standards', tags: { technologies, domains }, summary: { en, ar } });
  const events = [
    EV('ev-nist-si-fire-2027', 'Super Intelligence in the Fire Service', 'National Institute of Standards and Technology (NIST)', '2027-01-26', '2027-01-27',
      { en: 'Gaithersburg, Maryland, United States', ar: 'غايذرسبيرغ، ميريلاند، الولايات المتحدة' },
      'https://www.nist.gov/news-events/events/2027/01/super-intelligence-fire-service', ['ai-ml', 'agentic'], ['emergency-response', 'ai-agentic'],
      'An interactive NIST workshop on where super intelligence technologies could help the fire service, the challenges of implementing them and pathways to safer, more effective operations.',
      'ورشة عمل تفاعلية ينظمها المعهد الوطني للمعايير والتقنية لبحث المجالات التي يمكن أن تدعم فيها تقنيات الذكاء الفائق أجهزة الإطفاء، وتحديات تطبيقها، والسبل إلى عمليات أكثر أماناً وفاعلية.'),
    EV('ev-usfa-efo-2027', '2027 Executive Fire Officer and Leadership Symposium', 'U.S. Fire Administration, National Fire Academy', '2027-04-02', '2027-04-03',
      { en: 'Emmitsburg, Maryland, United States', ar: 'إيميتسبرغ، ميريلاند، الولايات المتحدة' },
      'https://www.usfa.fema.gov/about/usfa-events/2027-04-02-efop-symposium/', [], ['emergency-response'],
      'The National Fire Academy’s annual symposium for Executive Fire Officer Program graduates and current and future fire and EMS leaders, marking the programme’s 40th anniversary.',
      'الملتقى السنوي للأكاديمية الوطنية للإطفاء لخريجي برنامج كبار ضباط الإطفاء وللقيادات الحالية والمستقبلية في خدمات الإطفاء والإسعاف، ويتزامن مع مرور أربعين عاماً على إطلاق البرنامج.'),
    EV('ev-iaai-itc-2027', '78th Annual International Training Conference (ITC)', 'International Association of Arson Investigators (IAAI)', '2027-04-25', '2027-04-29',
      { en: 'Reno, Nevada, United States', ar: 'رينو، نيفادا، الولايات المتحدة' },
      'https://www.firearson.com/', ['forensics'], ['origin-cause', 'arson-intelligence'],
      'The IAAI’s annual conference and expo for fire and arson investigators: five days of professional training, networking and exhibits.',
      'المؤتمر والمعرض السنوي للرابطة الدولية لمحققي الحرائق العمدية، ويقدّم على مدى خمسة أيام برامج للتدريب المهني وفرصاً للتواصل ومعرضاً مصاحباً لمحققي الحرائق والحرائق العمدية.'),
    EV('ev-nfpa-cx-2027', '2027 NFPA Conference & Expo', 'National Fire Protection Association (NFPA)', '2027-06-14', '2027-06-16',
      { en: 'San Antonio, Texas, United States', ar: 'سان أنطونيو، تكساس، الولايات المتحدة' },
      'https://www.nfpa.org/events/conference', ['iot'], ['prevention-risk', 'emergency-response'],
      'NFPA’s annual conference and exhibition on fire, electrical and life safety, followed by the NFPA Technical Meeting on 17 and 18 June.',
      'المؤتمر والمعرض السنوي للجمعية الوطنية للحماية من الحرائق حول السلامة من الحرائق والسلامة الكهربائية وسلامة الأرواح، ويعقبه الاجتماع الفني للجمعية يومي 17 و18 يونيو.'),
    EV('ev-usfa-feshe-2027', '2027 FESHE Symposium', 'U.S. Fire Administration, National Fire Academy', '2027-06-29', '2027-06-30',
      { en: 'Emmitsburg, Maryland, United States', ar: 'إيميتسبرغ، ميريلاند، الولايات المتحدة' },
      'https://www.usfa.fema.gov/about/usfa-events/2027-06-29-feshe-leadership-training/', [], ['emergency-response'],
      'A two-day National Fire Academy symposium on fire and emergency services higher education, for educators, fire service leaders and policymakers, including updates to the FESHE model curriculum.',
      'ملتقى يمتد يومين تنظمه الأكاديمية الوطنية للإطفاء حول التعليم العالي في خدمات الإطفاء والطوارئ، موجّه إلى الأكاديميين وقيادات الإطفاء وصنّاع السياسات، ويتناول مستجدات المنهج النموذجي لبرنامج FESHE.')
  ];
  const eventsNote = { en: 'Events are listed once the organiser has published the dates on its own site and they have been verified there.', ar: 'تُدرج الفعاليات بعد أن تنشر الجهة المنظمة مواعيدها على موقعها الرسمي ويُتحقق منها هناك.' };

  return { schema: 'fain.pulse/1', reviewed: '2026-12-07', categories, sources, rules, curated, events, eventsNote, refresh: { publicHours: 6, serverMinutes: 30 } };
});
