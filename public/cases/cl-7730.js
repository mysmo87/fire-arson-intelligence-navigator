'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SYNTHETIC CASE CL-7730, TEXTILE TRADING UNIT CLAIM
   Used by domain 05, Insurance & Financial Fraud Investigation (content/insurance-fraud.js and
   demos/insurance-fraud.js). The premises are in Sector G (port and logistics) of the synthetic
   district (cases/district.js).

   Entirely synthetic: no real company, person, address, phone, policy, account or record. All
   parties are pseudonymous (Company K-1, Person P-1, Phone T-1, Insurer N-1, Broker B-2) and every
   amount is an invented round figure in AED. The picture is deliberately open: each indicator has
   a plausible innocent explanation in the records.

   The fire investigation (origin and cause) is separate and still open. The claim decision belongs
   to the insurer; any criminal referral belongs to the authorities. The case holds the facts the
   demonstrations work on:
     claims       a queue of ten synthetic fire claims with explainable flags (use case 01)
     finance      24 months of revenue, debt and overdue amounts, and dated events (use case 02)
     indicators   the fraud risk indicator set with illustrative weights (use case 03)
     network      companies, persons, addresses, phones, policies, claims and incidents, the
                  proposed links between them, and the linked history (use case 04)
   ===================================================================== */
