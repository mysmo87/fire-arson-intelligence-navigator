'use strict';
/* =====================================================================
   FIRE & ARSON INTELLIGENCE NAVIGATOR: THE TRAINING DISTRICT (synthetic)
   One invented district shared by the domains that work on a map (01 emergency response,
   03 arson intelligence, 06 prevention and risk), so trainees meet the same streets, sectors
   and stations across the programme. No real place: names are generic and the geometry is
   drawn for teaching.

   Coordinates: a 1000 × 620 box, 1 unit = 12 m (the box is 12 km × 7.4 km). Maps are not
   mirrored in Arabic: a map shows a place, not reading order.
   Travel model for teaching: Manhattan distance at an average 40 km/h, plus turnout time.
   ===================================================================== */
(function (root, factory) {
  const W = factory();
  if (typeof module === 'object' && module.exports) module.exports = W;
  else root.FAIN_WORLD = W;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  return {
    schema: 'fain.world/1', id: 'district', synthetic: true,
    name: { en: 'Training District', ar: 'منطقة التدريب' },
    box: { w: 1000, h: 620 }, metresPerUnit: 12, speedKmh: 40, turnoutMin: 1.2,
    water: 'M0 372 C 120 392 210 452 292 506 C 352 546 398 584 426 620 L 0 620 Z',
    zoneTypes: {
      residential: { en: 'Residential', ar: 'سكني' },
      towers: { en: 'Residential towers', ar: 'أبراج سكنية' },
      oldtown: { en: 'Old town, mixed use', ar: 'المنطقة القديمة، استخدام مختلط' },
      mixed: { en: 'Mixed use', ar: 'استخدام مختلط' },
      commercial: { en: 'Commercial', ar: 'تجاري' },
      logistics: { en: 'Port and logistics', ar: 'الميناء والخدمات اللوجستية' },
      industrial: { en: 'Industrial', ar: 'صناعي' }
    },
    zones: [
      { id: 'A', type: 'residential', x: 30, y: 30, w: 268, h: 168 },
      { id: 'B', type: 'towers', x: 322, y: 30, w: 276, h: 168 },
      { id: 'H', type: 'residential', x: 622, y: 30, w: 348, h: 168 },
      { id: 'D', type: 'oldtown', x: 30, y: 222, w: 268, h: 136 },
      { id: 'C', type: 'mixed', x: 322, y: 222, w: 276, h: 176 },
      { id: 'E', type: 'commercial', x: 622, y: 222, w: 348, h: 176 },
      { id: 'G', type: 'logistics', x: 442, y: 422, w: 256, h: 168 },
      { id: 'F', type: 'industrial', x: 722, y: 422, w: 248, h: 168 }
    ],
    roads: [
      { id: 'north', name: { en: 'North Avenue', ar: 'الشارع الشمالي' }, d: 'M10 210 H990', major: true },
      { id: 'central', name: { en: 'Central Avenue', ar: 'الشارع المركزي' }, d: 'M300 410 H990', major: true },
      { id: 'west', name: { en: 'West Road', ar: 'الطريق الغربي' }, d: 'M310 10 V610', major: true },
      { id: 'east', name: { en: 'East Road', ar: 'الطريق الشرقي' }, d: 'M610 10 V610', major: true },
      { id: 'industrial', name: { en: 'Industrial Road', ar: 'الطريق الصناعي' }, d: 'M710 410 V610', major: false },
      { id: 'market', name: { en: 'Market Street', ar: 'شارع السوق' }, d: 'M30 290 H300', major: false },
      { id: 'creek', name: { en: 'Creek Road', ar: 'طريق الخور' }, d: 'M10 360 C 130 378 220 432 300 486', major: false },
      { id: 'harbour', name: { en: 'Harbour Road', ar: 'طريق الميناء' }, d: 'M440 506 H990', major: false }
    ],
    stations: [
      { id: 'S1', x: 310, y: 118, name: { en: 'Station 1, North', ar: 'المحطة 1، الشمال' }, appliances: 2 },
      { id: 'S2', x: 470, y: 300, name: { en: 'Station 2, Central', ar: 'المحطة 2، الوسط' }, appliances: 3 },
      { id: 'S3', x: 820, y: 300, name: { en: 'Station 3, East', ar: 'المحطة 3، الشرق' }, appliances: 2 },
      { id: 'S4', x: 850, y: 506, name: { en: 'Station 4, Industrial', ar: 'المحطة 4، الصناعية' }, appliances: 2 }
    ]
  };
});
