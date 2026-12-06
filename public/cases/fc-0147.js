'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SYNTHETIC CASE FC-0147, APARTMENT FIRE, UNIT 3B
   Used by domain 02, Fire Origin & Cause Investigation (content/origin-cause.js and
   demos/origin-cause.js).

   Entirely synthetic: no real building, person, address or record. The case holds the facts
   and the structured data the demonstrations work on (plan, detectors, capture, timeline,
   hypotheses, evidence, assessments, model runs). How the domain presents it, and what the
   investigator decides, live in the domain content and the demonstrations.
   ===================================================================== */
(function (root, factory) {
  const K = factory();
  if (typeof module === 'object' && module.exports) module.exports = K;
  else { root.FAIN_CASES = root.FAIN_CASES || {}; root.FAIN_CASES[K.id] = K; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    schema: 'fain.case/1', id: 'fc-0147', synthetic: true, domains: ['origin-cause'],
    ref: 'FC-0147',
    title: { en: 'Apartment fire, Unit 3B', ar: 'حريق شقة، الوحدة 3B' },
    summary: { en: 'Third-floor apartment in a residential tower. Alarm at 02:04, one occupant escaped unhurt, fire confined to the unit. All details are invented for illustration.', ar: 'شقة في الطابق الثالث من برج سكني. انطلق الإنذار عند 02:04، ونجا الساكن الوحيد دون إصابة، وبقي الحريق داخل الوحدة. جميع التفاصيل مُعدّة لأغراض التوضيح.' },

    /* floor plan in a 600 × 380 box; not mirrored in Arabic (it is a plan of a place) */
    rooms: [
      { id: 'balcony', x: 20, y: 20, w: 90, h: 180, name: { en: 'Balcony', ar: 'الشرفة' } },
      { id: 'living', x: 110, y: 20, w: 250, h: 180, name: { en: 'Living room', ar: 'غرفة المعيشة' } },
      { id: 'kitchen', x: 360, y: 20, w: 130, h: 180, name: { en: 'Kitchen', ar: 'المطبخ' } },
      { id: 'hall', x: 490, y: 20, w: 90, h: 230, name: { en: 'Entrance hall', ar: 'المدخل' } },
      { id: 'corridor', x: 110, y: 200, w: 380, h: 50, name: { en: 'Corridor', ar: 'الممر' } },
      { id: 'bed1', x: 110, y: 250, w: 150, h: 110, name: { en: 'Bedroom 1', ar: 'غرفة النوم 1' } },
      { id: 'bath', x: 260, y: 250, w: 90, h: 110, name: { en: 'Bathroom', ar: 'الحمّام' } },
      { id: 'bed2', x: 350, y: 250, w: 140, h: 110, name: { en: 'Bedroom 2', ar: 'غرفة النوم 2' } }
    ],
    /* openings in walls: [x1, y1, x2, y2] */
    openings: [[110, 70, 110, 150], [280, 200, 330, 200], [360, 120, 360, 190], [490, 205, 490, 245], [580, 150, 580, 195], [170, 250, 205, 250], [285, 250, 315, 250], [400, 250, 435, 250]],
    items: [
      { id: 'sofa', x: 150, y: 158, w: 110, h: 34, name: { en: 'Sofa', ar: 'أريكة' } },
      { id: 'table', x: 264, y: 162, w: 24, h: 24, name: { en: 'Side table', ar: 'طاولة جانبية' } },
      { id: 'tv', x: 200, y: 24, w: 70, h: 8, name: { en: 'TV', ar: 'تلفاز' } },
      { id: 'scooter', x: 512, y: 214, w: 52, h: 14, name: { en: 'E-scooter (charging)', ar: 'سكوتر كهربائي (قيد الشحن)' } },
      { id: 'board', x: 562, y: 40, w: 14, h: 30, name: { en: 'Distribution board', ar: 'لوحة التوزيع الكهربائي' } },
      { id: 'bedA', x: 120, y: 290, w: 70, h: 60, name: { en: 'Bed', ar: 'سرير' } },
      { id: 'bedB', x: 410, y: 290, w: 70, h: 60, name: { en: 'Bed', ar: 'سرير' } },
      { id: 'counter', x: 440, y: 28, w: 42, h: 120, name: { en: 'Counter', ar: 'رف المطبخ' } }
    ],
    socket: { x: 250, y: 194, name: { en: 'Multi-socket extension lead', ar: 'وصلة كهربائية متعددة المقابس' } },

    detectors: [
      { id: 'D1', room: 'living', x: 235, y: 95, type: 'smoke', at: '02:04:10' },
      { id: 'D2', room: 'corridor', x: 300, y: 225, type: 'smoke', at: '02:04:55' },
      { id: 'D3', room: 'hall', x: 535, y: 90, type: 'smoke', at: '02:05:20' },
      { id: 'D6', room: 'kitchen', x: 412, y: 95, type: 'heat', at: '02:05:40' },
      { id: 'D4', room: 'bed1', x: 215, y: 310, type: 'smoke', at: '02:06:30' },
      { id: 'D5', room: 'bed2', x: 380, y: 310, type: 'smoke', at: '02:07:15' }
    ],
    detectorType: { smoke: { en: 'Smoke detector', ar: 'كاشف دخان' }, heat: { en: 'Heat detector', ar: 'كاشف حرارة' } },

    /* ---------- use case 01: documentation coverage */
    capture: {
      stations: [
        { id: 'S1', kind: '360', x: 235, y: 125 }, { id: 'S2', kind: '360', x: 220, y: 225 }, { id: 'S3', kind: '360', x: 535, y: 150 },
        { id: 'P1', kind: 'photo', x: 140, y: 45 }, { id: 'P2', kind: 'photo', x: 335, y: 45 }, { id: 'P3', kind: 'photo', x: 300, y: 150 },
        { id: 'P4', kind: 'photo', x: 425, y: 160 }, { id: 'P5', kind: 'photo', x: 150, y: 335 }, { id: 'P6', kind: 'photo', x: 305, y: 330 },
        { id: 'P7', kind: 'photo', x: 455, y: 335 }, { id: 'P8', kind: 'photo', x: 545, y: 205 }
      ],
      coverage: { balcony: 40, living: 86, kitchen: 92, hall: 90, corridor: 82, bed1: 88, bath: 74, bed2: 90 },
      gaps: [
        { id: 'G1', room: 'living', x: 205, y: 150, gain: 8,
          title: { en: 'Ceiling above the sofa', ar: 'السقف فوق الأريكة' },
          text: { en: 'No overhead images. Ceiling damage helps locate the plume above the origin.', ar: 'لا توجد صور علوية. يساعد ضرر السقف على تحديد عمود اللهب فوق المنشأ.' } },
        { id: 'G2', room: 'hall', x: 569, y: 55, gain: 6,
          title: { en: 'Distribution board', ar: 'لوحة التوزيع الكهربائي' },
          text: { en: 'Breaker positions not photographed. They show which circuits tripped and support arc mapping.', ar: 'لم تُصوَّر أوضاع القواطع، وهي تبيّن الدوائر التي فصلت وتدعم تحليل مواقع الأقواس الكهربائية.' } },
        { id: 'G3', room: 'balcony', x: 110, y: 110, gain: 30,
          title: { en: 'Balcony door', ar: 'باب الشرفة' },
          text: { en: 'Latch and track not captured. Whether the door was open affects ventilation and burn patterns.', ar: 'لم يُوثَّق القفل والمجرى. وكون الباب مفتوحاً أم لا يؤثر على التهوية وأنماط الاحتراق.' } }
      ],
      annotations: [
        { id: 'A1', x: 205, y: 196, title: { en: 'Possible V pattern, wall behind the sofa', ar: 'نمط V محتمل على الجدار خلف الأريكة' } },
        { id: 'A2', x: 128, y: 170, title: { en: 'Possible ventilation-generated pattern by the balcony door', ar: 'نمط محتمل ناتج عن التهوية قرب باب الشرفة' } },
        { id: 'A3', x: 268, y: 192, title: { en: 'Possible deepest char, floor behind the side table', ar: 'أعمق تفحّم محتمل على الأرضية خلف الطاولة الجانبية' } }
      ]
    },

    /* ---------- use case 02: one timeline (times on the alarm panel's clock) */
    timeline: {
      from: '01:56:00', to: '02:16:00',
      lanes: [
        { id: 'witness', name: { en: 'Witnesses', ar: 'الشهود' } },
        { id: 'alarm', name: { en: 'Alarm panel', ar: 'لوحة الإنذار' } },
        { id: 'call', name: { en: 'Emergency call', ar: 'بلاغ الطوارئ' } },
        { id: 'access', name: { en: 'Door contact', ar: 'حسّاس الباب' } },
        { id: 'cctv', name: { en: 'CCTV, building corridor', ar: 'كاميرا ممر المبنى' } },
        { id: 'crew', name: { en: 'Responders', ar: 'المستجيبون' } }
      ],
      events: [
        { id: 'w1', lane: 'witness', at: '02:00:00', approx: 180, text: { en: 'Neighbour opposite sees an orange glow behind the balcony door', ar: 'يرى جار من المبنى المقابل وهجاً برتقالياً خلف باب الشرفة' } },
        { id: 'w2', lane: 'witness', at: '02:01:00', approx: 120, text: { en: 'Neighbour hears popping sounds', ar: 'يسمع الجار أصوات فرقعة' } },
        { id: 'd1', lane: 'alarm', at: '02:04:10', detector: 'D1', text: { en: 'Smoke detector, living room', ar: 'كاشف الدخان، غرفة المعيشة' } },
        { id: 'd2', lane: 'alarm', at: '02:04:55', detector: 'D2', text: { en: 'Smoke detector, corridor', ar: 'كاشف الدخان، الممر' } },
        { id: 'd3', lane: 'alarm', at: '02:05:20', detector: 'D3', text: { en: 'Smoke detector, entrance hall', ar: 'كاشف الدخان، المدخل' } },
        { id: 'd6', lane: 'alarm', at: '02:05:40', detector: 'D6', text: { en: 'Heat detector, kitchen', ar: 'كاشف الحرارة، المطبخ' } },
        { id: 'k1', lane: 'call', at: '02:06:05', text: { en: 'Emergency call from a neighbour', ar: 'بلاغ طوارئ من أحد الجيران' } },
        { id: 'd4', lane: 'alarm', at: '02:06:30', detector: 'D4', text: { en: 'Smoke detector, bedroom 1', ar: 'كاشف الدخان، غرفة النوم 1' } },
        { id: 'a1', lane: 'access', at: '02:07:10', text: { en: 'Unit door opens', ar: 'فتح باب الوحدة' } },
        { id: 'd5', lane: 'alarm', at: '02:07:15', detector: 'D5', text: { en: 'Smoke detector, bedroom 2', ar: 'كاشف الدخان، غرفة النوم 2' } },
        { id: 'c1', lane: 'cctv', at: '02:08:50', clock: 'cctv', text: { en: 'Smoke visible under the unit door', ar: 'دخان ظاهر من أسفل باب الوحدة' } },
        { id: 'c2', lane: 'cctv', at: '02:10:20', clock: 'cctv', text: { en: 'Occupant leaves the unit', ar: 'الساكن يغادر الوحدة' } },
        { id: 'r1', lane: 'crew', at: '02:13:00', text: { en: 'First crew arrives', ar: 'وصول أول فريق' } },
        { id: 'r2', lane: 'crew', at: '02:15:30', text: { en: 'Crew reports heavy fire in the living room, balcony door open', ar: 'الفريق يبلّغ عن حريق كثيف في غرفة المعيشة وباب الشرفة مفتوح' } }
      ],
      /* the suggested clock offset: the occupant's exit on CCTV matched with the door contact */
      offset: { clock: 'cctv', seconds: -190, match: ['c2', 'a1'] },
      flags: [
        { id: 'offset', type: 'offset',
          title: { en: 'CCTV clock appears 3 min 10 s ahead', ar: 'يبدو أن ساعة الكاميرا متقدمة 3 دقائق و10 ثوانٍ' },
          text: { en: 'Based on one matched event: the occupant leaving on CCTV (02:10:20) and the unit door contact (02:07:10). A second reference would strengthen it.', ar: 'بناءً على حدث واحد متطابق: مغادرة الساكن في تسجيل الكاميرا (02:10:20) وحسّاس باب الوحدة (02:07:10). ووجود مرجع ثانٍ يعزز هذا التقدير.' } },
        { id: 'conflict', type: 'conflict', events: ['w1', 'd1'],
          title: { en: 'Glow reported four minutes before the first detector', ar: 'وهج مُبلَّغ عنه قبل أول كاشف بأربع دقائق' },
          text: { en: 'Possible explanations include an imprecise time estimate, development before detection, or detector siting. The flag does not choose between them.', ar: 'من التفسيرات المحتملة: تقدير غير دقيق للوقت، أو تطوّر الحريق قبل اكتشافه، أو موقع الكاشف. ولا يرجّح التنبيه أياً منها.' } },
        { id: 'order', type: 'pattern', events: ['d1', 'd2', 'd3', 'd6', 'd4', 'd5'],
          title: { en: 'Activation order runs from the living room outwards', ar: 'تسلسل التفعيل يبدأ من غرفة المعيشة نحو الخارج' },
          text: { en: 'Living room, corridor, entrance hall, kitchen, then the bedrooms. Order alone does not establish the origin: doors, ventilation and detector siting all affect it.', ar: 'غرفة المعيشة، ثم الممر، فالمدخل، فالمطبخ، ثم غرفتا النوم. والتسلسل وحده لا يثبت المنشأ، إذ تؤثر فيه الأبواب والتهوية ومواقع الكواشف.' } }
      ],
      followUps: [
        { id: 'reinterview', text: { en: 'Re-interview the witness on timing', ar: 'إعادة مقابلة الشاهد بشأن التوقيت' } },
        { id: 'siting', text: { en: 'Check detector siting and type', ar: 'التحقق من موقع الكاشف ونوعه' } },
        { id: 'note', text: { en: 'Record and keep open', ar: 'التسجيل وإبقاء المسألة مفتوحة' } }
      ]
    },

    /* ---------- use case 03: hypotheses and evidence (assessments are the investigator's) */
    hypotheses: [
      { id: 'H1', cls: 'accidental', text: { en: 'Electrical failure of the multi-socket extension lead behind the sofa', ar: 'عطل كهربائي في الوصلة متعددة المقابس خلف الأريكة' } },
      { id: 'H2', cls: 'accidental', text: { en: 'Discarded smoking materials on the sofa', ar: 'مخلفات تدخين على الأريكة' } },
      { id: 'H3', cls: 'incendiary', text: { en: 'Deliberate ignition with an ignitable liquid', ar: 'إشعال متعمَّد باستخدام سائل قابل للاشتعال' } },
      { id: 'H4', cls: 'accidental', text: { en: 'Lithium-ion battery failure, e-scooter charging in the entrance hall', ar: 'عطل في بطارية ليثيوم أيون لسكوتر كهربائي قيد الشحن في المدخل' } }
    ],
    classes: {
      accidental: { en: 'Accidental', ar: 'عرضي' },
      natural: { en: 'Natural', ar: 'طبيعي' },
      incendiary: { en: 'Incendiary', ar: 'متعمَّد' },
      undetermined: { en: 'Undetermined', ar: 'غير محدد' }
    },
    evidence: [
      { id: 'E1', pattern: false, text: { en: 'First detector to activate: living room (02:04:10); entrance hall 70 s later', ar: 'أول كاشف يُفعَّل: غرفة المعيشة (02:04:10)، والمدخل بعده بـ70 ثانية' } },
      { id: 'E2', pattern: false, text: { en: 'Arc site on the extension lead conductor behind the sofa; circuit energised', ar: 'موقع قوس كهربائي على موصل الوصلة خلف الأريكة، والدائرة كانت موصولة بالتيار' } },
      { id: 'E3', pattern: true, text: { en: 'Lowest and deepest burning at floor level behind the sofa', ar: 'أدنى احتراق وأعمقه عند مستوى الأرضية خلف الأريكة' } },
      { id: 'E4', pattern: false, text: { en: 'Fire debris sample, floor by the sofa: no ignitable liquid residue identified', ar: 'عينة مخلفات الحريق من الأرضية قرب الأريكة: لم تُرصد بقايا سوائل قابلة للاشتعال' } },
      { id: 'E5', pattern: false, text: { en: 'E-scooter battery pack intact; smoke damage only', ar: 'حزمة بطارية السكوتر سليمة، وأضرارها من الدخان فقط' } },
      { id: 'E6', pattern: false, text: { en: 'No one in the household smokes; no smoking materials found', ar: 'لا يدخّن أحد من الساكنين، ولم يُعثر على مخلفات تدخين' } },
      { id: 'E7', pattern: false, text: { en: 'CCTV: no one enters or leaves the unit between 23:40 and the occupant’s exit', ar: 'الكاميرا: لم يدخل أحد إلى الوحدة أو يخرج منها بين 23:40 ومغادرة الساكن' } },
      { id: 'E8', pattern: true, text: { en: 'Balcony door found open; ventilation can move burn patterns', ar: 'باب الشرفة وُجد مفتوحاً، والتهوية قد تغيّر مواضع أنماط الاحتراق' } }
    ],
    /* the investigator's assessments so far, a starting point for the showcase:
       C consistent, I inconsistent, N neutral (does not discriminate); missing = not yet assessed */
    assessments: {
      H1: { E1: 'C', E2: 'C', E3: 'C', E4: 'N', E5: 'N', E6: 'N', E7: 'N' },
      H2: { E1: 'C', E3: 'C', E4: 'N', E5: 'N', E6: 'I' },
      H3: { E3: 'C', E4: 'I', E7: 'I' },
      H4: { E1: 'I', E3: 'I', E5: 'I' }
    },
    marks: {
      C: { en: 'Consistent', ar: 'متّسق' },
      I: { en: 'Inconsistent', ar: 'غير متّسق' },
      N: { en: 'Neutral', ar: 'محايد' },
      '': { en: 'Not assessed', ar: 'لم يُقيَّم' }
    },

    /* ---------- use case 04: reconstruction. Times in seconds after the first activation.
       Each model run: [centre, ± uncertainty] per detector. Observed values come from the timeline. */
    model: {
      observed: { D1: 0, D2: 45, D3: 70, D6: 90, D4: 140, D5: 185 },
      origins: [
        { id: 'living', name: { en: 'Living room, behind the sofa', ar: 'غرفة المعيشة، خلف الأريكة' } },
        { id: 'hall', name: { en: 'Entrance hall, e-scooter', ar: 'المدخل، السكوتر' } }
      ],
      vents: [
        { id: 'open', name: { en: 'Open', ar: 'مفتوح' } },
        { id: 'closed', name: { en: 'Closed', ar: 'مغلق' } }
      ],
      runs: {
        'living-open': { D1: [0, 0], D2: [40, 20], D3: [75, 25], D6: [80, 25], D4: [150, 40], D5: [200, 45] },
        'living-closed': { D1: [0, 0], D2: [75, 20], D3: [115, 25], D6: [100, 25], D4: [215, 40], D5: [265, 45] },
        'hall-open': { D3: [0, 0], D2: [35, 20], D1: [85, 25], D6: [95, 25], D4: [120, 40], D5: [105, 40] },
        'hall-closed': { D3: [0, 0], D2: [50, 20], D1: [130, 30], D6: [125, 30], D4: [170, 40], D5: [160, 40] }
      },
      inputs: [
        { id: 'geometry', state: 'ok', text: { en: 'Geometry from the scene scan', ar: 'الأبعاد من المسح ثلاثي الأبعاد للمسرح' } },
        { id: 'fuel', state: 'assumed', text: { en: 'Sofa: polyurethane foam, assumed from similar items', ar: 'الأريكة: رغوة بولي يوريثان، افتراضاً قياساً على مواد مماثلة' } },
        { id: 'doors', state: 'verify', text: { en: 'Bedroom doors open: from the occupant’s statement only', ar: 'أبواب غرف النوم مفتوحة: استناداً إلى إفادة الساكن فقط' } },
        { id: 'detectors', state: 'ok', text: { en: 'Detector positions and types from the plan and the panel', ar: 'مواقع الكواشف وأنواعها من المخطط ولوحة الإنذار' } }
      ],
      inputState: { ok: { en: 'From records', ar: 'من السجلات' }, assumed: { en: 'Assumed', ar: 'افتراض' }, verify: { en: 'To verify', ar: 'يتطلب التحقق' } }
    }
  };
});