(function (root, factory) {
  const K = factory();
  if (typeof module === 'object' && module.exports) module.exports = K;
  else { root.FAIN_CASES = root.FAIN_CASES || {}; root.FAIN_CASES[K.id] = K; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = (en, ar) => ({ en, ar });

  /* month labels for the 24-month window, October 2024 to September 2026 */
  const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const months = [];
  for (let i = 0; i < 24; i++) {
    const m = (9 + i) % 12, y = 2024 + Math.floor((9 + i) / 12);
    months.push({ id: `${y}-${String(m + 1).padStart(2, '0')}`, label: T(`${MONTHS_EN[m]} ${y}`, `${MONTHS_AR[m]} ${y}`) });
  }

  const holder = n => T(`Policyholder ${n}`, `حامل الوثيقة ${n}`);
  const company = n => T(`Company ${n}`, `الشركة ${n}`);

  return {
    schema: 'fain.case/1', id: 'cl-7730', ref: 'CL-7730', synthetic: true, domains: ['insurance-fraud'],
    title: T('Fire claim, textile trading unit G-14', 'مطالبة حريق، وحدة تجارة المنسوجات G-14'),
    summary: T('Property and business interruption claim of AED 3,000,000 after a night-time fire on 18 September 2026 at Unit G-14, a textile trading unit in Sector G of the synthetic district. Policyholder Company K-1; directors Person P-1 and Person P-2. The origin and cause investigation is still open. All details are invented for illustration.',
      'مطالبة تأمين على الممتلكات وتوقف الأعمال بقيمة 3,000,000 درهم بعد حريق ليلي في 18 سبتمبر 2026 بالوحدة G-14، وهي وحدة لتجارة المنسوجات في القطاع G من المنطقة الافتراضية. حامل الوثيقة الشركة K-1، ومديراها الشخص P-1 والشخص P-2. وما زال التحقيق في المنشأ والسبب مفتوحاً. جميع التفاصيل مُعدّة لأغراض التوضيح.'),
    location: { x: 560, y: 478, sector: 'G' },
    currency: 'AED',
    fire: { date: '2026-09-18', time: '02:40', incident: 'INC-0914', status: T('Origin and cause investigation open', 'التحقيق في المنشأ والسبب مفتوح') },

    /* the policy and the claim under review */
    policy: {
      id: 'POL-3317', insurer: T('Insurer N-1', 'شركة التأمين N-1'), since: '2021-12-01', renewed: '2025-12-01',
      broker: { from: T('Broker B-1', 'الوسيط B-1'), to: T('Broker B-2', 'الوسيط B-2'), changed: '2026-03-09' },
      sumInsured: { from: 2000000, to: 3500000, changed: '2026-05-12', endorsement: 'EN-0331-02' },
      interruption: 1200000
    },
    claim: {
      id: 'CL-7730', notified: '2026-09-19',
      heads: [
        { id: 'stock', amount: 1800000, name: T('Stock', 'المخزون') },
        { id: 'contents', amount: 300000, name: T('Fixtures and equipment', 'التجهيزات والمعدات') },
        { id: 'interruption', amount: 900000, name: T('Business interruption', 'توقف الأعمال') }
      ]
    },

    /* ------------------------------------------------------------ use case 01: suspicious claims triage */
    claims: {
      /* the flag rules: each looks at policy and claim facts only, and names the data it uses */
      flagTypes: [
        { id: 'CV', name: T('Cover increased before the loss', 'زيادة التغطية قبل الخسارة'), rule: T('Sum insured or cover increased within 180 days before the loss', 'رفع مبلغ التأمين أو التغطية خلال 180 يوماً قبل الخسارة') },
        { id: 'BR', name: T('Broker changed before the loss', 'تغيير الوسيط قبل الخسارة'), rule: T('Broker of record changed within 12 months before the loss', 'تغيير وسيط التأمين المعتمد خلال 12 شهراً قبل الخسارة') },
        { id: 'EL', name: T('Early loss', 'خسارة مبكرة'), rule: T('Loss within 90 days of the policy starting', 'وقوع الخسارة خلال 90 يوماً من بدء الوثيقة') },
        { id: 'LN', name: T('Late notification', 'تأخر الإبلاغ'), rule: T('Claim notified more than 14 days after the loss', 'الإبلاغ عن المطالبة بعد أكثر من 14 يوماً من الخسارة') },
        { id: 'PC', name: T('Previous claims linked', 'مطالبات سابقة مرتبطة'), rule: T('Two or more property claims in five years by the policyholder or a linked director', 'مطالبتان أو أكثر على الممتلكات خلال خمس سنوات من حامل الوثيقة أو مدير مرتبط به') },
        { id: 'SK', name: T('Stock differs from records', 'المخزون يخالف السجلات'), rule: T('Stock claimed exceeds the last recorded stock by more than 15%', 'المخزون المُطالَب به يتجاوز آخر مخزون مسجّل بأكثر من 15%') },
        { id: 'DM', name: T('Documents outstanding', 'مستندات لم تُقدَّم'), rule: T('Key documents requested and not received within 10 days', 'مستندات أساسية طُلبت ولم تُستلم خلال 10 أيام') }
      ],
      /* inputs the flags never use, shown with each claim */
      notUsed: [T('Nationality', 'الجنسية'), T('Area or sector', 'المنطقة أو القطاع'), T('Business type', 'نوع النشاط')],
      options: [
        { id: 'proceed', text: T('Proceed normally', 'متابعة المعالجة المعتادة') },
        { id: 'info', text: T('Request information', 'طلب معلومات إضافية') },
        { id: 'refer', text: T('Refer for investigation', 'الإحالة إلى التحقيق') }
      ],
      /* the queue, in order of notification (not ranked by flags) */
      queue: [
        { id: 'CL-7712', holder: holder('H-3'), loss: '2026-09-02', notified: '2026-09-03', amount: 85000, sector: 'A',
          type: T('Home contents, kitchen fire', 'محتويات منزل، حريق مطبخ'), trade: T('Household', 'منزلي'),
          note: T('Fire service report attached; repair estimates received.', 'تقرير الدفاع المدني مرفق، وتقديرات الإصلاح مستلمة.'), flags: [] },
        { id: 'CL-7715', holder: holder('H-9'), loss: '2026-09-05', notified: '2026-09-06', amount: 60000, sector: 'B',
          type: T('Apartment fire, contents', 'حريق شقة، المحتويات'), trade: T('Household', 'منزلي'),
          note: T('New tenancy from July 2026; policy bought with the tenancy.', 'عقد إيجار جديد منذ يوليو 2026، والوثيقة اشتُريت مع العقد.'),
          flags: [{ f: 'EL', why: T('Loss 41 days after the policy started on 26 July 2026.', 'وقعت الخسارة بعد 41 يوماً من بدء الوثيقة في 26 يوليو 2026.'), data: T('Policy record: start date; claim record: loss date', 'سجل الوثيقة: تاريخ البدء؛ سجل المطالبة: تاريخ الخسارة') }] },
        { id: 'CL-7718', holder: company('K-8'), loss: '2026-09-08', notified: '2026-09-09', amount: 410000, sector: 'F',
          type: T('Joinery workshop fire', 'حريق ورشة نجارة'), trade: T('Joinery', 'نجارة'),
          note: T('Loss adjuster appointed; site visit on 15 September.', 'عُيّن خبير تسوية الخسائر، والزيارة الميدانية في 15 سبتمبر.'),
          flags: [
            { f: 'SK', why: T('Stock claimed AED 260,000; last recorded stock AED 200,000. Difference AED 60,000 (30%).', 'المخزون المُطالَب به 260,000 درهم، وآخر مخزون مسجّل 200,000 درهم. الفرق 60,000 درهم (30%).'), data: T('Claim form; last annual accounts', 'نموذج المطالبة؛ آخر حسابات سنوية') },
            { f: 'DM', why: T('Stock records and purchase invoices requested on 12 September; not received.', 'طُلبت سجلات المخزون وفواتير الشراء في 12 سبتمبر ولم تُستلم.'), data: T('Claim file: document checklist', 'ملف المطالبة: قائمة المستندات') }] },
        { id: 'CL-7719', holder: company('K-6'), loss: '2026-08-20', notified: '2026-09-10', amount: 240000, sector: 'D',
          type: T('Restaurant kitchen fire', 'حريق مطبخ مطعم'), trade: T('Restaurant', 'مطعم'),
          note: T('Owner was abroad; travel dates supplied with the claim.', 'كان المالك خارج الدولة، وقُدّمت تواريخ السفر مع المطالبة.'),
          flags: [{ f: 'LN', why: T('Notified 21 days after the loss.', 'جرى الإبلاغ بعد 21 يوماً من الخسارة.'), data: T('Claim record: loss and notification dates', 'سجل المطالبة: تاريخا الخسارة والإبلاغ') }] },
        { id: 'CL-7721', holder: holder('H-12'), loss: '2026-09-11', notified: '2026-09-11', amount: 150000, sector: 'H',
          type: T('Villa, electrical fire', 'فيلا، حريق كهربائي'), trade: T('Household', 'منزلي'),
          note: T('Electrician’s report and photographs received.', 'استُلم تقرير الكهربائي والصور.'), flags: [] },
        { id: 'CL-7724', holder: company('K-11'), loss: '2026-09-12', notified: '2026-09-13', amount: 95000, sector: 'E',
          type: T('Retail unit fire', 'حريق وحدة تجزئة'), trade: T('Retail', 'تجزئة'),
          note: T('Both earlier claims were paid without dispute.', 'دُفعت المطالبتان السابقتان دون خلاف.'),
          flags: [{ f: 'PC', why: T('Two previous property claims in five years (2022 and 2024), both paid.', 'مطالبتان سابقتان على الممتلكات خلال خمس سنوات (2022 و2024)، ودُفعت كلتاهما.'), data: T('Cross-insurer claims register', 'سجل المطالبات المشترك بين شركات التأمين') }] },
        { id: 'CL-7727', holder: company('K-14'), loss: '2026-09-16', notified: '2026-09-16', amount: 1200000, sector: 'G',
          type: T('Warehouse fire, stock', 'حريق مستودع، المخزون'), trade: T('Logistics', 'خدمات لوجستية'),
          note: T('Lease of a larger unit signed in June 2026; copy on file.', 'وُقّع عقد إيجار وحدة أكبر في يونيو 2026، والنسخة في الملف.'),
          flags: [{ f: 'CV', why: T('Sum insured raised from AED 800,000 to AED 1,500,000 at renewal on 1 July 2026, 77 days before the loss.', 'رُفع مبلغ التأمين من 800,000 إلى 1,500,000 درهم عند التجديد في 1 يوليو 2026، قبل الخسارة بـ77 يوماً.'), data: T('Policy history: renewal schedule', 'سجل الوثيقة: جدول التجديد') }] },
        { id: 'CL-7730', holder: company('K-1'), loss: '2026-09-18', notified: '2026-09-19', amount: 3000000, sector: 'G', focus: true,
          type: T('Textile trading unit: stock, contents and business interruption', 'وحدة تجارة منسوجات: المخزون والتجهيزات وتوقف الأعمال'), trade: T('Textile trading', 'تجارة المنسوجات'),
          note: T('Fire at Unit G-14 at 02:40; origin and cause investigation open.', 'حريق في الوحدة G-14 عند 02:40، والتحقيق في المنشأ والسبب مفتوح.'),
          flags: [
            { f: 'CV', why: T('Sum insured raised from AED 2,000,000 to AED 3,500,000 on 12 May 2026, 129 days before the loss.', 'رُفع مبلغ التأمين من 2,000,000 إلى 3,500,000 درهم في 12 مايو 2026، قبل الخسارة بـ129 يوماً.'), data: T('Policy history: endorsement EN-0331-02', 'سجل الوثيقة: الملحق EN-0331-02') },
            { f: 'BR', why: T('Broker of record changed from Broker B-1 to Broker B-2 on 9 March 2026, 193 days before the loss.', 'تغيّر وسيط التأمين المعتمد من الوسيط B-1 إلى الوسيط B-2 في 9 مارس 2026، قبل الخسارة بـ193 يوماً.'), data: T('Policy record: broker letter BR-0213', 'سجل الوثيقة: خطاب الوسيط BR-0213') },
            { f: 'PC', why: T('A director, Person P-1, matches a former director of Company K-3 (fire claim, 2023) and of Company K-2 (water damage claim, 2022). The match is still to be confirmed in the network review.', 'يطابق أحد المديرين، الشخص P-1، مديراً سابقاً للشركة K-3 (مطالبة حريق، 2023) والشركة K-2 (مطالبة أضرار مياه، 2022). ولم تُؤكَّد المطابقة بعد في مراجعة الشبكة.'), data: T('Cross-insurer claims register; company register', 'سجل المطالبات المشترك بين شركات التأمين؛ سجل الشركات') },
            { f: 'SK', why: T('Stock claimed AED 1,800,000; last recorded stock AED 1,100,000 plus recorded purchases of AED 400,000. Difference AED 300,000 (20%).', 'المخزون المُطالَب به 1,800,000 درهم، وآخر مخزون مسجّل 1,100,000 درهم إضافة إلى مشتريات مسجّلة بقيمة 400,000 درهم. الفرق 300,000 درهم (20%).'), data: T('Claim form; management accounts (June stock count); supplier invoices', 'نموذج المطالبة؛ حسابات الإدارة (جرد يونيو)؛ فواتير الموردين') }] },
        { id: 'CL-7731', holder: holder('H-18'), loss: '2026-09-20', notified: '2026-09-21', amount: 45000, sector: 'B',
          type: T('Apartment fire, contents', 'حريق شقة، المحتويات'), trade: T('Household', 'منزلي'),
          note: T('Building management incident report attached.', 'تقرير إدارة المبنى عن الحادث مرفق.'), flags: [] },
        { id: 'CL-7736', holder: holder('H-15'), loss: '2026-09-14', notified: '2026-10-02', amount: 70000, sector: 'C',
          type: T('Vehicle fire', 'حريق مركبة'), trade: T('Private motor', 'مركبة خاصة'),
          note: T('Vehicle bought in July 2026; owner reports being in hospital after the loss.', 'اشتُريت المركبة في يوليو 2026، ويفيد المالك بأنه كان في المستشفى بعد الخسارة.'),
          flags: [
            { f: 'EL', why: T('Loss 58 days after the policy started on 18 July 2026.', 'وقعت الخسارة بعد 58 يوماً من بدء الوثيقة في 18 يوليو 2026.'), data: T('Policy record: start date', 'سجل الوثيقة: تاريخ البدء') },
            { f: 'LN', why: T('Notified 18 days after the loss.', 'جرى الإبلاغ بعد 18 يوماً من الخسارة.'), data: T('Claim record: loss and notification dates', 'سجل المطالبة: تاريخا الخسارة والإبلاغ') }] }
      ]
    },

    /* ------------------------------------------------------------ use case 02: financial motive analysis
       Monthly values in AED thousands, October 2024 to September 2026 (index 0 to 23).
       revenue: invoiced sales (September 2026 is a part month, to the fire); debt: borrowing
       outstanding; overdue: rent and loan instalments past due. */
    finance: {
      months,
      unit: 'AED k',
      series: [
        { id: 'revenue', name: T('Revenue', 'الإيرادات'), values: [560, 640, 700, 620, 580, 640, 520, 500, 430, 380, 400, 460, 480, 540, 580, 480, 470, 520, 380, 360, 300, 260, 280, 120] },
        { id: 'debt', name: T('Borrowing outstanding', 'القروض القائمة'), values: [200, 200, 200, 1200, 1180, 1160, 1140, 1120, 1100, 1080, 1060, 1040, 1020, 1000, 980, 960, 960, 960, 960, 960, 960, 960, 960, 960] },
        { id: 'overdue', name: T('Overdue rent and instalments', 'الإيجار والأقساط المتأخرة'), values: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 40, 100, 160, 140, 160, 140, 160, 220] }
      ],
      /* the fire and the claim: an anchor on the timeline, not an event to assess */
      anchor: { month: 23, date: T('18 to 19 September 2026', '18 إلى 19 سبتمبر 2026'), title: T('Fire at Unit G-14; claim of AED 3,000,000 notified the next day', 'حريق في الوحدة G-14، والإبلاغ عن مطالبة بقيمة 3,000,000 درهم في اليوم التالي'), record: 'INC-0914 · CL-7730' },
      events: [
        { id: 'loan', month: 3, date: T('January 2025', 'يناير 2025'), record: 'BK-1102',
          title: T('Business loan of AED 1,000,000 drawn', 'سحب قرض تجاري بقيمة 1,000,000 درهم'),
          source: T('Bank facility letter (financial records)', 'خطاب التسهيل المصرفي (السجلات المالية)'),
          relevance: T('Adds fixed repayments of about AED 20,000 a month; context for the later arrears.', 'يضيف أقساطاً ثابتة بنحو 20,000 درهم شهرياً، وهو سياق للمتأخرات اللاحقة.'),
          innocent: [T('Drawn to fund stock for the 2025 season, as stated in the facility application', 'سُحب لتمويل مخزون موسم 2025، كما ورد في طلب التسهيل'), T('Borrowing to buy seasonal stock is normal practice in the trade', 'الاقتراض لشراء مخزون موسمي ممارسة معتادة في هذا النشاط')] },
        { id: 'expansion', month: 13, date: T('November 2025', 'نوفمبر 2025'), record: 'LL-0447',
          title: T('Expansion plan for adjoining Unit G-15 submitted to the landlord', 'تقديم خطة توسعة إلى المالك لضم الوحدة المجاورة G-15'),
          source: T('Landlord correspondence and board minutes (premises records)', 'مراسلات المالك ومحضر مجلس الإدارة (سجلات المنشأة)'),
          relevance: T('A documented reason, recorded before the policy change, for a higher sum insured.', 'سبب موثّق، سُجّل قبل تعديل الوثيقة، لرفع مبلغ التأمين.'),
          innocent: [T('The plan is itself a possible explanation for the later increase in cover', 'الخطة بحد ذاتها تفسير محتمل للزيادة اللاحقة في التغطية'), T('Check whether the plan was approved, funded and progressed', 'التحقق مما إذا كانت الخطة قد اعتُمدت ومُوّلت وتقدّم تنفيذها')] },
        { id: 'rent', month: 16, date: T('February 2026', 'فبراير 2026'), record: 'LL-0452',
          title: T('Rent arrears begin', 'بدء متأخرات الإيجار'),
          source: T('Landlord ledger (financial records)', 'دفتر حسابات المالك (السجلات المالية)'),
          relevance: T('Arrears reach AED 120,000 by April and a landlord notice is issued.', 'تبلغ المتأخرات 120,000 درهم بحلول أبريل، ويصدر إنذار من المالك.'),
          innocent: [T('Rent withheld during a dispute over the expansion unit, according to the policyholder’s statement', 'حُجب الإيجار خلال خلاف على وحدة التوسعة، وفق إفادة حامل الوثيقة'), T('Part of the arrears was settled in July 2026', 'سُدّد جزء من المتأخرات في يوليو 2026')] },
        { id: 'broker', month: 17, date: T('March 2026', 'مارس 2026'), record: 'BR-0213',
          title: T('Change of broker, Broker B-1 to Broker B-2', 'تغيير الوسيط من الوسيط B-1 إلى الوسيط B-2'),
          source: T('Policy record and broker of record letter (insurance records)', 'سجل الوثيقة وخطاب تعيين الوسيط (سجلات التأمين)'),
          relevance: T('A new broker shortly before a loss is a common indicator.', 'تعيين وسيط جديد قبل الخسارة بفترة قصيرة مؤشر شائع.'),
          innocent: [T('Broker B-1 closed its commercial lines team; several of its clients moved in the same quarter', 'أغلق الوسيط B-1 قسم التأمين التجاري، وانتقل عدد من عملائه في الربع نفسه'), T('Check the date and reason in the broker’s file', 'التحقق من التاريخ والسبب في ملف الوسيط')] },
        { id: 'arrears', month: 18, date: T('April 2026', 'أبريل 2026'), record: 'BK-1187',
          title: T('Loan instalments 60 days in arrears', 'أقساط القرض متأخرة 60 يوماً'),
          source: T('Bank letter (financial records)', 'خطاب البنك (السجلات المالية)'),
          relevance: T('Repayment difficulty in the months before the fire.', 'صعوبة في السداد خلال الأشهر السابقة للحريق.'),
          innocent: [T('A restructuring request was under discussion with the bank (letter BK-1190, June 2026)', 'كان طلب إعادة جدولة قيد النقاش مع البنك (الخطاب BK-1190، يونيو 2026)'), T('Arrears are common in seasonal trades between peaks', 'المتأخرات شائعة في الأنشطة الموسمية بين فترات الذروة')] },
        { id: 'sum', month: 19, date: T('May 2026', 'مايو 2026'), record: 'EN-0331-02',
          title: T('Sum insured raised from AED 2,000,000 to AED 3,500,000', 'رفع مبلغ التأمين من 2,000,000 إلى 3,500,000 درهم'),
          source: T('Policy endorsement (insurance records)', 'ملحق الوثيقة (سجلات التأمين)'),
          relevance: T('Higher cover four months before a loss is a common indicator.', 'زيادة التغطية قبل الخسارة بأربعة أشهر مؤشر شائع.'),
          innocent: [T('The expansion plan (November 2025) and the stock build-up for the autumn season, both documented before the endorsement', 'خطة التوسعة (نوفمبر 2025) وزيادة المخزون لموسم الخريف، وكلتاهما موثّقة قبل الملحق'), T('Under-insurance found at renewal is often corrected mid-term', 'كثيراً ما يُصحَّح نقص التأمين المكتشف عند التجديد خلال مدة الوثيقة')] },
        { id: 'decline', month: 20, date: T('June 2026', 'يونيو 2026'), record: 'MA-Q2-26',
          title: T('Revenue for April to June about 30% below the same months of 2025', 'إيرادات أبريل إلى يونيو أقل بنحو 30% من الأشهر نفسها في 2025'),
          source: T('Management accounts and VAT returns (financial records)', 'حسابات الإدارة والإقرارات الضريبية (السجلات المالية)'),
          relevance: T('A sustained fall in trade may indicate financial pressure.', 'قد يدل التراجع المستمر في النشاط على ضغط مالي.'),
          innocent: [T('A summer trough appears in both years', 'يظهر انخفاض صيفي في كلا العامين'), T('Loss of a major customer, Company K-7, reported in the accounts', 'خسارة عميل رئيسي، الشركة K-7، وفق ما ورد في الحسابات')] },
        { id: 'stock', month: 21, date: T('July 2026', 'يوليو 2026'), record: T('INV-5521 to INV-5528', 'من INV-5521 إلى INV-5528'),
          title: T('Stock purchases of AED 400,000', 'مشتريات مخزون بقيمة 400,000 درهم'),
          source: T('Supplier invoices (financial records)', 'فواتير الموردين (السجلات المالية)'),
          relevance: T('Supports the stock level claimed, if the goods were delivered.', 'يدعم مستوى المخزون المُطالَب به، إن كانت البضائع قد سُلّمت.'),
          innocent: [T('Normal seasonal buying before the autumn trade', 'شراء موسمي معتاد قبل موسم الخريف'), T('Delivery notes and supplier statements to check', 'يلزم التحقق من إشعارات التسليم وكشوف الموردين')] }
      ],
      marks: [
        { id: 'relevant', text: T('Relevant', 'ذو صلة') },
        { id: 'explained', text: T('Explained', 'له تفسير') },
        { id: 'none', text: T('Not relevant', 'غير ذي صلة') }
      ]
    },

    /* ------------------------------------------------------------ use case 03: fraud risk indicators
       Weights are illustrative, for this showcase only. The investigator sets every status. */
    indicators: {
      groups: [
        { id: 'policy', name: T('Policy', 'الوثيقة') },
        { id: 'financial', name: T('Financial', 'مالي') },
        { id: 'claim', name: T('Claim', 'المطالبة') },
        { id: 'incident', name: T('Incident', 'الحادث') }
      ],
      statuses: [
        { id: 'present', text: T('Present', 'قائم') },
        { id: 'absent', text: T('Absent', 'غير قائم') },
        { id: 'unknown', text: T('Unknown', 'غير معروف') }
      ],
      items: [
        { id: 'sum-raised', group: 'policy', weight: 3,
          title: T('Sum insured raised shortly before the loss', 'رفع مبلغ التأمين قبل الخسارة بفترة قصيرة'),
          records: T('Raised from AED 2,000,000 to AED 3,500,000 on 12 May 2026, 129 days before the fire.', 'رُفع من 2,000,000 إلى 3,500,000 درهم في 12 مايو 2026، قبل الحريق بـ129 يوماً.'),
          innocent: T('The expansion plan for Unit G-15 (November 2025) and the seasonal stock build-up, both documented before the endorsement.', 'خطة التوسعة لضم الوحدة G-15 (نوفمبر 2025) وزيادة المخزون الموسمية، وكلتاهما موثّقة قبل الملحق.'),
          sources: 'EN-0331-02 · LL-0447' },
        { id: 'broker', group: 'policy', weight: 1,
          title: T('Change of broker in the year before the loss', 'تغيير الوسيط خلال العام السابق للخسارة'),
          records: T('Broker B-1 to Broker B-2 on 9 March 2026.', 'من الوسيط B-1 إلى الوسيط B-2 في 9 مارس 2026.'),
          innocent: T('Broker B-1 closed its commercial lines team; several of its clients moved in the same quarter.', 'أغلق الوسيط B-1 قسم التأمين التجاري، وانتقل عدد من عملائه في الربع نفسه.'),
          sources: 'BR-0213' },
        { id: 'early', group: 'policy', weight: 2,
          title: T('Loss soon after inception or renewal', 'وقوع الخسارة بعد بدء الوثيقة أو تجديدها بفترة قصيرة'),
          records: T('Policy in force since December 2021, last renewed on 1 December 2025: the loss came 291 days after renewal.', 'الوثيقة سارية منذ ديسمبر 2021 وجُدّدت آخر مرة في 1 ديسمبر 2025، ووقعت الخسارة بعد 291 يوماً من التجديد.'),
          innocent: T('A long-standing policy; nothing in the dates calls for an explanation.', 'وثيقة قائمة منذ مدة طويلة، ولا شيء في التواريخ يستدعي تفسيراً.'),
          sources: 'POL-3317' },
        { id: 'arrears', group: 'financial', weight: 2,
          title: T('Arrears on rent or loans', 'متأخرات في الإيجار أو القروض'),
          records: T('Rent arrears from February 2026; loan instalments 60 days in arrears from April 2026; AED 220,000 overdue in September.', 'متأخرات إيجار منذ فبراير 2026، وأقساط قرض متأخرة 60 يوماً منذ أبريل 2026، و220,000 درهم مستحقة في سبتمبر.'),
          innocent: T('Rent withheld during a dispute over the expansion unit; a restructuring request with the bank in June 2026.', 'حُجب الإيجار خلال خلاف على وحدة التوسعة، وقُدّم طلب إعادة جدولة إلى البنك في يونيو 2026.'),
          sources: 'LL-0452 · BK-1187 · BK-1190' },
        { id: 'revenue', group: 'financial', weight: 1,
          title: T('Sustained fall in revenue', 'تراجع مستمر في الإيرادات'),
          records: T('Revenue for April to June 2026 about 30% below the same months of 2025.', 'إيرادات أبريل إلى يونيو 2026 أقل بنحو 30% من الأشهر نفسها في 2025.'),
          innocent: T('A summer trough in both years, and the loss of a major customer, Company K-7.', 'انخفاض صيفي في كلا العامين، وخسارة عميل رئيسي هو الشركة K-7.'),
          sources: 'MA-Q2-26' },
        { id: 'over', group: 'financial', weight: 2,
          title: T('Sum insured well above recorded asset values', 'مبلغ التأمين أعلى بكثير من قيمة الأصول المسجّلة'),
          records: T('Sum insured AED 3,500,000 against recorded stock and contents of about AED 1,800,000 at the end of July.', 'مبلغ التأمين 3,500,000 درهم مقابل مخزون وتجهيزات مسجّلة بنحو 1,800,000 درهم في نهاية يوليو.'),
          innocent: T('Cover sized for the planned expansion and the peak-season stock level.', 'التغطية محددة على أساس التوسعة المخططة ومستوى المخزون في موسم الذروة.'),
          sources: 'EN-0331-02 · MA-Q2-26' },
        { id: 'stock', group: 'claim', weight: 3,
          title: T('Stock claimed differs from recorded stock', 'المخزون المُطالَب به يخالف المخزون المسجّل'),
          records: T('Claimed AED 1,800,000; recorded AED 1,500,000 (June count plus July purchases). Difference AED 300,000 (20%).', 'المُطالَب به 1,800,000 درهم، والمسجّل 1,500,000 درهم (جرد يونيو مع مشتريات يوليو). الفرق 300,000 درهم (20%).'),
          innocent: T('August deliveries of about AED 300,000 appear on a supplier statement but were not yet booked; delivery notes to check.', 'تظهر توريدات أغسطس بنحو 300,000 درهم في كشف أحد الموردين ولم تُقيَّد بعد، ويلزم التحقق من إشعارات التسليم.'),
          sources: T('CL-7730 · INV-5521 to INV-5528', 'CL-7730 · من INV-5521 إلى INV-5528') },
        { id: 'records', group: 'claim', weight: 2,
          title: T('Business records lost or not supplied', 'فقدان السجلات التجارية أو عدم تقديمها'),
          records: T('The stock ledger was on a computer destroyed in the fire. Backups requested from the accountant on 25 September; not yet received.', 'كان دفتر المخزون على حاسوب تلف في الحريق، وطُلبت النسخ الاحتياطية من المحاسب في 25 سبتمبر ولم تُستلم بعد.'),
          innocent: T('Records are often lost in fires, and the accountant keeps monthly backups.', 'كثيراً ما تُفقد السجلات في الحرائق، ويحتفظ المحاسب بنسخ احتياطية شهرية.'),
          sources: T('CL-7730 claim file', 'ملف المطالبة CL-7730') },
        { id: 'prior', group: 'incident', weight: 2,
          title: T('Previous fire linked to the policyholder or a director', 'حريق سابق مرتبط بحامل الوثيقة أو أحد المديرين'),
          records: T('A small fire at Unit F-07 in March 2023, occupied by Company K-3, where Person P-1 was a director. Classified accidental (electrical) by the fire investigation; the claim was paid.', 'حريق صغير في الوحدة F-07 في مارس 2023، تشغلها الشركة K-3 التي كان الشخص P-1 أحد مديريها. صنّفه التحقيق عرضياً (كهربائي)، ودُفعت المطالبة.'),
          innocent: T('The earlier fire was classified accidental, and the link rests on a registry match still to be confirmed.', 'صُنّف الحريق السابق عرضياً، ويقوم الربط على مطابقة في السجل لم تُؤكَّد بعد.'),
          sources: 'INC-0518 · CLM-4410' },
        { id: 'cause', group: 'incident', weight: 3,
          title: T('Origin and cause classified as incendiary', 'تصنيف المنشأ والسبب على أنه متعمَّد'),
          records: T('The origin and cause investigation (NFPA 921) is open; there is no classification yet.', 'التحقيق في المنشأ والسبب (NFPA 921) مفتوح، ولا يوجد تصنيف بعد.'),
          innocent: T('An accidental or undetermined classification would make this indicator absent. Only the fire investigator classifies the cause.', 'التصنيف العرضي أو غير المحدد يجعل هذا المؤشر غير قائم، والمحقق في الحريق وحده من يصنّف السبب.'),
          sources: 'INC-0914' },
        { id: 'removal', group: 'incident', weight: 3,
          title: T('Stock or records removed before the fire', 'نقل المخزون أو السجلات قبل الحريق'),
          records: T('No information either way. Staff statements say the unit was locked at 21:00; there is no site CCTV.', 'لا توجد معلومات في أي اتجاه. تفيد إفادات العاملين بأن الوحدة أُغلقت عند 21:00، ولا توجد كاميرات في الموقع.'),
          innocent: T('Absence of evidence is not evidence of removal.', 'غياب الدليل ليس دليلاً على النقل.'),
          sources: T('Statements ST-01 to ST-03', 'الإفادات من ST-01 إلى ST-03') }
      ],
      referral: [
        { id: 'none', text: T('No referral', 'لا إحالة') },
        { id: 'enquiries', text: T('Further enquiries', 'إجراء استفسارات إضافية') },
        { id: 'refer', text: T('Refer to the fire investigation team and the authorities', 'الإحالة إلى فريق التحقيق في الحرائق والجهات المختصة') }
      ]
    },

    /* ------------------------------------------------------------ use case 04: entities and historical incidents
       Link chart in a 760 × 440 box (not mirrored in Arabic). Context links are facts of the case
       file; proposed links come from registry, policy and claims records and need confirmation.
       up: true draws the node label above the node, where its links arrive from below. */
    network: {
      box: { w: 760, h: 440 },
      types: {
        company: T('Company', 'شركة'), person: T('Person', 'شخص'), address: T('Address', 'عنوان'), phone: T('Phone', 'هاتف'),
        policy: T('Policy', 'وثيقة تأمين'), claim: T('Claim', 'مطالبة'), incident: T('Incident', 'حادث')
      },
      nodes: [
        { id: 'pol', type: 'policy', x: 110, y: 75, up: true, label: T('POL-3317', 'الوثيقة POL-3317'), detail: T('Property and business interruption policy with Insurer N-1, since December 2021.', 'وثيقة تأمين على الممتلكات وتوقف الأعمال لدى شركة التأمين N-1، منذ ديسمبر 2021.') },
        { id: 'c0', type: 'claim', x: 80, y: 200, label: T('CL-7730', 'المطالبة CL-7730'), detail: T('The claim under review: AED 3,000,000, notified on 19 September 2026.', 'المطالبة قيد المراجعة: 3,000,000 درهم، أُبلغ عنها في 19 سبتمبر 2026.') },
        { id: 'i0', type: 'incident', x: 110, y: 340, label: T('INC-0914', 'الحادث INC-0914'), detail: T('The fire at Unit G-14 on 18 September 2026. Origin and cause investigation open.', 'الحريق في الوحدة G-14 في 18 سبتمبر 2026. والتحقيق في المنشأ والسبب مفتوح.') },
        { id: 'k1', type: 'company', x: 250, y: 200, label: T('Company K-1', 'الشركة K-1'), detail: T('The policyholder: textile trading, incorporated 2021. Directors Person P-1 and Person P-2.', 'حامل الوثيقة: تجارة منسوجات، تأسست عام 2021. ومديراها الشخص P-1 والشخص P-2.') },
        { id: 'a1', type: 'address', x: 250, y: 360, label: T('Unit G-14', 'الوحدة G-14'), detail: T('Trading premises, Harbour Road, Sector G. Leased by Company K-1 since 2021.', 'مقر النشاط، طريق الميناء، القطاع G. تستأجره الشركة K-1 منذ 2021.') },
        { id: 'a2', type: 'address', x: 340, y: 75, up: true, label: T('Office 3, Market Street', 'المكتب 3، شارع السوق'), detail: T('Registered office of Company K-1, Market Street, Sector D. A shared business centre.', 'العنوان المسجّل للشركة K-1، شارع السوق، القطاع D. مركز أعمال مشترك.') },
        { id: 't1', type: 'phone', x: 450, y: 170, label: T('Phone T-1', 'الهاتف T-1'), detail: T('Landline given on the policy proposal of Company K-1.', 'هاتف ثابت مذكور في طلب التأمين للشركة K-1.') },
        { id: 'p1', type: 'person', x: 430, y: 290, label: T('Person P-1', 'الشخص P-1'), detail: T('Director and 60% shareholder of Company K-1.', 'مدير ومالك 60% من حصص الشركة K-1.') },
        { id: 'p2', type: 'person', x: 330, y: 395, label: T('Person P-2', 'الشخص P-2'), detail: T('Director and 40% shareholder of Company K-1.', 'مدير ومالك 40% من حصص الشركة K-1.') },
        { id: 'k2', type: 'company', x: 580, y: 90, up: true, label: T('Company K-2', 'الشركة K-2'), detail: T('General trading, dissolved by voluntary strike-off in February 2024.', 'تجارة عامة، شُطبت طوعياً من السجل في فبراير 2024.') },
        { id: 'c2', type: 'claim', x: 700, y: 60, label: T('CLM-2965', 'المطالبة CLM-2965'), detail: T('Water damage claim by Company K-2 in July 2022, AED 40,000. Paid.', 'مطالبة أضرار مياه من الشركة K-2 في يوليو 2022، بقيمة 40,000 درهم. دُفعت.') },
        { id: 'k3', type: 'company', x: 555, y: 318, label: T('Company K-3', 'الشركة K-3'), detail: T('Garment wholesale, active. Occupied Unit F-07 until 2023.', 'تجارة ملابس بالجملة، قائمة. شغلت الوحدة F-07 حتى 2023.') },
        { id: 'a3', type: 'address', x: 710, y: 210, up: true, label: T('Unit F-07', 'الوحدة F-07'), detail: T('Industrial unit on Industrial Road, Sector F.', 'وحدة صناعية على الطريق الصناعي، القطاع F.') },
        { id: 'i1', type: 'incident', x: 710, y: 315, up: true, label: T('INC-0518', 'الحادث INC-0518'), detail: T('Small fire at Unit F-07 on 11 March 2023. Classified accidental (electrical).', 'حريق صغير في الوحدة F-07 في 11 مارس 2023. صُنّف عرضياً (كهربائي).') },
        { id: 'c1', type: 'claim', x: 690, y: 385, label: T('CLM-4410', 'المطالبة CLM-4410'), detail: T('Stock claim by Company K-3 after INC-0518, AED 180,000. Paid after loss adjuster review.', 'مطالبة مخزون من الشركة K-3 بعد الحادث INC-0518، بقيمة 180,000 درهم. دُفعت بعد مراجعة خبير التسوية.') }
      ],
      links: [
        { id: 'x1', a: 'c0', b: 'pol', status: 'context', rel: T('Claim under the policy', 'مطالبة بموجب الوثيقة') },
        { id: 'x2', a: 'pol', b: 'k1', status: 'context', rel: T('Policyholder', 'حامل الوثيقة') },
        { id: 'x3', a: 'c0', b: 'k1', status: 'context', rel: T('Claimant', 'مقدّم المطالبة') },
        { id: 'x4', a: 'c0', b: 'i0', status: 'context', rel: T('Claim for this fire', 'مطالبة عن هذا الحريق') },
        { id: 'x5', a: 'i0', b: 'a1', status: 'context', rel: T('Fire at the premises', 'حريق في المقر') },
        { id: 'x6', a: 'k1', b: 'a1', status: 'context', rel: T('Trading premises (lease)', 'مقر النشاط (عقد إيجار)') },
        { id: 'x7', a: 'k1', b: 'a2', status: 'context', rel: T('Registered office', 'العنوان المسجّل') },
        { id: 'x8', a: 'k1', b: 't1', status: 'context', rel: T('Phone on the proposal', 'الهاتف في طلب التأمين') },
        { id: 'x9', a: 'k1', b: 'p1', status: 'context', rel: T('Director', 'مدير') },
        { id: 'x10', a: 'k1', b: 'p2', status: 'context', rel: T('Director', 'مدير') },
        { id: 'x11', a: 'i1', b: 'a3', status: 'context', rel: T('Fire at the unit', 'حريق في الوحدة') },
        { id: 'L1', a: 'p1', b: 'k2', status: 'proposed', level: 'exact',
          rel: T('Former director of Company K-2, 2019 to 2024', 'مدير سابق للشركة K-2، من 2019 إلى 2024'),
          basis: T('Company register extract RX-5120, taken 22 September 2026', 'مستخرج سجل الشركات RX-5120، بتاريخ 22 سبتمبر 2026'),
          match: T('Exact match on the identity number in both register entries', 'تطابق تام في رقم الهوية بين قيدَي السجل') },
        { id: 'L2', a: 'k2', b: 'a2', status: 'proposed', level: 'exact',
          rel: T('Registered office of Company K-2 until 2024', 'العنوان المسجّل للشركة K-2 حتى 2024'),
          basis: T('Company register extract RX-5121', 'مستخرج سجل الشركات RX-5121'),
          match: T('Normalised address match; a business centre with about 40 registered companies', 'تطابق العنوان بعد توحيد صيغته، وهو مركز أعمال مسجّل فيه نحو 40 شركة') },
        { id: 'L3', a: 'k2', b: 't1', status: 'proposed', level: 'exact',
          rel: T('Phone given on Company K-2’s 2022 claim form', 'الهاتف المذكور في نموذج مطالبة الشركة K-2 لعام 2022'),
          basis: T('Cross-insurer claims register, entry for CLM-2965', 'سجل المطالبات المشترك بين شركات التأمين، قيد المطالبة CLM-2965'),
          match: T('Exact match on the phone number', 'تطابق تام في رقم الهاتف') },
        { id: 'L4', a: 'k2', b: 'c2', status: 'proposed', level: 'exact',
          rel: T('Claimant of CLM-2965, water damage, 2022', 'مقدّم المطالبة CLM-2965، أضرار مياه، 2022'),
          basis: T('Cross-insurer claims register', 'سجل المطالبات المشترك بين شركات التأمين'),
          match: T('Exact match on the company registration number', 'تطابق تام في رقم السجل التجاري') },
        { id: 'L5', a: 'p1', b: 'k3', status: 'proposed', level: 'exact',
          rel: T('Former director of Company K-3, 2021 to 2023', 'مدير سابق للشركة K-3، من 2021 إلى 2023'),
          basis: T('Company register extract RX-5124', 'مستخرج سجل الشركات RX-5124'),
          match: T('Exact match on the identity number', 'تطابق تام في رقم الهوية') },
        { id: 'L6', a: 'k3', b: 'a3', status: 'proposed', level: 'exact',
          rel: T('Occupier of Unit F-07 until 2023', 'شاغل الوحدة F-07 حتى 2023'),
          basis: T('Lease copy in the claim file of CLM-4410', 'نسخة عقد الإيجار في ملف المطالبة CLM-4410'),
          match: T('Exact match on the lease parties and the unit', 'تطابق تام في أطراف العقد والوحدة') },
        { id: 'L7', a: 'k3', b: 'c1', status: 'proposed', level: 'exact',
          rel: T('Claimant of CLM-4410, stock, 2023', 'مقدّم المطالبة CLM-4410، المخزون، 2023'),
          basis: T('Cross-insurer claims register', 'سجل المطالبات المشترك بين شركات التأمين'),
          match: T('Exact match on the company registration number', 'تطابق تام في رقم السجل التجاري') },
        { id: 'L8', a: 'c1', b: 'i1', status: 'proposed', level: 'exact',
          rel: T('Claim for the fire INC-0518', 'مطالبة عن الحريق INC-0518'),
          basis: T('Fire incident records and the claim file', 'سجلات حوادث الحريق وملف المطالبة'),
          match: T('Match on the date and the address', 'تطابق في التاريخ والعنوان') },
        { id: 'L9', a: 'p2', b: 'k3', status: 'proposed', level: 'partial',
          rel: T('Possible shareholder of Company K-3', 'مساهمة محتملة في الشركة K-3'),
          basis: T('Company register extract RX-5124, shareholder list', 'مستخرج سجل الشركات RX-5124، قائمة المساهمين'),
          match: T('Partial: similar name in another transliteration; the date of birth differs by one year', 'تطابق جزئي: اسم مشابه بكتابة لاتينية مختلفة، وتاريخ الميلاد يختلف بسنة واحدة') }
      ],
      /* history linked to the network; a history item is connected when every link on one of its paths is confirmed */
      history: [
        { id: 'h0', node: 'i0', date: '2026-09', kind: 'incident', paths: [[]],
          title: T('INC-0914 and CL-7730: fire at Unit G-14 and the claim', 'INC-0914 وCL-7730: الحريق في الوحدة G-14 والمطالبة'),
          outcome: T('Origin and cause investigation open; claim under assessment by the insurer', 'التحقيق في المنشأ والسبب مفتوح، والمطالبة قيد التقييم لدى شركة التأمين') },
        { id: 'h1', node: 'k2', date: '2024-02', kind: 'registry', paths: [['L1'], ['L2'], ['L3']],
          title: T('Company K-2 dissolved by voluntary strike-off', 'شطب الشركة K-2 طوعياً من السجل'),
          outcome: T('No outstanding liabilities recorded', 'لا التزامات قائمة مسجّلة') },
        { id: 'h2', node: 'i1', date: '2023-03', kind: 'incident', paths: [['L5', 'L6'], ['L5', 'L7', 'L8']],
          title: T('INC-0518: small fire at Unit F-07, Industrial Road', 'INC-0518: حريق صغير في الوحدة F-07، الطريق الصناعي'),
          outcome: T('Classified accidental (electrical) by the fire investigation; closed', 'صنّفه التحقيق عرضياً (كهربائي)، وأُغلق') },
        { id: 'h3', node: 'c1', date: '2023-04', kind: 'claim', paths: [['L5', 'L7']],
          title: T('CLM-4410: Company K-3 stock claim, AED 180,000', 'CLM-4410: مطالبة مخزون للشركة K-3، بقيمة 180,000 درهم'),
          outcome: T('Paid in full after loss adjuster review', 'دُفعت كاملة بعد مراجعة خبير التسوية') },
        { id: 'h4', node: 'c2', date: '2022-07', kind: 'claim', paths: [['L1', 'L4'], ['L2', 'L4'], ['L3', 'L4']],
          title: T('CLM-2965: Company K-2 water damage claim, AED 40,000', 'CLM-2965: مطالبة أضرار مياه للشركة K-2، بقيمة 40,000 درهم'),
          outcome: T('Paid', 'دُفعت') }
      ],
      kinds: { incident: T('Incident', 'حادث'), claim: T('Claim', 'مطالبة'), registry: T('Register', 'السجل') }
    }
  };
});
