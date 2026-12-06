'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: DOMAIN 04, DIGITAL & FORENSIC INTELLIGENCE
   Phase 2 content. Internal status: awaiting subject matter expert validation (not shown to visitors).

   Contents (the six sections of every domain page):
     challenges   four operational challenges
     evidence     the data and evidence sources, how each is handled, and which use cases use it
     useCases     one use case per focus area, in the five-part structure, each with a live
                  demonstration (demos/digital-forensics.js) on the synthetic case
     scenario     the decision-support scenario, a workflow for the shared engine (flow.js)
     outcomes     shifts in practice and the measures a service can track (no promised figures)
     oversight    domain-specific risks and safeguards, on top of the six principles

   The case is entirely synthetic: a vehicle fire on level 3 of a multi-storey car park
   in Sector E of the synthetic district (cases/df-0412.js). People and vehicles carry
   pseudonymous labels. It is shared by all four demonstrations and the scenario, so a visitor
   follows one investigation from the devices and cameras to one reviewed timeline.

   Data model (fain.domain/1): every item has an id that is unique within the domain; the
   context layer (context.js) composes them into global ids such as
   fain:domain/digital-forensics/use-case/cctv. Evidence rows name their source type in the
   source catalogue (data/sources.js); `uses` lists the use case ids each row feeds.

   Method references: ISO/IEC 27037 (identification, collection, acquisition and preservation of
   digital evidence), ASTM E1618 (ignitable liquid residues in fire debris by GC-MS), ISO/IEC
   17025 (laboratory competence) and NFPA 921 (systematic method and hypothesis testing).
   ===================================================================== */
