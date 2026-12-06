'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: SYNTHETIC CASE DF-0412, VEHICLE FIRE, MULTI-STOREY CAR PARK
   Used by domain 04, Digital & Forensic Intelligence (content/digital-forensics.js and
   demos/digital-forensics.js). The car park is in Sector E of the synthetic district
   (cases/district.js).

   Entirely synthetic: no real premises, person, vehicle, phone, account or record. People and
   vehicles carry pseudonymous labels (Person P-1, Vehicle V-7). The night runs from 21 to 22
   November 2026; times are local, 24-hour, and read on the reference clock (the car park
   management server) unless a record states its own clock.

   The evidence is deliberately open to more than one explanation: a lawful parker on level 3
   at the time of an alarm and a door event, a door event no camera shows, gasoline in the
   footwell after a refuelling stop, a voltage drop before smoke is visible. Weighing it is the
   investigator's work.

   The plan is a 600 x 380 box at 1 unit = 0.1 m (60 m x 38 m), three identical levels, and is
   not mirrored in Arabic. Camera directions are in degrees, clockwise from east (SVG axes).
   ===================================================================== */
(function (root, factory) {
  const K = factory();
  if (typeof module === 'object' && module.exports) module.exports = K;
  else { root.FAIN_CASES = root.FAIN_CASES || {}; root.FAIN_CASES[K.id] = K; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const T = (en, ar) => ({ en, ar });
  const FULL = [
    { id: 'A', x: 100, y: 20, w: 375, h: 50, n: 15 },
    { id: 'B', x: 125, y: 140, w: 350, h: 50, n: 14 },
    { id: 'C', x: 125, y: 190, w: 350, h: 50, n: 14 },
    { id: 'D', x: 100, y: 310, w: 375, h: 50, n: 15 }
  ];
  return {
    schema: 'fain.case/1', id: 'df-0412', ref: 'DF-0412', synthetic: true, domains: ['digital-forensics'],
    title: T('Vehicle fire, multi-storey car park, level 3', 'حريق مركبة في الطابق الثالث من موقف سيارات متعدد الطوابق'),
    summary: T('Night-time fire in a parked car on level 3 of a multi-storey car park in Sector E of the synthetic district. The keeper, Person P-1, left the vehicle at 22:48; smoke was first visible on camera at 01:31 and the emergency call came at 01:38. No one was hurt. All details are invented for illustration.',
      'حريق ليلي في سيارة متوقفة في الطابق الثالث من موقف سيارات متعدد الطوابق في القطاع E من المنطقة الافتراضية. غادر حائز المركبة، الشخص P-1، عند 22:48، وظهر الدخان لأول مرة على الكاميرا عند 01:31، وورد بلاغ الطوارئ عند 01:38. لم يُصب أحد. جميع التفاصيل مُعدّة لأغراض التوضيح.'),
    location: { x: 690, y: 300, sector: 'E' },
    night: T('Night of 21 to 22 November 2026', 'ليلة 21 إلى 22 نوفمبر 2026'),
    reference: T('Car park management server (barrier, payment and lighting logs), synchronised to a network time source and checked at export',
      'خادم إدارة الموقف (سجلات الحاجز والدفع والإنارة)، متزامن مع مصدر توقيت عبر الشبكة، وجرى التحقق منه عند الاستخراج'),

    /* ------------------------------------------------------------ the car park */
    site: {
      box: { w: 600, h: 380 }, metresPerUnit: 0.1,
      name: T('Car park MP-5, Sector E', 'موقف السيارات MP-5، القطاع E'),
      outline: { x: 20, y: 20, w: 560, h: 340 },
      stairs: { x: 20, y: 20, w: 70, h: 70, door: [90, 50, 90, 80], name: T('Stairs and lift', 'الدرج والمصعد') },
      ramp: { x: 500, y: 130, w: 80, h: 120, name: T('Ramp', 'المنحدر') },
      aisles: [
        { x: 300, y: 112, dir: 'west', name: T('North aisle', 'الممر الشمالي') },
        { x: 300, y: 282, dir: 'east', name: T('South aisle', 'الممر الجنوبي') }
      ],
      levels: [
        { id: 'L1', name: T('Level 1', 'الطابق 1'), sub: T('Entrance, barrier and pay machine', 'المدخل والحاجز وجهاز الدفع'),
          rows: [FULL[0], FULL[1], FULL[2], { id: 'D', x: 225, y: 310, w: 250, h: 50, n: 10 }] },
        { id: 'L2', name: T('Level 2', 'الطابق 2'), sub: T('Parking, ramp camera', 'مواقف، وكاميرا المنحدر'), rows: FULL },
        { id: 'L3', name: T('Level 3', 'الطابق 3'), sub: T('Vehicle V-7 in bay 3-C07', 'المركبة V-7 في الموقف 3-C07'), rows: FULL }
      ],
      entrance: {
        level: 'L1', opening: [100, 220], barrierY: 322,
        lanes: [{ id: 'in', x: 105, w: 55, name: T('Entry', 'دخول') }, { id: 'out', x: 165, w: 55, name: T('Exit', 'خروج') }],
        gate: { x: 88, y: 352, name: T('Pedestrian gate', 'بوابة المشاة') }
      },
      payMachine: { id: 'PM-1', level: 'L1', x: 45, y: 112, name: T('Pay machine PM-1', 'جهاز الدفع PM-1') },
      bays: [
        { id: '3-C07', level: 'L3', role: 'fire', name: T('Bay 3-C07, Vehicle V-7', 'الموقف 3-C07، المركبة V-7') },
        { id: '3-C06', level: 'L3', role: 'exposure', name: T('Bay 3-C06, scorched vehicle', 'الموقف 3-C06، مركبة متأثرة بالحرارة') },
        { id: '3-C09', level: 'L3', role: 'comparison', name: T('Bay 3-C09, empty (comparison sample)', 'الموقف 3-C09، شاغر (عينة مقارنة)') },
        { id: '3-A12', level: 'L3', role: 'other', name: T('Bay 3-A12, Vehicle V-12', 'الموقف 3-A12، المركبة V-12') }
      ],
      cameras: [
        { id: 'C1', level: 'L1', rec: 'nvr-a', x: 110, y: 290, dir: 72, fov: 90, range: 110, short: T('Entrance', 'المدخل'), name: T('Entrance, barrier and pedestrian gate', 'المدخل والحاجز وبوابة المشاة') },
        { id: 'C2', level: 'L1', rec: 'nvr-a', x: 128, y: 100, dir: 189, fov: 90, range: 95, short: T('L1 lobby', 'ردهة الطابق 1'), name: T('Level 1 lobby, stairs and pay machine', 'ردهة الطابق 1، الدرج وجهاز الدفع') },
        { id: 'C3', level: 'L2', rec: 'nvr-b', x: 540, y: 134, dir: 90, fov: 70, range: 115, short: T('L2 ramp', 'منحدر الطابق 2'), name: T('Ramp at level 2', 'المنحدر عند الطابق 2') },
        { id: 'C4', level: 'L3', rec: 'nvr-b', x: 492, y: 258, dir: 180, fov: 40, range: 270, short: T('L3 south aisle', 'الممر الجنوبي، الطابق 3'), name: T('Level 3 south aisle, from the ramp', 'الممر الجنوبي في الطابق 3، من جهة المنحدر') },
        { id: 'C5', level: 'L3', rec: 'cam-c5', x: 96, y: 100, dir: 0, fov: 34, range: 260, short: T('L3 north aisle', 'الممر الشمالي، الطابق 3'), name: T('Level 3 north aisle (stand-alone camera)', 'الممر الشمالي في الطابق 3 (كاميرا مستقلة)') },
        { id: 'C6', level: 'L3', rec: 'nvr-b', x: 130, y: 94, dir: 214, fov: 70, range: 70, short: T('L3 stairs', 'درج الطابق 3'), name: T('Level 3 stair lobby', 'ردهة الدرج في الطابق 3') }
      ]
    },

    /* ------------------------------------------------------------ use case 01: the phone extraction */
    extraction: {
      device: {
        exhibit: 'DX-01', type: T('Mobile phone', 'هاتف محمول'), keeper: T('Person P-1, keeper of Vehicle V-7', 'الشخص P-1، حائز المركبة V-7'),
        seized: T('22 Nov 2026, 09:40', '22 نوفمبر 2026، 09:40'), acquired: T('24 Nov 2026, 10:14', '24 نوفمبر 2026، 10:14'),
        method: T('Full file system extraction', 'استخراج كامل لنظام الملفات'),
        tool: T('Acquisition tool AT-7, version 7.2, validated for this device family', 'أداة الاستخراج AT-7، الإصدار 7.2، المعتمدة لهذه الفئة من الأجهزة'),
        examiner: T('Examiner E-2', 'الفاحص E-2')
      },
      hash: { alg: 'SHA-256', acquisition: '45bb2c5334f81615119303e5757eed974fa9f26590b934d07399196805ed6292', working: '45bb2c5334f81615119303e5757eed974fa9f26590b934d07399196805ed6292',
        verified: T('Working copy verified 24 Nov 2026, 11:02', 'جرى التحقق من نسخة العمل في 24 نوفمبر 2026، 11:02') },
      authority: {
        id: 'LA-0412-02', issued: T('Issued 23 Nov 2026', 'صدر في 23 نوفمبر 2026'), from: '20:00:00', to: '02:00:00',
        window: T('21 Nov 2026, 20:00 to 22 Nov 2026, 02:00', 'من 21 نوفمبر 2026، 20:00 إلى 22 نوفمبر 2026، 02:00'),
        purpose: T('To establish the movements and contacts of the keeper and the vehicle around the time of the fire.', 'تحديد تحركات حائز المركبة واتصالاته وتحركات المركبة في الفترة المحيطة بوقت الحريق.'),
        permitted: ['call', 'msg', 'loc', 'app', 'photo']
      },
      categories: [
        { id: 'call', name: T('Call log', 'سجل المكالمات'), short: T('Calls', 'المكالمات') },
        { id: 'msg', name: T('Message metadata, no content', 'البيانات الوصفية للرسائل دون محتواها'), short: T('Messages', 'الرسائل') },
        { id: 'loc', name: T('Location points', 'نقاط الموقع'), short: T('Location', 'الموقع') },
        { id: 'app', name: T('Vehicle app events', 'أحداث تطبيق المركبة'), short: T('Vehicle app', 'تطبيق المركبة') },
        { id: 'photo', name: T('Photos with metadata', 'الصور وبياناتها الوصفية'), short: T('Photos', 'الصور') }
      ],
      /* withheld items are counted, never listed: the case holds no record of them */
      withheld: [
        { id: 'window', n: 18406, name: T('Outside the authorised window, all categories', 'خارج النطاق الزمني المأذون، جميع الفئات') },
        { id: 'content', n: 7, name: T('Message content (metadata only is authorised)', 'محتوى الرسائل (المأذون به البيانات الوصفية فقط)') },
        { id: 'browsing', n: 1212, name: T('Browsing history', 'سجل التصفح') },
        { id: 'health', n: 3040, name: T('Health and fitness data', 'بيانات الصحة واللياقة') },
        { id: 'apps', n: 6880, name: T('Other applications', 'تطبيقات أخرى') }
      ],
      artefacts: [
        { id: 'A01', cat: 'msg', at: '20:12:40', unc: 2, text: T('Incoming message from Contact K-4, one attachment', 'رسالة واردة من جهة الاتصال K-4، مع مرفق واحد') },
        { id: 'A02', cat: 'loc', at: '20:40:00', unc: 30, text: T('Location: Sector A, residential streets (±30 m)', 'الموقع: القطاع A، شوارع سكنية (±30 م)') },
        { id: 'A03', cat: 'call', at: '21:05:12', unc: 2, text: T('Outgoing call to Contact K-4, 1 min 40 s', 'مكالمة صادرة إلى جهة الاتصال K-4، مدتها دقيقة و40 ثانية') },
        { id: 'A04', cat: 'loc', at: '21:58:00', unc: 30, text: T('Location: Central Avenue, moving east (±25 m)', 'الموقع: الشارع المركزي، متحرك شرقاً (±25 م)') },
        { id: 'A05', cat: 'loc', at: '22:18:00', unc: 30, text: T('Location: fuel station on Central Avenue, Sector C; stationary for about 6 min (±15 m)', 'الموقع: محطة وقود على الشارع المركزي، القطاع C؛ ثابت نحو 6 دقائق (±15 م)') },
        { id: 'A06', cat: 'msg', at: '22:26:31', unc: 2, text: T('Outgoing message to Contact K-7', 'رسالة صادرة إلى جهة الاتصال K-7') },
        { id: 'A07', cat: 'loc', at: '22:39:00', unc: 30, text: T('Location: service road off East Road, by the car park entrance (±20 m)', 'الموقع: طريق الخدمة المتفرع من الطريق الشرقي، قرب مدخل الموقف (±20 م)') },
        { id: 'A08', cat: 'photo', at: '22:47:38', unc: 2, text: T('Photo IMG-0302 of a parking bay sign reading 3-C07; no embedded location', 'الصورة IMG-0302 للافتة موقف مكتوب عليها 3-C07، دون موقع مضمَّن') },
        { id: 'A09', cat: 'app', at: '22:47:52', unc: 2, text: T('Vehicle app: lock confirmed', 'تطبيق المركبة: تأكيد القفل') },
        { id: 'A10', cat: 'loc', at: '22:52:00', unc: 30, text: T('Location: East Road, walking south (±25 m)', 'الموقع: الطريق الشرقي، سيراً نحو الجنوب (±25 م)') },
        { id: 'A11', cat: 'call', at: '23:05:20', unc: 2, text: T('Outgoing call to Contact K-4, 3 min 10 s', 'مكالمة صادرة إلى جهة الاتصال K-4، مدتها 3 دقائق و10 ثوانٍ') },
        { id: 'A12', cat: 'photo', at: '23:14:09', unc: 2, text: T('Photo IMG-0303 of a meal; embedded location Sector A', 'الصورة IMG-0303 لوجبة طعام، بموقع مضمَّن في القطاع A') },
        { id: 'A13', cat: 'loc', at: '23:31:00', unc: 30, text: T('Location: Sector A, residential streets (±40 m)', 'الموقع: القطاع A، شوارع سكنية (±40 م)') },
        { id: 'A14', cat: 'msg', at: '23:40:02', unc: 2, text: T('Incoming message from Contact K-4', 'رسالة واردة من جهة الاتصال K-4') },
        { id: 'A15', cat: 'msg', at: '23:52:47', unc: 2, text: T('Outgoing message to Contact K-4', 'رسالة صادرة إلى جهة الاتصال K-4') },
        { id: 'A16', cat: 'msg', at: '00:12:15', unc: 2, text: T('Outgoing message to Contact L-1, saved as “Advocate L-1”', 'رسالة صادرة إلى جهة الاتصال L-1، المحفوظة باسم «المحامي L-1»') },
        { id: 'A17', cat: 'msg', at: '00:15:40', unc: 2, text: T('Incoming message from Contact L-1', 'رسالة واردة من جهة الاتصال L-1') },
        { id: 'A18', cat: 'loc', at: '00:42:00', unc: 30, text: T('Location: Sector A, residential streets (±35 m); the last point for 54 min', 'الموقع: القطاع A، شوارع سكنية (±35 م)؛ آخر نقطة طوال 54 دقيقة') },
        { id: 'A19', cat: 'app', at: '01:02:00', unc: 2, text: T('Vehicle app: scheduled status update (locked, fuel 62%)', 'تطبيق المركبة: تحديث دوري للحالة (مقفلة، الوقود 62%)') },
        { id: 'A20', cat: 'app', at: '01:19:24', unc: 2, text: T('Vehicle app: notification “Alarm triggered” received', 'تطبيق المركبة: استلام إشعار «انطلاق الإنذار»') },
        { id: 'A21', cat: 'app', at: '01:19:31', unc: 2, text: T('Vehicle app opened; vehicle status viewed (locked, alarm active)', 'فتح تطبيق المركبة والاطلاع على حالتها (مقفلة، الإنذار مفعّل)') },
        { id: 'A22', cat: 'app', at: '01:20:02', unc: 2, text: T('Vehicle app: alarm notification dismissed', 'تطبيق المركبة: تجاهل إشعار الإنذار') },
        { id: 'A23', cat: 'loc', at: '01:36:00', unc: 30, text: T('Location: Sector A, from the mobile network cell only (±1,200 m)', 'الموقع: القطاع A، من خلية شبكة الهاتف فقط (±1,200 م)') },
        { id: 'A24', cat: 'call', at: '01:41:05', unc: 2, text: T('Missed call from Contact K-4', 'مكالمة فائتة من جهة الاتصال K-4') },
        { id: 'A25', cat: 'msg', at: '01:47:30', unc: 2, text: T('Outgoing message to Contact K-4', 'رسالة صادرة إلى جهة الاتصال K-4') },
        { id: 'A26', cat: 'photo', at: '01:55:12', unc: 2, text: T('Screenshot IMG-0304 of the vehicle app showing “Vehicle offline”', 'لقطة شاشة IMG-0304 لتطبيق المركبة تُظهر «المركبة غير متصلة»') }
      ],
      reasons: { time: T('Time proximity', 'قرب زمني'), keyword: T('Keyword', 'كلمة مفتاحية'), place: T('Place', 'مكان') },
      suggestions: [
        { id: 'S1', art: 'A20', reason: 'time', why: T('2 s after the telematics alarm at 01:19:22', 'بعد إنذار نظام التتبّع عند 01:19:22 بثانيتين') },
        { id: 'S2', art: 'A21', reason: 'time', why: T('9 s before the door event the telematics reports at 01:19:40', 'قبل حدث الباب الذي يسجّله نظام التتبّع عند 01:19:40 بتسع ثوانٍ') },
        { id: 'S3', art: 'A05', reason: 'place', why: T('Place category: fuel station. Bears on any question about fuel in the vehicle', 'فئة المكان: محطة وقود، وهو ما يتصل بأي سؤال عن الوقود في المركبة') },
        { id: 'S4', art: 'A08', reason: 'keyword', why: T('Text in the image matches the bay number 3-C07', 'النص في الصورة يطابق رقم الموقف 3-C07') },
        { id: 'S5', art: 'A16', reason: 'keyword', why: T('The contact label contains “Advocate”: the message may be legally privileged', 'اسم جهة الاتصال يتضمن «المحامي»، وقد تكون الرسالة مشمولة بالسرية المهنية') },
        { id: 'S6', art: 'A23', reason: 'time', why: T('Two minutes before the emergency call; low accuracy (±1,200 m)', 'قبل بلاغ الطوارئ بدقيقتين، بدقة منخفضة (±1,200 م)') },
        { id: 'S7', art: 'A24', reason: 'time', why: T('Three minutes after the emergency call; a third party’s call', 'بعد بلاغ الطوارئ بثلاث دقائق، ومن طرف ثالث') }
      ],
      tags: { relevant: T('Relevant', 'ذو صلة'), not: T('Not relevant', 'غير ذي صلة'), legal: T('Refer for legal review', 'إحالة للمراجعة القانونية') }
    },

    /* ------------------------------------------------------------ use case 02: CCTV (times as each camera recorded them) */
    cctv: {
      recorders: [
        { id: 'nvr-a', cams: ['C1', 'C2'], offset: -125, unc: 2, basis: 'measured', check: { cam: '03:12:05', ref: '03:10:00' },
          name: T('Recorder NVR-A', 'المسجّل NVR-A'),
          text: T('Measured at export: NVR-A showed 03:12:05 when the car park server showed 03:10:00. Its cameras run 2 min 05 s ahead.', 'قيس عند الاستخراج: أظهر المسجّل NVR-A الساعة 03:12:05 حين أظهر خادم الموقف 03:10:00، أي أن كاميراته متقدمة دقيقتين و5 ثوانٍ.') },
        { id: 'nvr-b', cams: ['C3', 'C4', 'C6'], offset: 38, unc: 2, basis: 'measured', check: { cam: '03:21:22', ref: '03:22:00' },
          name: T('Recorder NVR-B', 'المسجّل NVR-B'),
          text: T('Measured at export: NVR-B showed 03:21:22 when the car park server showed 03:22:00. Its cameras run 38 s behind.', 'قيس عند الاستخراج: أظهر المسجّل NVR-B الساعة 03:21:22 حين أظهر خادم الموقف 03:22:00، أي أن كاميراته متأخرة 38 ثانية.') },
        { id: 'cam-c5', cams: ['C5'], offset: 312, unc: 5, basis: 'estimated', match: { cam: '23:54:48', ref: '00:00:00', event: 'b0' },
          name: T('Camera C5, own recording', 'الكاميرا C5، تسجيل ذاتي'),
          text: T('Estimated from one matched event: the level 3 lights switch to night mode at 00:00:00 on the car park server, seen on C5 at 23:54:48. A second matched event would strengthen it.', 'مقدَّر من حدث واحد متطابق: تتحول إنارة الطابق 3 إلى الوضع الليلي عند 00:00:00 بحسب خادم الموقف، وتظهر على الكاميرا C5 عند 23:54:48. ووجود حدث متطابق ثانٍ يعزز هذا التقدير.') }
      ],
      bases: { measured: T('Measured at export', 'مقيس عند الاستخراج'), estimated: T('Estimated, one matched event', 'مقدَّر من حدث متطابق واحد') },
      types: { person: T('Person', 'شخص'), vehicle: T('Vehicle', 'مركبة'), smoke: T('Smoke', 'دخان'), view: T('View of the bay', 'مشهد الموقف') },
      quality: { good: T('good', 'جيدة'), fair: T('fair', 'متوسطة'), poor: T('poor', 'ضعيفة') },
      windows: [
        { id: 'arrival', from: '22:36:00', to: '22:56:00', name: T('Arrival, 22:36 to 22:56', 'الوصول، 22:36 إلى 22:56') },
        { id: 'night', from: '01:08:00', to: '01:36:00', name: T('Night, 01:08 to 01:36', 'الليل، 01:08 إلى 01:36') }
      ],
      detections: [
        { id: 'd01', cam: 'C1', at: '22:43:10', type: 'vehicle', q: 'good', x: 135, y: 342, text: T('Dark saloon with roof rails in the entry lane', 'سيارة صالون داكنة بقضبان سقف في مسار الدخول') },
        { id: 'd08', cam: 'C3', at: '22:41:42', type: 'vehicle', q: 'fair', x: 540, y: 190, text: T('Dark saloon drives up the ramp', 'سيارة صالون داكنة تصعد المنحدر') },
        { id: 'd15', cam: 'C5', at: '22:38:53', type: 'vehicle', q: 'good', x: 250, y: 105, text: T('Dark saloon drives west along the north aisle', 'سيارة صالون داكنة تسير غرباً في الممر الشمالي') },
        { id: 'd10', cam: 'C4', at: '22:43:52', type: 'vehicle', q: 'fair', x: 360, y: 275, text: T('Dark saloon drives east along the south aisle', 'سيارة صالون داكنة تسير شرقاً في الممر الجنوبي') },
        { id: 'd11', cam: 'C4', at: '22:44:32', type: 'vehicle', q: 'fair', x: 287, y: 215, text: T('The saloon parks in bay 3-C07', 'السيارة الصالون تتوقف في الموقف 3-C07') },
        { id: 'd19', cam: 'C6', at: '22:47:52', type: 'person', q: 'good', x: 95, y: 68, text: T('Person in a dark jacket enters the stairs on level 3', 'شخص يرتدي سترة داكنة يدخل الدرج في الطابق 3') },
        { id: 'd05', cam: 'C2', at: '22:52:15', type: 'person', q: 'good', x: 75, y: 108, text: T('Person in a dark jacket crosses the level 1 lobby from the stairs', 'شخص يرتدي سترة داكنة يعبر ردهة الطابق 1 قادماً من الدرج') },
        { id: 'd02', cam: 'C1', at: '22:53:00', type: 'person', q: 'good', x: 88, y: 350, text: T('Person leaves on foot by the pedestrian gate', 'شخص يغادر سيراً عبر بوابة المشاة') },
        { id: 'd16', cam: 'C5', at: '01:10:58', dur: 90, type: 'person', q: 'poor', x: 200, y: 105, text: T('Person walks east along the north aisle and out of view', 'شخص يسير شرقاً في الممر الشمالي حتى يخرج من مجال الرؤية') },
        { id: 'd03', cam: 'C1', at: '01:13:45', type: 'person', q: 'fair', x: 88, y: 350, text: T('Person in a hooded top enters on foot by the pedestrian gate', 'شخص يرتدي سترة بقلنسوة يدخل سيراً عبر بوابة المشاة') },
        { id: 'd20', cam: 'C6', at: '01:14:52', type: 'person', q: 'fair', x: 95, y: 68, text: T('Person in a hooded top arrives on level 3 from the stairs', 'شخص يرتدي سترة بقلنسوة يصل إلى الطابق 3 من الدرج') },
        { id: 'd06', cam: 'C2', at: '01:14:55', type: 'person', q: 'fair', x: 48, y: 112, text: T('Person in a hooded top at pay machine PM-1', 'شخص يرتدي سترة بقلنسوة عند جهاز الدفع PM-1') },
        { id: 'd17', cam: 'C5', at: '01:15:38', type: 'vehicle', q: 'poor', x: 300, y: 105, text: T('Light hatchback drives west along the north aisle', 'سيارة هاتشباك فاتحة اللون تسير غرباً في الممر الشمالي') },
        { id: 'd07', cam: 'C2', at: '01:15:45', type: 'person', q: 'fair', x: 92, y: 70, text: T('Person in a hooded top enters the stairs', 'شخص يرتدي سترة بقلنسوة يدخل الدرج') },
        { id: 'd12', cam: 'C4', at: '01:17:42', dur: 170, type: 'view', q: 'poor', x: 287, y: 222, text: T('Bay 3-C07 in view at a distance; no one visible at the driver door', 'الموقف 3-C07 ظاهر من بعيد، ولا يظهر أحد عند باب السائق') },
        { id: 'd13', cam: 'C4', at: '01:20:52', type: 'vehicle', q: 'fair', x: 400, y: 275, text: T('Light hatchback drives east along the south aisle to the ramp', 'سيارة هاتشباك فاتحة اللون تسير شرقاً في الممر الجنوبي نحو المنحدر') },
        { id: 'd09', cam: 'C3', at: '01:21:42', type: 'vehicle', q: 'fair', x: 540, y: 190, text: T('Light hatchback drives down the ramp', 'سيارة هاتشباك فاتحة اللون تنزل المنحدر') },
        { id: 'd04', cam: 'C1', at: '01:25:05', type: 'vehicle', q: 'good', x: 192, y: 342, text: T('Light hatchback leaves by the exit lane', 'سيارة هاتشباك فاتحة اللون تغادر من مسار الخروج') },
        { id: 'd18', cam: 'C5', at: '01:26:48', type: 'smoke', q: 'poor', x: 270, y: 130, text: T('Orange glow reflected on the ceiling', 'وهج برتقالي منعكس على السقف') },
        { id: 'd14', cam: 'C4', at: '01:30:42', type: 'smoke', q: 'fair', x: 287, y: 215, text: T('First visible smoke at bay 3-C07', 'أول دخان ظاهر عند الموقف 3-C07') }
      ],
      gaps: [
        { id: 'cg1', cam: 'C4', from: '01:23:22', to: '01:26:52', text: T('No recording on C4: the recorder logged a write error', 'لا تسجيل على الكاميرا C4: سجّل المسجّل خطأً في الكتابة') }
      ],
      reid: [
        { id: 'R1', kind: 'vehicle', a: 'd01', b: 'd08', sim: 0.93, text: T('Dark saloon, roof rails and the same wheel design in both views', 'سيارة صالون داكنة بقضبان سقف وتصميم العجلات نفسه في المشهدين') },
        { id: 'R2', kind: 'person', a: 'd19', b: 'd05', sim: 0.88, text: T('Dark jacket, light trousers and a shoulder bag in both views', 'سترة داكنة وبنطال فاتح وحقيبة كتف في المشهدين') },
        { id: 'R3', kind: 'person', a: 'd07', b: 'd20', sim: 0.8, text: T('Grey hooded top with the hood up and light trainers', 'سترة رمادية بقلنسوة مرفوعة وحذاء رياضي فاتح') },
        { id: 'R4', kind: 'person', a: 'd20', b: 'd16', sim: 0.64, text: T('Similar outline; C5 is in night-mode lighting, so colours cannot be compared', 'هيئة متشابهة؛ والكاميرا C5 تعمل تحت الإنارة الليلية، فلا يمكن مقارنة الألوان') },
        { id: 'R5', kind: 'person', a: 'd19', b: 'd20', sim: 0.57, text: T('Similar build, different clothing, two and a half hours apart. The same camera angle can raise similarity on its own.', 'بنية متقاربة وملابس مختلفة، بفارق ساعتين ونصف. وزاوية الكاميرا نفسها قد ترفع درجة التشابه وحدها.') },
        { id: 'R6', kind: 'vehicle', a: 'd13', b: 'd04', sim: 0.86, text: T('Light hatchback with a dark roof in both views', 'سيارة هاتشباك فاتحة بسقف داكن في المشهدين') }
      ]
    },

    /* ------------------------------------------------------------ use case 03: laboratory findings */
    lab: {
      laboratory: {
        name: T('Laboratory LAB-3', 'المختبر LAB-3'), accreditation: 'ISO/IEC 17025', certificate: 'ACC-T-118',
        scope: [
          { id: 'ilr', in: true, text: T('Ignitable liquid residues in fire debris by GC-MS (ASTM E1618)', 'بقايا السوائل القابلة للاشتعال في مخلفات الحرائق بتقنية GC-MS (ASTM E1618)') },
          { id: 'class', in: true, text: T('Classification by product class, such as gasoline or a distillate', 'التصنيف بحسب فئة المنتج، مثل البنزين أو المقطّرات') },
          { id: 'quantity', in: false, text: T('How much liquid was present', 'كمية السائل التي كانت موجودة') },
          { id: 'source', in: false, text: T('Matching a residue to a particular source, vehicle or batch', 'نسبة البقايا إلى مصدر أو مركبة أو دفعة بعينها') }
        ]
      },
      method: T('ASTM E1618: passive headspace concentration, GC-MS, patterns compared with reference liquids', 'ASTM E1618: تركيز الفراغ العلوي السلبي، ثم GC-MS، ومقارنة الأنماط بسوائل مرجعية'),
      updates: [
        { id: 'u1', date: T('27 Nov 2026', '27 نوفمبر 2026') },
        { id: 'u2', date: T('1 Dec 2026', '1 ديسمبر 2026') },
        { id: 'u3', date: T('4 Dec 2026', '4 ديسمبر 2026') }
      ],
      start: 1,
      statuses: [
        { id: 'received', name: T('Received', 'مستلمة') },
        { id: 'analysed', name: T('Analysed', 'جرى تحليلها') },
        { id: 'technical', name: T('Technical review', 'قيد المراجعة الفنية') },
        { id: 'validated', name: T('Validated', 'معتمدة') }
      ],
      roles: { sample: T('Debris sample', 'عينة مخلفات'), comparison: T('Comparison sample', 'عينة مقارنة'), control: T('Control', 'عينة ضابطة') },
      classes: {
        gasoline: T('Gasoline', 'البنزين'),
        mpd: T('Medium petroleum distillate', 'مقطّر بترولي متوسط'),
        none: T('No ignitable liquid residue identified', 'لم تُرصد بقايا سوائل قابلة للاشتعال')
      },
      /* peaks for the simplified chromatogram: [retention 0 to 1, relative height 0 to 1] */
      exhibits: [
        { id: 'LX-01', role: 'sample', status: ['technical', 'validated', 'validated'], result: 'gasoline',
          from: T('Driver footwell carpet, Vehicle V-7', 'سجادة موضع قدمي السائق، المركبة V-7'),
          indication: T('Pattern consistent with evaporated gasoline', 'نمط يتسق مع بنزين متبخّر جزئياً'),
          caution: T('Fuel is expected in and around a vehicle. Refuelling, a spill or transfer on footwear can leave gasoline in a footwell. Compare with LX-05, and with LX-08 once validated.', 'وجود الوقود متوقع داخل المركبة وحولها، فالتزوّد بالوقود أو انسكابه أو انتقاله عبر الأحذية قد يترك بنزيناً في موضع القدمين. تجب المقارنة بالعينة LX-05، وبالعينة LX-08 بعد اعتمادها.'),
          peaks: [[0.12, 0.14], [0.2, 0.28], [0.22, 0.42], [0.24, 0.22], [0.3, 0.66], [0.32, 0.48], [0.34, 1], [0.36, 0.58], [0.43, 0.6], [0.46, 0.5], [0.53, 0.56], [0.6, 0.48], [0.63, 0.38], [0.72, 0.12]] },
        { id: 'LX-02', role: 'sample', status: ['validated', 'validated', 'validated'], result: 'none',
          from: T('Rear seat cushion, Vehicle V-7', 'وسادة المقعد الخلفي، المركبة V-7'),
          indication: T('No ignitable liquid residue identified', 'لم تُرصد بقايا سوائل قابلة للاشتعال'),
          caution: T('Absence of a residue does not exclude a liquid: residues can burn away or evaporate.', 'غياب البقايا لا ينفي وجود سائل، فقد تحترق البقايا أو تتبخر.'),
          peaks: [[0.18, 0.34], [0.26, 0.12], [0.4, 0.14], [0.55, 0.08], [0.7, 0.1]] },
        { id: 'LX-03', role: 'sample', status: ['analysed', 'technical', 'validated'], result: 'none',
          from: T('Engine compartment, insulation near the 12 V battery', 'حجرة المحرك، العازل القريب من بطارية 12 فولت'),
          indication: T('No ignitable liquid residue identified; pyrolysis products only', 'لم تُرصد بقايا سوائل قابلة للاشتعال، ونواتج تحلل حراري فقط'),
          caution: T('This method looks for ignitable liquids. It does not test for an electrical failure.', 'تبحث هذه الطريقة عن السوائل القابلة للاشتعال، ولا تختبر وجود عطل كهربائي.'),
          peaks: [[0.16, 0.22], [0.18, 0.4], [0.3, 0.16], [0.44, 0.2], [0.58, 0.12], [0.74, 0.16], [0.82, 0.1]] },
        { id: 'LX-04', role: 'sample', status: ['received', 'analysed', 'validated'], result: 'mpd',
          from: T('Bay floor under the driver door, absorbent applied on site', 'أرضية الموقف أسفل باب السائق، بمادة ماصّة وُضعت في الموقع'),
          indication: T('Pattern consistent with a medium petroleum distillate', 'نمط يتسق مع مقطّر بترولي متوسط'),
          caution: T('The comparison sample LX-06, from an empty bay, shows a similar pattern: car park floors often carry such residues.', 'تُظهر عينة المقارنة LX-06 من موقف شاغر نمطاً مماثلاً، إذ كثيراً ما تحمل أرضيات المواقف بقايا من هذا النوع.'),
          peaks: [[0.3, 0.3], [0.34, 0.52], [0.38, 0.76], [0.42, 0.94], [0.46, 1], [0.5, 0.9], [0.54, 0.7], [0.58, 0.46], [0.62, 0.26]] },
        { id: 'LX-05', role: 'comparison', status: ['validated', 'validated', 'validated'], result: 'gasoline',
          from: T('Fuel drawn from the tank of Vehicle V-7', 'وقود مسحوب من خزان المركبة V-7'),
          indication: T('Unevaporated gasoline, the vehicle’s own fuel', 'بنزين غير متبخّر، وهو وقود المركبة نفسها'),
          caution: T('A shared product class does not show a common source: gasoline is a mass-produced product.', 'اشتراك العينتين في فئة المنتج لا يدل على مصدر مشترك، فالبنزين منتج واسع الانتشار.'),
          peaks: [[0.08, 0.5], [0.12, 0.92], [0.2, 0.66], [0.22, 0.84], [0.24, 0.46], [0.3, 0.6], [0.32, 0.42], [0.34, 0.9], [0.36, 0.44], [0.43, 0.32], [0.46, 0.26], [0.53, 0.24], [0.6, 0.18], [0.63, 0.12]] },
        { id: 'LX-06', role: 'comparison', status: ['analysed', 'validated', 'validated'], result: 'mpd',
          from: T('Bay floor, empty bay 3-C09 (background)', 'أرضية الموقف الشاغر 3-C09 (عينة خلفية)'),
          indication: T('Pattern consistent with a medium petroleum distillate at a low level (background)', 'نمط يتسق مع مقطّر بترولي متوسط بمستوى منخفض (بقايا خلفية)'),
          caution: T('Background samples show what the surroundings contribute before anything is read into a debris result.', 'تبيّن العينات الخلفية ما تضيفه البيئة المحيطة قبل استخلاص أي دلالة من نتيجة المخلفات.'),
          peaks: [[0.3, 0.1], [0.34, 0.18], [0.38, 0.26], [0.42, 0.32], [0.46, 0.34], [0.5, 0.3], [0.54, 0.24], [0.58, 0.16], [0.62, 0.1]] },
        { id: 'LX-07', role: 'control', status: ['validated', 'validated', 'validated'], result: 'none',
          from: T('Unused sample container from the same batch (blank)', 'وعاء عينات غير مستخدم من الدفعة نفسها (عينة فارغة)'),
          indication: T('No ignitable liquid residue identified, as expected for a blank', 'لم تُرصد بقايا سوائل قابلة للاشتعال، كما هو متوقع في العينة الفارغة'),
          caution: T('A clean blank shows the containers did not add a residue.', 'العينة الفارغة النظيفة تبيّن أن الأوعية لم تُضف أي بقايا.'),
          peaks: [[0.2, 0.04], [0.5, 0.03]] },
        { id: 'LX-08', role: 'sample', status: ['received', 'received', 'analysed'], result: null,
          from: T('Fuel filler area, exterior of Vehicle V-7', 'منطقة فتحة تعبئة الوقود، خارج المركبة V-7'),
          indication: null, caution: null, peaks: null }
      ],
      hypotheses: [
        { id: 'H1', cls: 'accidental', text: T('Electrical failure in the engine compartment or the 12 V system', 'عطل كهربائي في حجرة المحرك أو في نظام 12 فولت') },
        { id: 'H2', cls: 'incendiary', text: T('Deliberate ignition with an ignitable liquid in the passenger compartment', 'إشعال متعمَّد باستخدام سائل قابل للاشتعال في مقصورة الركاب') },
        { id: 'H3', cls: 'accidental', text: T('Ignition of an item or device left in the passenger compartment', 'اشتعال غرض أو جهاز تُرك في مقصورة الركاب') }
      ],
      classesH: { accidental: T('Accidental', 'عرضي'), incendiary: T('Incendiary', 'متعمَّد') },
      marks: { S: T('Supports', 'يدعم'), N: T('Neutral', 'محايد'), W: T('Weakens', 'يُضعف') },
      checks: [
        { exhibit: 'LX-01', hyp: 'H2', mark: 'S', text: T('Gasoline is expected in a vehicle. Before recording LX-01 as support for deliberate ignition, consider refuelling or transfer (the phone places Person P-1 at a fuel station at 22:18) and the pending LX-08.', 'وجود البنزين متوقع في المركبة. وقبل تسجيل العينة LX-01 داعمةً للإشعال المتعمَّد، يُنظر في احتمال التزوّد بالوقود أو انتقاله (يضع الهاتف الشخص P-1 في محطة وقود عند 22:18)، وفي العينة LX-08 التي لم تُعتمد بعد.') },
        { exhibit: 'LX-04', hyp: 'H2', mark: 'S', text: T('The background sample LX-06, from an empty bay, shows a similar pattern.', 'تُظهر العينة الخلفية LX-06 من موقف شاغر نمطاً مماثلاً.') },
        { exhibit: 'LX-03', hyp: 'H1', mark: 'W', text: T('The method looks for ignitable liquids; it does not test for an electrical failure.', 'تبحث الطريقة عن السوائل القابلة للاشتعال، ولا تختبر وجود عطل كهربائي.') },
        { exhibit: 'LX-02', hyp: 'H2', mark: 'W', text: T('Absence of a residue does not exclude a liquid: it can burn away or evaporate.', 'غياب البقايا لا ينفي وجود سائل، فقد يحترق أو يتبخر.') }
      ]
    },

    /* ------------------------------------------------------------ use case 04: one timeline (reference clock unless stated) */
    timeline: {
      windows: [
        { id: 'arrival', from: '22:10:00', to: '23:00:00', name: T('Arrival', 'الوصول') },
        { id: 'incident', from: '01:05:00', to: '01:55:00', name: T('Incident', 'الحادث') },
        { id: 'night', from: '22:00:00', to: '02:00:00', name: T('Whole night', 'الليلة كاملة') }
      ],
      start: 'incident',
      lanes: [
        { id: 'phone', name: T('Phone, Person P-1', 'هاتف الشخص P-1') },
        { id: 'cctv1', cams: ['C1', 'C2', 'C3'], name: T('CCTV, level 1 and ramp', 'الكاميرات، الطابق 1 والمنحدر') },
        { id: 'cctv3', cams: ['C4', 'C5', 'C6'], name: T('CCTV, level 3', 'الكاميرات، الطابق 3') },
        { id: 'site', name: T('Barrier, payment, lighting', 'الحاجز والدفع والإنارة') },
        { id: 'vehicle', name: T('Telematics, Vehicle V-7', 'تتبّع المركبة V-7') },
        { id: 'call', name: T('Emergency call, response', 'بلاغ الطوارئ والاستجابة') }
      ],
      clocks: [
        { id: 'site', name: T('Car park server', 'خادم الموقف'), text: T('Reference clock for this timeline', 'المرجع الزمني لهذا الخط الزمني') },
        { id: 'phone', name: T('Phone DX-01', 'الهاتف DX-01'), text: T('Network time; 1 s ahead at extraction, not adjusted', 'توقيت الشبكة؛ متقدم ثانية واحدة عند الاستخراج، دون تعديل') },
        { id: 'vehicle', name: T('Telematics unit', 'وحدة التتبّع'), text: T('GPS time; events after wake-up carry the time they were logged', 'توقيت GPS؛ والأحداث بعد الاستيقاظ تحمل وقت تسجيلها') },
        { id: 'call', name: T('Emergency call system', 'نظام بلاغات الطوارئ'), text: T('Synchronised to the same network time source', 'متزامن مع مصدر توقيت الشبكة نفسه') }
      ],
      /* phone events come from the extraction; CCTV events from the detections */
      phone: ['A05', 'A07', 'A08', 'A09', 'A10', 'A11', 'A18', 'A19', 'A20', 'A21', 'A22', 'A23', 'A24', 'A25'],
      events: [
        { id: 'b0', lane: 'site', at: '00:00:00', unc: 1, text: T('Level 3 lights switch to night mode (lighting control log)', 'تحويل إنارة الطابق 3 إلى الوضع الليلي (سجل التحكم بالإنارة)') },
        { id: 'b1', lane: 'site', at: '22:41:12', unc: 1, level: 'L1', x: 132, y: 322, text: T('Entry lane: ticket T-55120 issued; plate read Vehicle V-7', 'مسار الدخول: إصدار التذكرة T-55120، وقراءة لوحة المركبة V-7') },
        { id: 'b2', lane: 'site', at: '01:13:20', unc: 1, level: 'L1', x: 45, y: 112, text: T('Pay machine PM-1: ticket T-55188 paid by card (Vehicle V-12, in since 19:02)', 'جهاز الدفع PM-1: دفع التذكرة T-55188 ببطاقة (المركبة V-12، داخل الموقف منذ 19:02)') },
        { id: 'b3', lane: 'site', at: '01:23:05', unc: 1, level: 'L1', x: 192, y: 322, text: T('Exit lane: ticket T-55188; plate read Vehicle V-12', 'مسار الخروج: التذكرة T-55188، وقراءة لوحة المركبة V-12') },
        { id: 't1', lane: 'vehicle', at: '22:40:52', unc: 2, text: T('Last GPS fix before entering the structure, service road off East Road', 'آخر تحديد موقع عبر GPS قبل دخول المبنى، طريق الخدمة المتفرع من الطريق الشرقي') },
        { id: 't2', lane: 'vehicle', at: '22:47:10', unc: 2, level: 'L3', x: 287, y: 215, text: T('Ignition off', 'إيقاف تشغيل المحرك') },
        { id: 't3', lane: 'vehicle', at: '22:47:25', unc: 2, level: 'L3', x: 287, y: 215, text: T('Driver door opened and closed', 'فتح باب السائق وإغلاقه') },
        { id: 't4', lane: 'vehicle', at: '22:47:50', unc: 2, level: 'L3', x: 287, y: 215, text: T('Locked with the key fob', 'القفل بجهاز التحكم عن بُعد') },
        { id: 't5', lane: 'vehicle', at: '01:19:22', unc: 2, level: 'L3', x: 287, y: 215, text: T('Alarm triggered: interior movement sensor', 'انطلاق الإنذار: حسّاس الحركة الداخلي') },
        { id: 't6', lane: 'vehicle', at: '01:19:40', unc: 20, level: 'L3', x: 287, y: 215, text: T('Driver door reported open; lock state still “locked”. Logged on wake-up, up to 20 s after the event', 'الإبلاغ عن فتح باب السائق مع بقاء حالة القفل «مقفلة». سُجّل عند الاستيقاظ، بعد الحدث بما يصل إلى 20 ثانية') },
        { id: 't7', lane: 'vehicle', at: '01:20:05', unc: 2, level: 'L3', x: 287, y: 215, text: T('Driver door reported closed', 'الإبلاغ عن إغلاق باب السائق') },
        { id: 't8', lane: 'vehicle', at: '01:29:50', unc: 2, level: 'L3', x: 287, y: 215, text: T('12 V battery voltage drops from 12.6 V to 9.8 V', 'انخفاض جهد بطارية 12 فولت من 12.6 إلى 9.8 فولت') },
        { id: 't9', lane: 'vehicle', at: '01:33:05', unc: 2, level: 'L3', x: 287, y: 215, text: T('Last message received; no further messages', 'آخر رسالة مستلمة، ولا رسائل بعدها') },
        { id: 'k1', lane: 'call', at: '01:38:40', unc: 1, text: T('Emergency call from a passer-by, Person W-2: smoke from level 3 of the car park', 'بلاغ طوارئ من أحد المارة، الشخص W-2: دخان من الطابق 3 في الموقف') },
        { id: 'k2', lane: 'call', at: '01:39:30', unc: 1, text: T('Two appliances dispatched from Station 3', 'إرسال آليتين من المحطة 3') },
        { id: 'k3', lane: 'call', at: '01:46:30', unc: 5, text: T('First appliance in attendance (appliance status record)', 'وصول أول آلية (سجل حالة الآليات)') },
        { id: 'k4', lane: 'call', at: '01:51:00', unc: 30, text: T('Crew report: the vehicle in bay 3-C07 fully involved; the vehicle in 3-C06 scorched', 'بلاغ الفريق: المركبة في الموقف 3-C07 مشتعلة بالكامل، والمركبة في 3-C06 متأثرة بالحرارة') }
      ],
      flags: [
        { id: 'conflict', type: 'conflict', events: ['t6', 'd12'],
          title: T('Door reported open while C4 shows no one at the driver door', 'الإبلاغ عن فتح الباب بينما لا تُظهر الكاميرا C4 أحداً عند باب السائق'),
          text: T('Telematics reports the driver door open at 01:19:40 with the vehicle still locked; C4 shows the bay from 01:18:20 to 01:21:10 with no one at the driver door. Possible explanations include a door sensor or wiring fault, a time logged on wake-up, the C4 clock, or the C4 view (distance, low light, the vehicle in bay 3-C06). The flag does not choose between them.',
            'يُبلغ نظام التتبّع عن فتح باب السائق عند 01:19:40 والمركبة ما زالت مقفلة، بينما تُظهر الكاميرا C4 الموقف من 01:18:20 إلى 01:21:10 دون أحد عند باب السائق. ومن التفسيرات المحتملة: عطل في حسّاس الباب أو أسلاكه، أو وقت سُجّل عند الاستيقاظ، أو ساعة الكاميرا C4، أو زاوية رؤيتها (المسافة، والإضاءة المنخفضة، والمركبة في الموقف 3-C06). ولا يرجّح التنبيه أياً منها.'),
          follow: [
            { id: 'log', text: T('Request the telematics event log with logging and sending times', 'طلب سجل أحداث التتبّع بأوقات التسجيل والإرسال') },
            { id: 'wiring', text: T('Ask the vehicle examiner to check the door sensor and wiring', 'تكليف فاحص المركبة بفحص حسّاس الباب وأسلاكه') },
            { id: 'video', text: T('Have the video analyst review C4 from 01:18 to 01:22', 'تكليف محلل الفيديو بمراجعة الكاميرا C4 من 01:18 إلى 01:22') },
            { id: 'open', text: T('Record and keep open', 'التسجيل وإبقاء المسألة مفتوحة') }
          ] },
        { id: 'phone-gap', type: 'gap', lane: 'phone', from: '00:42:00', to: '01:36:00',
          title: T('No phone location for 54 minutes', 'لا مواقع للهاتف طوال 54 دقيقة'),
          text: T('No location points between 00:42 and 01:36, although the vehicle app was used at 01:19. The extraction cannot place the phone during the incident.', 'لا نقاط موقع بين 00:42 و01:36، رغم استخدام تطبيق المركبة عند 01:19. ولا يتيح المستخرَج تحديد موقع الهاتف أثناء الحادث.'),
          follow: [
            { id: 'network', text: T('Consider network location records under a separate authority', 'النظر في طلب سجلات مواقع الشبكة بسند قانوني مستقل') },
            { id: 'interview', text: T('Ask Person P-1 about the alarm notification at interview', 'سؤال الشخص P-1 عن إشعار الإنذار في المقابلة') },
            { id: 'open', text: T('Record and keep open', 'التسجيل وإبقاء المسألة مفتوحة') }
          ] },
        { id: 'cctv-gap', type: 'gap', lane: 'cctv3', gap: 'cg1',
          title: T('C4 recording gap of 3 min 30 s before smoke is first visible', 'انقطاع تسجيل الكاميرا C4 لمدة 3 دقائق و30 ثانية قبل ظهور الدخان'),
          text: T('C4 did not record from 01:24:00 to 01:27:30 (reference time). No camera covers bay 3-C07 in that period.', 'لم تسجّل الكاميرا C4 من 01:24:00 إلى 01:27:30 (بالتوقيت المرجعي)، ولا تغطي أي كاميرا الموقف 3-C07 في تلك الفترة.'),
          follow: [
            { id: 'audit', text: T('Request the recorder’s audit log for the gap', 'طلب سجل تدقيق المسجّل لفترة الانقطاع') },
            { id: 'canvass', text: T('Look for other cameras or dashcams covering 01:24 to 01:28', 'البحث عن كاميرات أخرى أو كاميرات مركبات تغطي الفترة من 01:24 إلى 01:28') },
            { id: 'open', text: T('Record and keep open', 'التسجيل وإبقاء المسألة مفتوحة') }
          ] },
        { id: 'sequence', type: 'pattern', events: ['t8', 'd14'],
          title: T('Voltage drop 90 s before smoke is first visible', 'انخفاض الجهد قبل ظهور الدخان بتسعين ثانية'),
          text: T('The 12 V voltage drops at 01:29:50; smoke is first visible on C4 at 01:31:20. Order alone does not show cause: an electrical fault can come before a fire, and a fire can damage wiring before smoke is visible at a distance.', 'ينخفض جهد بطارية 12 فولت عند 01:29:50، ويظهر الدخان لأول مرة على الكاميرا C4 عند 01:31:20. والتسلسل وحده لا يدل على السبب، فقد يسبق العطلُ الكهربائي الحريقَ، وقد يُتلف الحريق الأسلاك قبل أن يظهر الدخان من بعيد.'),
          follow: [
            { id: 'examiner', text: T('Ask the vehicle examiner to assess the electrical system', 'تكليف فاحص المركبة بتقييم النظام الكهربائي') },
            { id: 'lab', text: T('Read with the laboratory findings once validated', 'قراءته مع نتائج المختبر بعد اعتمادها') },
            { id: 'open', text: T('Record and keep open', 'التسجيل وإبقاء المسألة مفتوحة') }
          ] }
      ]
    }
  };
});