(function (root, factory) {
  const C = factory();
  if (typeof module === 'object' && module.exports) module.exports = C;
  else { root.FAIN_DOMAIN_CONTENT = root.FAIN_DOMAIN_CONTENT || {}; root.FAIN_DOMAIN_CONTENT[C.id] = C; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================================================================ 1. OPERATIONAL CHALLENGES */
  const CHALLENGES = {
    lead: { en: 'Digital and forensic evidence is plentiful, time-stamped and technical, and every item must be traceable, lawful and examined by a qualified specialist.', ar: 'الأدلة الرقمية والجنائية وفيرة ومؤرَّخة وتقنية، ويجب أن يكون كل عنصر منها قابلاً للتتبّع ومشروعاً ومفحوصاً من مختص مؤهل.' },
    items: [
      { id: 'volume', icon: 'data',
        title: { en: 'Digital data arrives in volume', ar: 'البيانات الرقمية تصل بكميات كبيرة' },
        text: { en: 'One phone holds tens of thousands of items, and one car park holds hours of footage from several cameras. Reviewing it all by hand is slow, and relevant items are easy to miss.', ar: 'يحتوي هاتف واحد على عشرات الآلاف من العناصر، ويضم موقف سيارات واحد ساعات من التسجيلات من عدة كاميرات. ومراجعتها يدوياً عمل بطيء، ويسهل أن تفوت عناصر ذات صلة.' },
        stake: { en: 'A missed item can leave a lead unfollowed or an explanation untested.', ar: 'العنصر الفائت قد يترك خيطاً دون متابعة أو تفسيراً دون اختبار.' } },
      { id: 'scope', icon: 'shield',
        title: { en: 'Every search must stay within its legal authority', ar: 'كل بحث يجب أن يبقى ضمن سنده القانوني' },
        text: { en: 'An extraction is authorised for a time window and for data categories. Material outside them, third parties’ data and privileged communications must not be read.', ar: 'يُؤذن بالاستخراج لنطاق زمني وفئات بيانات محددة، ولا يجوز الاطلاع على ما يقع خارجها، ولا على بيانات الغير، ولا على الاتصالات المشمولة بالسرية المهنية.' },
        stake: { en: 'Evidence gathered beyond the authority can be excluded, and public trust lost.', ar: 'الأدلة المجموعة خارج حدود السند قد تُستبعد، وتهتز معها ثقة الجمهور.' } },
      { id: 'clocks', icon: 'clock',
        title: { en: 'Every source keeps its own time', ar: 'لكل مصدر توقيته الخاص' },
        text: { en: 'Camera recorders drift, telematics units log on waking, phones use network time, and each exports in its own format. A sequence built on unchecked clocks can mislead.', ar: 'تنحرف ساعات مسجّلات الكاميرات، وتسجّل وحدات التتبّع الأحداث عند استيقاظها، وتعتمد الهواتف توقيت الشبكة، ولكل منها صيغة استخراج مختلفة. والتسلسل المبني على ساعات غير متحقق منها قد يكون مضلِّلاً.' },
        stake: { en: 'Minutes of drift can place a person or a vehicle in the wrong place at the wrong time.', ar: 'انحراف دقائق قليلة قد يضع شخصاً أو مركبة في المكان الخطأ والوقت الخطأ.' } },
      { id: 'validation', icon: 'lab',
        title: { en: 'Laboratory capacity and validation take time', ar: 'قدرة المختبر واعتماد النتائج يستغرقان وقتاً' },
        text: { en: 'Fire debris analysis is specialised, queues are long, and results must pass technical review before they are reported. Preliminary results are tempting to use.', ar: 'تحليل مخلفات الحرائق عمل متخصص، وقوائم الانتظار طويلة، ويجب أن تجتاز النتائج المراجعة الفنية قبل رفعها، والنتائج الأولية تغري باستخدامها مبكراً.' },
        stake: { en: 'A result used before validation, or read without comparison samples, can mislead the whole case.', ar: 'النتيجة المستخدمة قبل اعتمادها، أو المقروءة دون عينات مقارنة، قد تضلّل القضية بأكملها.' } }
    ]
  };

  /* ================================================================ 2. DATA AND EVIDENCE SOURCES */
  const EVIDENCE = {
    lead: { en: 'What the domain draws on, how each source is handled, and which use cases use it. In the demonstrations every source is synthetic.', ar: 'ما يعتمد عليه هذا المجال، وكيفية التعامل مع كل مصدر، وحالات الاستخدام التي تستفيد منه. وجميع المصادر في العروض التوضيحية افتراضية.' },
    rows: [
      { id: 'phone', source: 'digital-devices', icon: 'cpu', uses: ['device', 'timeline'],
        name: { en: 'Phone extraction, Person P-1', ar: 'مستخرَج هاتف الشخص P-1' },
        gives: { en: 'Call log, message metadata, location points, vehicle app events and photos within the authorised window', ar: 'سجل المكالمات، والبيانات الوصفية للرسائل، ونقاط الموقع، وأحداث تطبيق المركبة، والصور ضمن النطاق الزمني المأذون' },
        handling: { en: 'Acquired under legal authority, hashed and verified; examined on a working copy within the authorised window and categories', ar: 'يُستخرج بسند قانوني، ويُبصم رقمياً ويُتحقق منه، ويُفحص على نسخة عمل ضمن النطاق الزمني والفئات المأذونة' } },
      { id: 'network', source: 'communications', icon: 'network', uses: ['device', 'timeline'],
        name: { en: 'Network call and cell location records', ar: 'سجلات المكالمات ومواقع الخلايا لدى شبكة الاتصالات' },
        gives: { en: 'Independent times and cell locations for the phone, including the period with no device location', ar: 'أوقات ومواقع خلايا مستقلة للهاتف، بما فيها الفترة التي لا يتوفر فيها موقع من الجهاز' },
        handling: { en: 'Not held in this case: needs a separate legal authority and is minimised to the request', ar: 'غير متوفرة في هذه القضية: تتطلب سنداً قانونياً مستقلاً، ويُقتصر فيها على المطلوب' } },
      { id: 'cctv', source: 'cctv', icon: 'video', uses: ['cctv', 'timeline'],
        name: { en: 'Car park CCTV, six cameras on three recorders', ar: 'كاميرات الموقف، ست كاميرات على ثلاثة مسجّلات' },
        gives: { en: 'Detections of people and vehicles, movements between views, first visible smoke', ar: 'رصد الأشخاص والمركبات، والتنقل بين مجالات الرؤية، وأول دخان ظاهر' },
        handling: { en: 'Exported with hashes and a clock check per recorder; viewing logged; analytics on working copies', ar: 'تُستخرج مع البصمات الرقمية وفحص ساعة كل مسجّل، ويُسجَّل الاطلاع، وتعمل التحليلات على نسخ عمل' } },
      { id: 'site-logs', source: 'building-systems', icon: 'ledger', uses: ['cctv', 'timeline'],
        name: { en: 'Barrier, payment and lighting logs', ar: 'سجلات الحاجز والدفع والإنارة' },
        gives: { en: 'Entries, exits and payments with ticket and plate reads; lighting changes', ar: 'الدخول والخروج والدفع مع قراءات التذاكر واللوحات، وتغيّرات الإنارة' },
        handling: { en: 'Exported from the car park server, which serves as the reference clock', ar: 'تُستخرج من خادم الموقف، الذي يُعتمد مرجعاً زمنياً' } },
      { id: 'telematics', source: 'telematics', icon: 'route', uses: ['timeline'],
        name: { en: 'Vehicle telematics, Vehicle V-7', ar: 'بيانات تتبّع المركبة V-7' },
        gives: { en: 'Ignition, door, lock, alarm and battery events with GPS time', ar: 'أحداث التشغيل والأبواب والقفل والإنذار والبطارية بتوقيت GPS' },
        handling: { en: 'Acquired under legal authority; the time an event was logged is kept apart from the time it was sent', ar: 'تُستخرج بسند قانوني، مع التمييز بين وقت تسجيل الحدث ووقت إرساله' } },
      { id: 'dispatch', source: 'dispatch', icon: 'siren', uses: ['timeline'],
        name: { en: 'Emergency call and dispatch record', ar: 'سجل بلاغ الطوارئ والإرسال' },
        gives: { en: 'Time of the call, what the caller saw, dispatch and arrival times', ar: 'وقت البلاغ، وما شاهده المتصل، وأوقات الإرسال والوصول' },
        handling: { en: 'Caller details restricted; times on the call system’s clock', ar: 'تُقيَّد بيانات المتصل، والأوقات بحسب ساعة نظام البلاغات' } },
      { id: 'lab', source: 'lab-results', icon: 'lab', uses: ['lab'],
        name: { en: 'Fire debris analysis (ASTM E1618)', ar: 'تحليل مخلفات الحريق (ASTM E1618)' },
        gives: { en: 'Result class and GC-MS pattern for each exhibit', ar: 'فئة النتيجة ونمط GC-MS لكل عينة' },
        handling: { en: 'Reported only after technical review and validation, within the laboratory’s accreditation scope', ar: 'لا تُرفع إلا بعد المراجعة الفنية والاعتماد، وضمن نطاق اعتماد المختبر' } },
      { id: 'samples', source: 'physical-evidence', icon: 'evidence', uses: ['lab'],
        name: { en: 'Debris, comparison and control samples', ar: 'عينات المخلفات والمقارنة والعينات الضابطة' },
        gives: { en: 'Debris from the vehicle and the bay, the vehicle’s own fuel, a background floor sample and a blank', ar: 'مخلفات من المركبة والموقف، ووقود المركبة نفسها، وعينة خلفية من الأرضية، وعينة فارغة' },
        handling: { en: 'Sealed in approved containers, labelled and tracked under chain of custody', ar: 'تُختم في أوعية معتمدة وتُوسم وتُتتبَّع ضمن سلسلة الحيازة' } },
      { id: 'custody', source: 'custody-records', icon: 'lock', uses: ['device', 'cctv', 'lab'],
        name: { en: 'Chain-of-custody records', ar: 'سجلات سلسلة الحيازة' },
        gives: { en: 'Every transfer of the phone, the video exports and the samples', ar: 'كل عملية نقل للهاتف ونسخ الفيديو المستخرجة والعينات' },
        handling: { en: 'Append-only; every transfer signed and time-stamped', ar: 'سجل إضافي فقط، وكل نقل موقَّع ومؤرَّخ' } }
    ]
  };

  /* ================================================================ 3. USE CASES (one per focus area) */
  const USE_CASES = [
    { id: 'device', demo: 'extraction', icon: 'cpu',
      summary: { en: 'The phone extraction within its legal authority: integrity checked, out-of-scope items withheld, suggested artefacts tagged by the examiner.', ar: 'مستخرَج الهاتف ضمن حدود سنده القانوني: التحقق من السلامة، وحجب ما يقع خارج النطاق، ووسم الفاحص للعناصر المقترحة.' },
      parts: {
        challenge: { en: 'A phone holds far more than the authority covers, and relevant items are hard to find without reading what should not be read.', ar: 'يحتوي الهاتف على أكثر بكثير مما يشمله السند، ويصعب العثور على العناصر ذات الصلة دون الاطلاع على ما لا يجوز الاطلاع عليه.' },
        data: { en: 'A full file system extraction of the keeper’s phone, its acquisition hash, and the legal authority’s window and categories.', ar: 'استخراج كامل لنظام ملفات هاتف حائز المركبة، وبصمته الرقمية عند الاستخراج، والنطاق الزمني والفئات التي يحددها السند القانوني.' },
        capability: { en: 'Verifies the working copy against the acquisition hash, filters to the authorised window and categories, counts what is withheld, and suggests artefacts by time proximity, keyword or place.', ar: 'يتحقق من نسخة العمل مقابل بصمة الاستخراج، ويقصر العرض على النطاق الزمني والفئات المأذونة، ويُحصي ما يُحجب، ويقترح عناصر بحسب القرب الزمني أو الكلمات المفتاحية أو المكان.' },
        decision: { en: 'The examiner tags each suggestion as relevant, not relevant or for legal review, and decides what is released to the case team.', ar: 'يَسِم الفاحص كل عنصر مقترح بأنه ذو صلة أو غير ذي صلة أو محال للمراجعة القانونية، ويقرر ما يُسلَّم لفريق القضية.' },
        outcome: { en: 'A reviewed set of relevant items, released within the authority, with withheld and referred items accounted for.', ar: 'مجموعة مراجَعة من العناصر ذات الصلة تُسلَّم ضمن حدود السند، مع حصر ما حُجب وما أُحيل.' }
      },
      limits: { en: 'A suggestion is a search aid, not an interpretation: it shows why an item may matter, not what it means. Items outside the authority are not searched for relevance.', ar: 'الاقتراح أداة مساعدة في البحث وليس تفسيراً: يبيّن سبب احتمال أهمية العنصر لا معناه. ولا يُبحث في العناصر الواقعة خارج حدود السند.' } },
    { id: 'cctv', demo: 'cctv', icon: 'video',
      summary: { en: 'Detections from six cameras on one plan and timeline, with re-identification suggestions and clock offsets for the analyst to decide.', ar: 'رصد ست كاميرات على مخطط واحد وخط زمني واحد، مع اقتراحات لإعادة التعرّف وفروق توقيت يقرر فيها المحلل.' },
      parts: {
        challenge: { en: 'Hours of footage from several recorders, each on its own clock, with people and vehicles moving between views.', ar: 'ساعات من التسجيلات من عدة مسجّلات، لكل منها ساعته، والأشخاص والمركبات يتنقلون بين مجالات الرؤية.' },
        data: { en: 'Video exports from six cameras on three recorders, with clock checks, the car park plan and the camera fields of view.', ar: 'نسخ فيديو مستخرجة من ست كاميرات على ثلاثة مسجّلات، مع فحوص الساعات ومخطط الموقف ومجالات رؤية الكاميرات.' },
        capability: { en: 'Detects people, vehicles and smoke, suggests appearance-based re-identifications across cameras with similarity and image quality, and suggests clock offsets from checks and matched events.', ar: 'يرصد الأشخاص والمركبات والدخان، ويقترح إعادة تعرّف قائمة على المظهر بين الكاميرات مع درجة التشابه وجودة الصورة، ويقترح فروق التوقيت من فحوص الساعات والأحداث المتطابقة.' },
        decision: { en: 'The analyst confirms, rejects or marks inconclusive each re-identification, and accepts or keeps each clock offset, before the review is released.', ar: 'يقبل المحلل كل إعادة تعرّف أو يرفضها أو يعدّها غير حاسمة، ويقبل كل فرق توقيت أو يُبقي على توقيت الكاميرا، قبل تسليم المراجعة.' },
        outcome: { en: 'Movements across cameras reviewed by an analyst, on corrected and documented times.', ar: 'تنقلات بين الكاميرات راجعها محلل، بأوقات مصحَّحة وموثَّقة.' }
      },
      limits: { en: 'Re-identification compares appearance such as clothing, build and vehicle shape. It is not identification and not facial recognition, and it is less reliable in poor light and at low resolution.', ar: 'تقارن إعادة التعرّف المظهر، كالملابس والبنية وشكل المركبة. وهي ليست تحديداً للهوية ولا تعرّفاً على الوجه، وتقل موثوقيتها في الإضاءة الضعيفة والدقة المنخفضة.' } },
    { id: 'lab', demo: 'lab', icon: 'lab',
      summary: { en: 'The laboratory register: exhibits, status and validated results, recorded by the investigator against each hypothesis.', ar: 'سجل المختبر: العينات وحالتها ونتائجها المعتمدة، يسجّلها المحقق مقابل كل فرضية.' },
      parts: {
        challenge: { en: 'Results arrive over days, and early or uncompared results are easy to over-read.', ar: 'تصل النتائج على مدى أيام، ويسهل تحميل النتائج المبكرة أو غير المقارنة أكثر مما تحتمل.' },
        data: { en: 'Debris, comparison and control samples, GC-MS results under ASTM E1618, review status and the laboratory’s ISO/IEC 17025 scope.', ar: 'عينات المخلفات والمقارنة والعينات الضابطة، ونتائج GC-MS وفق ASTM E1618، وحالة المراجعة، ونطاق اعتماد المختبر وفق ISO/IEC 17025.' },
        capability: { en: 'Tracks each exhibit’s status, shows traces and pattern indications only once a result is validated, and checks each recording against comparison samples and known cautions.', ar: 'يتابع حالة كل عينة، ولا يعرض المخططات ومؤشرات الأنماط إلا بعد اعتماد النتيجة، ويتحقق من كل تسجيل في ضوء عينات المقارنة والتحفظات المعروفة.' },
        decision: { en: 'The investigator records each validated finding as supporting, neutral to or weakening each hypothesis, with a reason.', ar: 'يسجّل المحقق كل نتيجة معتمدة بأنها تدعم كل فرضية أو محايدة تجاهها أو تُضعفها، مع ذكر السبب.' },
        outcome: { en: 'Only validated findings enter the hypothesis register, each with its reasoning and its comparisons.', ar: 'لا يدخل سجل الفرضيات إلا ما اعتُمد من نتائج، ولكل منها مبرراته ومقارناته.' }
      },
      limits: { en: 'A pattern indication describes a result class within the accreditation scope. It does not show quantity, source or intent, and gasoline in a vehicle is expected.', ar: 'يصف مؤشر النمط فئة النتيجة ضمن نطاق الاعتماد، ولا يدل على الكمية أو المصدر أو القصد، ووجود البنزين في المركبة أمر متوقع.' } },
    { id: 'timeline', demo: 'timeline', icon: 'clock',
      summary: { en: 'Phone, CCTV, logs, telematics and the emergency call on one clock, with uncertainty, gaps and conflicts flagged.', ar: 'الهاتف والكاميرات والسجلات وبيانات التتبّع وبلاغ الطوارئ على توقيت واحد، مع إظهار عدم اليقين والتنبيه إلى الثغرات والتناقضات.' },
      parts: {
        challenge: { en: 'Each source keeps its own time and format, so contradictions and gaps can hide in the sequence.', ar: 'لكل مصدر توقيته وصيغته، فقد تختفي التناقضات والثغرات داخل التسلسل.' },
        data: { en: 'Phone artefacts, CCTV detections, barrier, payment and lighting logs, vehicle telematics, the emergency call and the dispatch record.', ar: 'عناصر الهاتف، ورصد الكاميرات، وسجلات الحاجز والدفع والإنارة، وبيانات تتبّع المركبة، وبلاغ الطوارئ، وسجل الإرسال.' },
        capability: { en: 'Places each event on one reference clock with its uncertainty and source, applies offsets once accepted, flags gaps and conflicts, and shows positions on the plan at any moment.', ar: 'يضع كل حدث على مرجع زمني واحد مع درجة عدم اليقين ومصدره، ويطبّق فروق التوقيت بعد قبولها، وينبّه إلى الثغرات والتناقضات، ويعرض المواقع على المخطط في أي لحظة.' },
        decision: { en: 'The investigator accepts or keeps each clock offset and decides how each conflict and gap is followed up before the timeline is released.', ar: 'يقبل المحقق كل فرق توقيت أو يُبقي على الأصل، ويقرر كيفية متابعة كل تناقض وثغرة قبل تسليم الخط الزمني.' },
        outcome: { en: 'One reviewed timeline, traceable to its sources, with open questions recorded.', ar: 'خط زمني واحد تمت مراجعته، قابل للتتبّع إلى مصادره، مع تسجيل الأسئلة المفتوحة.' }
      },
      limits: { en: 'The timeline orders events; it does not explain them. A flagged conflict or gap is a question for follow-up, and an adjusted time is an estimate tied to its reference.', ar: 'يرتّب الخط الزمني الأحداث ولا يفسّرها. والتناقض أو الثغرة المُنبَّه إليها سؤال للمتابعة، والوقت المعدَّل تقدير مرتبط بمرجعه.' } }
  ];

  /* ================================================================ 4. DECISION-SUPPORT SCENARIO (flow.js, 1000 x 560) */
  const SCENARIO = {
    id: 'df-0412', kind: 'synthetic',
    title: { en: 'DF-0412: from devices and cameras to one reviewed timeline', ar: 'DF-0412: من الأجهزة والكاميرات إلى خط زمني واحد تمت مراجعته' },
    scenario: { en: 'The synthetic case end to end: what the analytics flag at each step, and the decisions only the examiner, the analyst and the investigator take.', ar: 'الحالة الافتراضية من البداية إلى النهاية: ما تنبّه إليه التحليلات في كل خطوة، والقرارات التي يتخذها الفاحص والمحلل والمحقق وحدهم.' },
    zones: [
      { label: { en: 'Devices, cameras and records', ar: 'الأجهزة والكاميرات والسجلات' }, tone: 'source', x: 30, y: 40, w: 180, h: 480 },
      { label: { en: 'Analytics and AI', ar: 'التحليلات والذكاء الاصطناعي' }, tone: 'ai', x: 240, y: 40, w: 370, h: 360 },
      { label: { en: 'Examiner, analyst, investigator', ar: 'الفاحص والمحلل والمحقق' }, tone: 'human', x: 640, y: 40, w: 330, h: 440 },
      { label: { en: 'Record', ar: 'السجل' }, tone: 'record', x: 240, y: 430, w: 370, h: 110 }
    ],
    nodes: [
      { id: 's1', kind: 'source', icon: 'cpu', x: 120, y: 110, name: { en: 'Phone extraction', ar: 'مستخرَج الهاتف' }, sub: { en: 'Under legal authority', ar: 'بسند قانوني' },
        role: { en: 'The keeper’s phone, extracted under authority LA-0412-02 and hashed at acquisition.', ar: 'هاتف حائز المركبة، مستخرَج بموجب السند LA-0412-02 ومبصوم رقمياً عند الاستخراج.' } },
      { id: 's2', kind: 'source', icon: 'video', x: 120, y: 250, name: { en: 'CCTV and logs', ar: 'الكاميرات والسجلات' }, sub: { en: 'Cameras · barrier · telematics', ar: 'الكاميرات · الحاجز · التتبّع' },
        role: { en: 'Six cameras on three recorders, the barrier, payment and lighting logs, and the vehicle telematics.', ar: 'ست كاميرات على ثلاثة مسجّلات، وسجلات الحاجز والدفع والإنارة، وبيانات تتبّع المركبة.' } },
      { id: 's3', kind: 'source', icon: 'lab', x: 120, y: 390, name: { en: 'Lab and call records', ar: 'المختبر وسجلات البلاغ' }, sub: { en: 'Debris · emergency call', ar: 'المخلفات · بلاغ الطوارئ' },
        role: { en: 'Fire debris results once validated, and the emergency call and dispatch record.', ar: 'نتائج مخلفات الحريق بعد اعتمادها، وسجل بلاغ الطوارئ والإرسال.' } },
      { id: 'an1', kind: 'analytics', icon: 'search', x: 322, y: 110, name: { en: 'Scope filter and search', ar: 'تصفية النطاق والبحث' }, sub: { en: 'Window · categories', ar: 'النطاق الزمني · الفئات' },
        role: { en: 'Verifies the working copy, keeps to the authorised window and categories, and counts what is withheld.', ar: 'يتحقق من نسخة العمل، ويلتزم بالنطاق الزمني والفئات المأذونة، ويُحصي ما يُحجب.' } },
      { id: 'an2', kind: 'analytics', icon: 'clock', x: 322, y: 250, name: { en: 'Detection and correlation', ar: 'الرصد والربط' }, sub: { en: 'One clock, one plan', ar: 'توقيت واحد ومخطط واحد' },
        role: { en: 'Detects people, vehicles and smoke on camera and places every source on one clock and one plan.', ar: 'يرصد الأشخاص والمركبات والدخان في التسجيلات، ويضع كل المصادر على توقيت واحد ومخطط واحد.' } },
      { id: 'ai1', kind: 'ai', icon: 'aispark', x: 528, y: 110, name: { en: 'Suggested artefacts', ar: 'عناصر مقترحة' }, sub: { en: 'Indication', ar: 'مؤشر' },
        role: { en: 'Seven artefacts suggested by time proximity, keyword or place, each for the examiner to tag.', ar: 'سبعة عناصر مقترحة بحسب القرب الزمني أو الكلمات المفتاحية أو المكان، يَسِم الفاحص كلاً منها.' } },
      { id: 'ai2', kind: 'ai', icon: 'aispark', x: 528, y: 330, name: { en: 'Flags for review', ar: 'تنبيهات للمراجعة' }, sub: { en: 'Re-identification · offsets · conflicts', ar: 'إعادة التعرّف · فروق التوقيت · التناقضات' },
        role: { en: 'Re-identification suggestions, recorder clock offsets, a conflict between telematics and CCTV, and two gaps.', ar: 'اقتراحات إعادة التعرّف، وفروق توقيت المسجّلات، وتناقض بين بيانات التتبّع والكاميرا، وثغرتان.' } },
      { id: 'h1', kind: 'human', icon: 'badge', x: 805, y: 110, name: { en: 'Examiner review', ar: 'مراجعة الفاحص' }, sub: { en: 'Release to the case team', ar: 'التسليم لفريق القضية' },
        role: { en: 'The examiner tags each suggestion and releases only reviewed items; possibly privileged items go to legal review.', ar: 'يَسِم الفاحص كل اقتراح، ولا يسلّم إلا العناصر المراجَعة، ويحيل ما قد يكون مشمولاً بالسرية إلى المراجعة القانونية.' } },
      { id: 'h2', kind: 'human', icon: 'scale', x: 805, y: 250, name: { en: 'Analyst and lab review', ar: 'مراجعة المحلل والمختبر' }, sub: { en: 'Confirmed and validated', ar: 'مؤكَّدة ومعتمدة' },
        role: { en: 'The analyst decides each re-identification and offset; the investigator records each validated lab finding against the hypotheses.', ar: 'يقرر المحلل في كل إعادة تعرّف وفرق توقيت، ويسجّل المحقق كل نتيجة مختبر معتمدة مقابل الفرضيات.' } },
      { id: 'h3', kind: 'human', icon: 'badge', x: 805, y: 400, name: { en: 'Reviewed timeline', ar: 'الخط الزمني المراجَع' }, sub: { en: 'Investigator decision', ar: 'قرار المحقق' },
        role: { en: 'The investigator decides the follow-up of each conflict and gap and releases the timeline to the case file.', ar: 'يقرر المحقق متابعة كل تناقض وثغرة، ويسلّم الخط الزمني إلى ملف القضية.' } },
      { id: 'r1', kind: 'record', icon: 'list', x: 425, y: 485, name: { en: 'Case file and audit trail', ar: 'ملف القضية وسجل التدقيق' }, sub: { en: 'Disclosable', ar: 'قابل للإفصاح' },
        role: { en: 'Every suggestion and flag, the tool and method behind it, the human response and its reason.', ar: 'كل اقتراح وتنبيه، والأداة والطريقة التي أنتجته، والرد البشري عليه ومبرره.' } }
    ],
    edges: [
      { id: 'e1', from: 's1', to: 'an1', label: { en: 'Working copy, hash verified', ar: 'نسخة عمل بعد التحقق من البصمة' } },
      { id: 'e2', from: 'an1', to: 'ai1', label: { en: 'Seven suggestions', ar: 'سبعة اقتراحات' } },
      { id: 'e3', from: 'ai1', to: 'h1', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e4', from: 's2', to: 'an2', label: { en: 'Exports with clock checks', ar: 'نسخ مستخرجة مع فحص الساعات' } },
      { id: 'e5', from: 's3', to: 'an2', label: { en: 'Validated results only', ar: 'النتائج المعتمدة فقط' } },
      { id: 'e6', from: 'an2', to: 'ai2', label: { en: 'Re-identifications, offsets, conflicts', ar: 'إعادة التعرّف وفروق التوقيت والتناقضات' } },
      { id: 'e7', from: 'ai2', to: 'h2', label: { en: 'Presented for review', ar: 'عرضها للمراجعة' } },
      { id: 'e8', from: 'h1', to: 'h2', label: { en: 'Released items', ar: 'العناصر المسلَّمة' } },
      { id: 'e9', from: 'h2', to: 'an2', label: { en: 'Further checks requested', ar: 'طلب فحوص إضافية' } },
      { id: 'e10', from: 'h2', to: 'h3', label: { en: 'Reviewed sources', ar: 'مصادر تمت مراجعتها' } },
      { id: 'e11', from: 'h3', to: 'r1', label: { en: 'Decisions and reasons', ar: 'القرارات ومبرراتها' } },
      { id: 'e12', from: 'ai2', to: 'r1', label: { en: 'Logged', ar: 'تسجيل' } }
    ],
    steps: [
      { title: { en: 'The phone is examined within its authority', ar: 'فحص الهاتف ضمن حدود سنده' },
        text: { en: 'The working copy matches the acquisition hash. Only the authorised window and categories are searched; 29,545 other items are counted and withheld.', ar: 'تطابق نسخة العمل بصمة الاستخراج، ولا يُبحث إلا في النطاق الزمني والفئات المأذونة، ويُحصى 29,545 عنصراً آخر وتُحجب.' },
        nodes: ['s1', 'an1'], edges: ['e1'] },
      { title: { en: 'Suggested artefacts are tagged', ar: 'وسم العناصر المقترحة' },
        text: { en: 'Seven artefacts are suggested, including a vehicle app alarm at 01:19 and a message to a contact saved as an advocate. The examiner tags each and refers the possibly privileged item for legal review.', ar: 'تُقترح سبعة عناصر، منها إنذار في تطبيق المركبة عند 01:19 ورسالة إلى جهة اتصال محفوظة باسم محامٍ. ويَسِم الفاحص كلاً منها، ويحيل العنصر الذي قد يكون مشمولاً بالسرية إلى المراجعة القانونية.' },
        nodes: ['an1', 'ai1', 'h1'], edges: ['e2', 'e3'] },
      { title: { en: 'Cameras, logs and telematics go onto one clock', ar: 'وضع الكاميرات والسجلات وبيانات التتبّع على توقيت واحد' },
        text: { en: 'Six cameras on three recorders, the barrier and payment logs, the telematics, validated lab results and the emergency call are placed on the car park server’s clock and on one plan.', ar: 'توضع ست كاميرات على ثلاثة مسجّلات، وسجلات الحاجز والدفع، وبيانات التتبّع، ونتائج المختبر المعتمدة، وبلاغ الطوارئ، على ساعة خادم الموقف وعلى مخطط واحد.' },
        nodes: ['s2', 's3', 'an2'], edges: ['e4', 'e5'] },
      { title: { en: 'Re-identifications, offsets and a conflict are flagged', ar: 'التنبيه إلى إعادة التعرّف وفروق التوقيت وتناقض' },
        text: { en: 'Recorder NVR-A runs 2 min 05 s ahead; a person seen at 22:48 and another at 01:15 look alike; telematics reports the driver door open while C4 shows no one there. The analyst and the investigator decide each.', ar: 'يتقدم المسجّل NVR-A دقيقتين و5 ثوانٍ، ويتشابه شخص ظهر عند 22:48 مع آخر ظهر عند 01:15، ويُبلغ نظام التتبّع عن فتح باب السائق بينما لا تُظهر الكاميرا C4 أحداً هناك. ويقرر المحلل والمحقق في كل منها.' },
        nodes: ['an2', 'ai2', 'h2'], edges: ['e6', 'e7'] },
      { title: { en: 'Lab findings are recorded once validated', ar: 'تسجيل نتائج المختبر بعد اعتمادها' },
        text: { en: 'Gasoline in the driver footwell is validated; the vehicle’s own fuel and a background sample are compared. The investigator records each finding against the hypotheses and asks for further checks.', ar: 'يُعتمد وجود البنزين في موضع قدمي السائق، ويُقارن بوقود المركبة وبعينة خلفية. ويسجّل المحقق كل نتيجة مقابل الفرضيات ويطلب فحوصاً إضافية.' },
        nodes: ['h1', 'h2', 'an2'], edges: ['e8', 'e9'] },
      { title: { en: 'The investigator reviews the timeline', ar: 'المحقق يراجع الخط الزمني' },
        text: { en: 'The investigator decides how each conflict and gap is followed up and releases the timeline. The system only orders the events; every judgement stays with the investigator.', ar: 'يقرر المحقق كيفية متابعة كل تناقض وثغرة ويسلّم الخط الزمني. ويقتصر النظام على ترتيب الأحداث، ويبقى كل تقدير للمحقق.' },
        nodes: ['h2', 'h3'], edges: ['e10'] },
      { title: { en: 'Everything is recorded', ar: 'تسجيل كل شيء' },
        text: { en: 'Each suggestion and flag, the tool and method behind it, each human response and its reason are logged for the supervisor, disclosure and court.', ar: 'يُسجَّل كل اقتراح وتنبيه، والأداة والطريقة التي أنتجته، وكل رد بشري ومبرره، للمشرف وللإفصاح وللمحكمة.' },
        nodes: ['ai2', 'h3', 'r1'], edges: ['e11', 'e12'] }
    ],
    limitations: { en: 'An illustrative scenario on a synthetic case. Actual legal authorities, procedures, approvals and timings follow each service’s own standard operating procedures.', ar: 'سيناريو توضيحي على حالة افتراضية. وتتبع الأسانيد القانونية والإجراءات والاعتمادات والتوقيتات الفعلية إجراءات التشغيل القياسية لكل جهة.' }
  };

  /* ================================================================ 5. OUTCOMES (shifts and measures, no promised figures) */
  const OUTCOMES = {
    lead: { en: 'The change in practice the domain aims for, and how a service could measure it.', ar: 'التغيير المستهدف في الممارسة، وكيف يمكن للجهة قياسه.' },
    items: [
      { id: 'scoped', icon: 'shield',
        from: { en: 'Whole devices reviewed, with collateral intrusion', ar: 'مراجعة الأجهزة بالكامل مع تجاوز على خصوصية الغير' },
        to: { en: 'Review held within the authority, with withheld items counted and privileged items referred', ar: 'مراجعة ضمن حدود السند، مع حصر ما يُحجب وإحالة ما قد يكون مشمولاً بالسرية' },
        measure: { en: 'Share of extractions with the scope recorded and withheld counts reported', ar: 'نسبة المستخرجات التي سُجّل نطاقها ورُفع عدد العناصر المحجوبة فيها' } },
      { id: 'reviewed', icon: 'video',
        from: { en: 'Footage watched end to end by whoever is available', ar: 'مشاهدة التسجيلات كاملة بحسب من يتوفر' },
        to: { en: 'Detections and re-identification suggestions decided by a trained analyst, with reasons', ar: 'رصد واقتراحات إعادة تعرّف يقرر فيها محلل مدرَّب مع ذكر المبررات' },
        measure: { en: 'Analyst time per hour of footage; share of suggestions decided with a recorded reason', ar: 'وقت المحلل لكل ساعة تسجيل، ونسبة الاقتراحات التي بُتّ فيها مع تسجيل المبرر' } },
      { id: 'validated', icon: 'lab',
        from: { en: 'Preliminary lab results used informally', ar: 'استخدام نتائج المختبر الأولية بصورة غير رسمية' },
        to: { en: 'Only validated findings recorded against hypotheses, read with comparison samples', ar: 'لا تُسجَّل مقابل الفرضيات إلا النتائج المعتمدة، وتُقرأ مع عينات المقارنة' },
        measure: { en: 'Time from submission to validated result; share of findings recorded after validation', ar: 'الوقت من تقديم العينة حتى اعتماد النتيجة، ونسبة النتائج المسجّلة بعد اعتمادها' } },
      { id: 'timeline', icon: 'clock',
        from: { en: 'Sources reconciled by hand, late in the investigation', ar: 'مطابقة المصادر يدوياً في مرحلة متأخرة من التحقيق' },
        to: { en: 'One reviewed timeline early, with offsets, gaps and conflicts surfaced', ar: 'خط زمني واحد تمت مراجعته مبكراً، مع كشف فروق التوقيت والثغرات والتناقضات' },
        measure: { en: 'Time from evidence receipt to a reviewed timeline', ar: 'الوقت من استلام الأدلة حتى خط زمني تمت مراجعته' } }
    ],
    note: { en: 'Measures, baselines and targets are agreed with the participating services. None are claimed here.', ar: 'يُتفق على المؤشرات وخطوط الأساس والمستهدفات مع الجهات المشاركة، ولا يُدّعى أي منها هنا.' },
    preconditions: [
      { en: 'Legal authorities that state the window and the categories, and tools that can filter by them', ar: 'أسانيد قانونية تحدد النطاق الزمني والفئات، وأدوات قادرة على التصفية وفقها' },
      { en: 'A clock check recorded at every export of video, logs, telematics and devices', ar: 'تسجيل فحص الساعة عند كل استخراج للفيديو والسجلات وبيانات التتبّع والأجهزة' },
      { en: 'Laboratory capacity and accreditation scope agreed for fire debris work', ar: 'الاتفاق على قدرة المختبر ونطاق اعتماده لأعمال مخلفات الحرائق' }
    ]
  };

  /* ================================================================ 6. RESPONSIBLE AI AND OVERSIGHT (domain-specific) */
  const OVERSIGHT = {
    lead: { en: 'The risks specific to digital and forensic work, and the safeguard built into each use case.', ar: 'المخاطر الخاصة بالعمل الرقمي والجنائي، والضمانة المدمجة في كل حالة استخدام.' },
    items: [
      { id: 'scope', icon: 'shield', uses: ['device'],
        risk: { en: 'Collateral intrusion beyond the legal authority', ar: 'التجاوز على خصوصية الغير خارج حدود السند القانوني' },
        safeguard: { en: 'Items outside the authorised window or categories are withheld and counted, never shown. Possibly privileged material is referred for legal review and sealed until it is reviewed.', ar: 'تُحجب العناصر الواقعة خارج النطاق الزمني أو الفئات المأذونة وتُحصى دون عرضها، ويُحال ما قد يكون مشمولاً بالسرية المهنية إلى المراجعة القانونية ويبقى مختوماً حتى تتم مراجعته.' } },
      { id: 'integrity', icon: 'lock', uses: ['device', 'cctv'],
        risk: { en: 'Digital evidence altered or its origin lost', ar: 'تعديل الأدلة الرقمية أو فقدان مصدرها' },
        safeguard: { en: 'Acquisition hashes are verified on every working copy, analytics run on copies, and tools and versions are recorded (ISO/IEC 27037).', ar: 'يُتحقق من بصمة الاستخراج على كل نسخة عمل، وتعمل التحليلات على النسخ، وتُسجَّل الأدوات وإصداراتها (ISO/IEC 27037).' } },
      { id: 'reidentification', icon: 'users', uses: ['cctv'],
        risk: { en: 'Re-identification error and bias', ar: 'أخطاء إعادة التعرّف والتحيز فيها' },
        safeguard: { en: 'Suggestions are appearance-based, never facial recognition and never identification. Each shows similarity and image quality; the analyst confirms, rejects or marks it inconclusive.', ar: 'الاقتراحات قائمة على المظهر، وليست تعرّفاً على الوجه ولا تحديداً للهوية. ويعرض كل منها درجة التشابه وجودة الصورة، ويقبله المحلل أو يرفضه أو يعدّه غير حاسم.' } },
      { id: 'clock', icon: 'clock', uses: ['cctv', 'timeline'],
        risk: { en: 'An adjusted time taken as the record', ar: 'اعتبار الوقت المعدَّل هو السجل الأصلي' },
        safeguard: { en: 'Original timestamps are kept. An offset applies only once accepted, with the reference it rests on, and both times stay visible.', ar: 'تُحفظ الأختام الزمنية الأصلية، ولا يُطبَّق فرق التوقيت إلا بعد قبوله مع بيان المرجع الذي يستند إليه، ويبقى الوقتان ظاهرين.' } },
      { id: 'validation', icon: 'lab', uses: ['lab'],
        risk: { en: 'Laboratory results used before validation', ar: 'استخدام نتائج المختبر قبل اعتمادها' },
        safeguard: { en: 'Traces and indications appear only after technical review and validation, within the ISO/IEC 17025 scope. Fuel in a vehicle does not by itself indicate an incendiary fire, so comparison samples are shown alongside.', ar: 'لا تظهر المخططات والمؤشرات إلا بعد المراجعة الفنية والاعتماد، وضمن نطاق ISO/IEC 17025. ووجود الوقود في المركبة لا يدل وحده على حريق متعمَّد، ولذلك تُعرض عينات المقارنة بجانبها.' } },
      { id: 'disclosure', icon: 'list', uses: ['device', 'cctv', 'lab', 'timeline'],
        risk: { en: 'Tools and methods not disclosed', ar: 'عدم الإفصاح عن الأدوات والطرق' },
        safeguard: { en: 'Every suggestion, offset, re-identification and decision is logged with the tool, version and method behind it, ready for disclosure.', ar: 'يُسجَّل كل اقتراح وفرق توقيت وإعادة تعرّف وقرار، مع الأداة وإصدارها والطريقة التي أنتجته، جاهزاً للإفصاح.' } }
    ]
  };

  /* ================================================================ STRINGS FOR THE DEMONSTRATIONS */
  const UI = {
    caseLabel: { en: 'Synthetic case', ar: 'حالة افتراضية' },
    // shared
    planLabel: { en: 'Plan of car park MP-5, {level}', ar: 'مخطط الموقف MP-5، {level}' },
    levels: { en: 'Car park levels', ar: 'طوابق الموقف' },
    cursor: { en: 'Time on the reference clock', ar: 'الوقت بحسب المرجع الزمني' },
    quality: { en: 'image quality {q}', ar: 'جودة الصورة {q}' },
    offAccept: { en: 'Accept offset', ar: 'قبول فرق التوقيت' },
    offKeep: { en: 'Keep camera time', ar: 'الإبقاء على توقيت الكاميرا' },
    offAccepted: { en: 'Offset accepted. Original camera times are kept alongside.', ar: 'تم قبول فرق التوقيت، مع الاحتفاظ بأوقات الكاميرا الأصلية.' },
    offKept: { en: 'Camera time kept, unadjusted.', ar: 'تم الإبقاء على توقيت الكاميرا دون تعديل.' },
    offNote: { en: 'An offset applies only once accepted. Until then the recorder’s own times are shown.', ar: 'لا يُطبَّق فرق التوقيت إلا بعد قبوله، وتُعرض حتى ذلك الحين أوقات المسجّل كما هي.' },
    lgRaw: { en: 'Camera clock, not adjusted', ar: 'توقيت الكاميرا دون تعديل' },
    lgGap: { en: 'Gap in the record', ar: 'ثغرة في السجل' },
    // digital evidence
    exTitle: { en: 'Phone extraction DX-01 within its authority', ar: 'مستخرَج الهاتف DX-01 ضمن حدود سنده' },
    exExhibit: { en: 'Exhibit', ar: 'الحرز' },
    exAcquired: { en: 'Acquired', ar: 'الاستخراج' },
    exIntegrity: { en: 'Integrity', ar: 'السلامة' },
    exMatch: { en: 'Hash match', ar: 'البصمة مطابقة' },
    exMismatch: { en: 'Hash mismatch', ar: 'البصمة غير مطابقة' },
    exInScope: { en: 'In scope', ar: 'ضمن النطاق' },
    exWithheldN: { en: '{n} withheld, counted not shown', ar: '{n} عنصراً محجوباً، تُحصى ولا تُعرض' },
    exScope: { en: 'Extraction scope', ar: 'نطاق الاستخراج' },
    exOutside: { en: 'Outside the window', ar: 'خارج النطاق الزمني' },
    exWinLabel: { en: 'Authority {id}: {from} to {to}', ar: 'السند {id}: من {from} إلى {to}' },
    exLgSuggested: { en: 'Suggested artefact', ar: 'عنصر مقترح' },
    exLgTagged: { en: 'Tagged by the examiner', ar: 'وسمه الفاحص' },
    exLgOutside: { en: 'Withheld', ar: 'محجوب' },
    exAuthority: { en: 'Legal authority', ar: 'السند القانوني' },
    exAuthId: { en: 'Authority', ar: 'السند' },
    exWindow: { en: 'Window', ar: 'النطاق الزمني' },
    exPermitted: { en: 'Permitted categories, items in scope', ar: 'الفئات المأذونة، والعناصر ضمن النطاق' },
    exWithheld: { en: 'Withheld and counted, not shown', ar: 'محجوبة ومُحصاة، دون عرض' },
    exIntegrityBox: { en: 'Acquisition and integrity', ar: 'الاستخراج والسلامة' },
    exMethod: { en: 'Method', ar: 'الطريقة' },
    exTool: { en: 'Tool', ar: 'الأداة' },
    exExaminer: { en: 'Examiner', ar: 'الفاحص' },
    exHashAcq: { en: 'Acquisition hash', ar: 'بصمة الاستخراج' },
    exHashWork: { en: 'Working copy', ar: 'نسخة العمل' },
    exCopies: { en: 'Every search runs on the verified working copy; the original is preserved.', ar: 'يجري كل بحث على نسخة العمل المتحقق منها، ويُحفظ الأصل.' },
    exAll: { en: 'All', ar: 'الكل' },
    exSuggested: { en: 'Suggested', ar: 'المقترحة' },
    colTime: { en: 'Time', ar: 'الوقت' },
    colCategory: { en: 'Category', ar: 'الفئة' },
    colArtefact: { en: 'Artefact', ar: 'العنصر' },
    colSuggested: { en: 'Suggestion', ar: 'الاقتراح' },
    exNoContent: { en: 'Content withheld', ar: 'المحتوى محجوب' },
    exSealed: { en: 'Sealed for legal review', ar: 'مختوم للمراجعة القانونية' },
    exSugTitle: { en: 'Suggested artefacts', ar: 'العناصر المقترحة' },
    exSearchAid: { en: 'A suggestion is a search aid, not an interpretation. It shows why an item may matter; the examiner decides whether it does.', ar: 'الاقتراح أداة مساعدة في البحث وليس تفسيراً، يبيّن سبب احتمال أهمية العنصر، والفاحص هو من يقرر ذلك.' },
    exDecRelevant: { en: 'Marked relevant by the examiner', ar: 'وسمه الفاحص بأنه ذو صلة' },
    exDecNot: { en: 'Marked not relevant by the examiner; it stays with the examiner', ar: 'وسمه الفاحص بأنه غير ذي صلة، ويبقى لدى الفاحص' },
    exDecLegal: { en: 'Referred for legal review by the examiner; sealed until reviewed', ar: 'أحاله الفاحص إلى المراجعة القانونية، ويبقى مختوماً حتى تتم مراجعته' },
    exGate: { en: 'Release reviewed items to the case team', ar: 'تسليم العناصر المراجَعة لفريق القضية' },
    exGateWait: { en: 'Review every suggestion first ({n} of {t} reviewed)', ar: 'يجب مراجعة كل اقتراح أولاً (تمت مراجعة {n} من {t})' },
    exGateDone: { en: 'Released by the examiner: {r} relevant items to the case team. {n} not relevant stay with the examiner; {l} sealed for legal review.', ar: 'سلّم الفاحص {r} من العناصر ذات الصلة لفريق القضية، وتبقى {n} من العناصر غير ذات الصلة لديه، و{l} مختومة للمراجعة القانونية.' },
    // CCTV
    cvTitle: { en: 'Car park cameras on one plan', ar: 'كاميرات الموقف على مخطط واحد' },
    cvWindow: { en: 'Time window', ar: 'الفترة الزمنية' },
    cvTimeline: { en: 'Detections per camera', ar: 'الرصد لكل كاميرا' },
    cvNothing: { en: 'Nothing on camera at this moment.', ar: 'لا شيء على الكاميرات في هذه اللحظة.' },
    lgReid: { en: 'Re-identification suggestion', ar: 'اقتراح إعادة تعرّف' },
    reidTitle: { en: 'Re-identification suggestions', ar: 'اقتراحات إعادة التعرّف' },
    reidNote: { en: 'Appearance-based: clothing, build, colour, vehicle shape. Not identification and not facial recognition. Similarity is a score, not a probability.', ar: 'قائمة على المظهر: الملابس والبنية واللون وشكل المركبة. وليست تحديداً للهوية ولا تعرّفاً على الوجه، ودرجة التشابه مقياس وليست احتمالاً.' },
    reidPerson: { en: 'Same person across two views?', ar: 'الشخص نفسه في مشهدين؟' },
    reidVehicle: { en: 'Same vehicle across two views?', ar: 'المركبة نفسها في مشهدين؟' },
    similarity: { en: 'Similarity', ar: 'التشابه' },
    reidOrder: { en: 'On the current clocks the second view comes first. Check the recorder offsets before deciding.', ar: 'بحسب التوقيتات الحالية يأتي المشهد الثاني أولاً، فيجب التحقق من فروق توقيت المسجّلات قبل اتخاذ القرار.' },
    reidSame: { en: 'Same', ar: 'نفسه' },
    reidNot: { en: 'Not the same', ar: 'ليس نفسه' },
    reidUnclear: { en: 'Inconclusive', ar: 'غير حاسم' },
    reidDecSame: { en: 'Analyst: treated as the same track', ar: 'المحلل: يُعامل بوصفه المسار نفسه' },
    reidDecNot: { en: 'Analyst: not the same', ar: 'المحلل: ليس المسار نفسه' },
    reidDecUnclear: { en: 'Analyst: inconclusive, images insufficient', ar: 'المحلل: غير حاسم، والصور غير كافية' },
    offTitle: { en: 'Recorder clock offsets', ar: 'فروق توقيت المسجّلات' },
    cvGate: { en: 'Release the CCTV review to the timeline', ar: 'تسليم مراجعة الكاميرات إلى الخط الزمني' },
    cvGateWait: { en: 'Decide every suggestion and offset first ({n} of {t})', ar: 'يجب البت في كل اقتراح وفرق توقيت أولاً ({n} من {t})' },
    cvGateDone: { en: 'Released by the analyst: {s} same, {x} not the same, {i} inconclusive; {o} offsets accepted. Original camera times are kept.', ar: 'سلّم المحلل المراجعة: {s} المسار نفسه، و{x} ليس نفسه، و{i} غير حاسم، مع قبول {o} من فروق التوقيت والاحتفاظ بأوقات الكاميرات الأصلية.' },
    // laboratory
    labTitle: { en: 'Laboratory findings register', ar: 'سجل نتائج المختبر' },
    labAll: { en: 'All exhibits', ar: 'جميع العينات' },
    labUpdate: { en: 'Laboratory update {n} of {t}', ar: 'تحديث المختبر {n} من {t}' },
    labNext: { en: 'Next update', ar: 'التحديث التالي' },
    labNextHint: { en: 'Showcase control: moves the case to the laboratory’s next report. Results are released by the laboratory, not by this register.', ar: 'أداة خاصة بالعرض: تنقل الحالة إلى التقرير التالي للمختبر. والمختبر هو من يعتمد النتائج، لا هذا السجل.' },
    labExhibit: { en: 'Exhibit', ar: 'العينة' },
    labStatus: { en: 'Status', ar: 'الحالة' },
    labTrace: { en: 'GC-MS trace', ar: 'مخطط GC-MS' },
    labResult: { en: 'Result', ar: 'النتيجة' },
    labRecordedCol: { en: 'Recorded', ar: 'التسجيل' },
    labHeldShort: { en: 'Not released', ar: 'لم تُعتمد بعد' },
    labHeld: { en: 'Held until validated', ar: 'محجوبة حتى الاعتماد' },
    labHeldLong: { en: 'The trace and any pattern indication are released only after the laboratory’s technical review and validation.', ar: 'لا يُتاح المخطط ولا أي مؤشر للنمط إلا بعد المراجعة الفنية للمختبر واعتماد النتيجة.' },
    labRefOnly: { en: 'Reference', ar: 'مرجع' },
    labToRecord: { en: 'To record', ar: 'بانتظار التسجيل' },
    labTraceOf: { en: 'Simplified GC-MS trace of {x}', ar: 'مخطط GC-MS مبسّط للعينة {x}' },
    rtAxis: { en: 'Retention time', ar: 'زمن الاحتجاز' },
    rtLight: { en: 'Lighter compounds', ar: 'مركّبات خفيفة' },
    rtMedium: { en: 'Medium', ar: 'متوسطة' },
    rtHeavy: { en: 'Heavier compounds', ar: 'مركّبات ثقيلة' },
    labOverlay: { en: 'Compare with', ar: 'المقارنة مع' },
    labNone: { en: 'None', ar: 'لا شيء' },
    labResultLab: { en: 'Laboratory result, validated', ar: 'نتيجة المختبر المعتمدة' },
    labPattern: { en: 'Pattern comparison', ar: 'مقارنة النمط' },
    indicationShort: { en: 'Indication', ar: 'مؤشر' },
    labHistory: { en: 'Status history', ar: 'سجل الحالة' },
    labScope: { en: 'Accreditation scope', ar: 'نطاق الاعتماد' },
    labMethod: { en: 'Method', ar: 'الطريقة' },
    labInScope: { en: 'In scope', ar: 'ضمن النطاق' },
    labOutScope: { en: 'Not in scope', ar: 'خارج النطاق' },
    labRecordTitle: { en: 'Record against the hypotheses', ar: 'التسجيل مقابل الفرضيات' },
    labRefText: { en: 'Comparison and control samples inform how debris results are read. They are not recorded against the hypotheses.', ar: 'تساعد عينات المقارنة والعينات الضابطة على قراءة نتائج المخلفات، ولا تُسجَّل مقابل الفرضيات.' },
    labNotYet: { en: 'Not yet validated. It can be recorded once the laboratory releases it.', ar: 'لم تُعتمد بعد، ويمكن تسجيلها بعد أن يعتمدها المختبر.' },
    labReason: { en: 'Reason', ar: 'السبب' },
    labReasonHint: { en: 'Why, on this finding and its comparisons', ar: 'لماذا، استناداً إلى هذه النتيجة ومقارناتها' },
    labRecord: { en: 'Record finding', ar: 'تسجيل النتيجة' },
    labRecordNeed: { en: 'Choose for every hypothesis and write a reason', ar: 'اختر لكل فرضية واكتب السبب' },
    labRecorded: { en: 'Recorded by the investigator: {list}', ar: 'سجّل المحقق: {list}' },
    labRevise: { en: 'Revise', ar: 'تعديل' },
    labRegister: { en: 'Hypothesis register', ar: 'سجل الفرضيات' },
    labPendingKey: { en: 'Not validated yet', ar: 'لم تُعتمد بعد' },
    labFuel: { en: 'Fuel is expected in a vehicle: gasoline alone does not indicate an incendiary fire. Read every result with its comparison and background samples.', ar: 'وجود الوقود متوقع في المركبة، والبنزين وحده لا يدل على حريق متعمَّد. تُقرأ كل نتيجة مع عينات المقارنة والعينات الخلفية.' },
    labGate: { en: 'Release validated findings to the hypothesis register', ar: 'إدراج النتائج المعتمدة في سجل الفرضيات' },
    labGateWait: { en: 'Record every validated debris finding first ({n} of {t})', ar: 'يجب تسجيل كل نتيجة مخلفات معتمدة أولاً ({n} من {t})' },
    labGateNone: { en: 'No debris finding is validated yet', ar: 'لم تُعتمد أي نتيجة مخلفات بعد' },
    labGateDone: { en: '{n} validated findings released by the investigator to the hypothesis register; {p} exhibits still with the laboratory stay open.', ar: 'أدرج المحقق {n} من النتائج المعتمدة في سجل الفرضيات، وتبقى {p} من العينات لدى المختبر مفتوحة.' },
    // timeline
    tlTitle: { en: 'One timeline, every source', ar: 'خط زمني واحد لكل المصادر' },
    tlWindow: { en: 'Period', ar: 'الفترة' },
    lgBand: { en: 'Uncertainty', ar: 'نطاق عدم اليقين' },
    lgConflict: { en: 'Conflict or sequence flag', ar: 'تنبيه إلى تناقض أو تسلسل' },
    tlPlan: { en: 'Positions at the cursor', ar: 'المواقع عند المؤشر الزمني' },
    tlNothing: { en: 'No event within 20 s of the cursor.', ar: 'لا أحداث خلال 20 ثانية من المؤشر الزمني.' },
    lgV7: { en: 'Vehicle V-7', ar: 'المركبة V-7' },
    lgAlarm: { en: 'Alarm active', ar: 'الإنذار مفعّل' },
    lgFire: { en: 'Smoke visible', ar: 'دخان ظاهر' },
    lgFov: { en: 'Camera with a detection', ar: 'كاميرا رصدت حدثاً' },
    tlDetail: { en: 'Selected event', ar: 'الحدث المختار' },
    tlSelect: { en: 'Select an event on the timeline to see its source and clock.', ar: 'اختر حدثاً على الخط الزمني لعرض مصدره وساعته.' },
    tlOriginal: { en: 'original', ar: 'الأصلي' },
    tlFor: { en: 'for {d}', ar: 'لمدة {d}' },
    tlSource: { en: 'Source', ar: 'المصدر' },
    tlClock: { en: 'Clock', ar: 'الساعة' },
    tlApplied: { en: 'Offset {o} accepted and applied', ar: 'تم قبول فرق التوقيت {o} وتطبيقه' },
    tlNotApplied: { en: 'Camera clock: offset not applied, so the true time is uncertain', ar: 'توقيت الكاميرا: لم يُطبَّق فرق التوقيت، فالوقت الفعلي غير مؤكد' },
    tlClocks: { en: 'Clocks and offsets', ar: 'الساعات وفروق التوقيت' },
    tlFlags: { en: 'Flags for review', ar: 'تنبيهات للمراجعة' },
    tlConflict: { en: 'Conflict', ar: 'تناقض' },
    tlGap: { en: 'Gap', ar: 'ثغرة' },
    tlPattern: { en: 'Sequence', ar: 'تسلسل' },
    tlFollow: { en: 'Follow-up', ar: 'المتابعة' },
    tlFollowed: { en: 'Chosen by the investigator: {x}', ar: 'اختيار المحقق: {x}' },
    tlGate: { en: 'Release the reviewed timeline to the case file', ar: 'تسليم الخط الزمني المراجَع إلى ملف القضية' },
    tlGateWait: { en: 'Decide every offset and flag first ({n} of {t})', ar: 'يجب البت في كل فرق توقيت وتنبيه أولاً ({n} من {t})' },
    tlGateDone: { en: 'Timeline released to the case file by the investigator: {o} offsets accepted, {f} flags with a follow-up. Original times are kept alongside adjusted ones.', ar: 'سلّم المحقق الخط الزمني إلى ملف القضية: قبول {o} من فروق التوقيت، و{f} تنبيهات حُددت متابعتها، مع الاحتفاظ بالأوقات الأصلية إلى جانب المعدَّلة.' }
  };

  return {
    schema: 'fain.domain/1', id: 'digital-forensics', version: 'FAIN_DIGITAL_FORENSICS_D1', status: 'draft', reviewed: '2026-12-06',
    case: 'df-0412', references: ['iso-27037', 'astm-e1618', 'iso-17025', 'nfpa-921'],
    challenges: CHALLENGES, evidence: EVIDENCE, useCases: USE_CASES, scenario: SCENARIO,
    outcomes: OUTCOMES, oversight: OVERSIGHT, ui: UI
  };
});
