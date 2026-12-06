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
      url: 'https://emergency.copernicus.eu/news' },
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
      title: "New York Police pioneer 'Drone as First Responder' programme" },
    { id: 'ev-korea-reporting', kind: 'implementation', date: '2025-02', org: 'Korean National Police Agency', ...IS51,
      title: 'Korean Police: real-time reporting technology to aid victims' },
    { id: 'ev-interpol-dfeg', kind: 'event', date: '2025-08', org: 'INTERPOL Digital Forensics Expert Group', ...IS54,
      title: 'Digital forensics experts explore AI, deepfakes, and evolving digital threats' },
    { id: 'ev-hk-rescue', kind: 'implementation', date: '2025-08', org: 'Hong Kong Police Force', ...IS54,
      title: "Hong Kong Police Force's smart rescue ecosystem" },
    { id: 'ev-ca-sb524', kind: 'standard', date: '2025-12', org: 'State of California', ...IS56,
      title: 'California requires transparency in AI-drafted police reports (Senate Bill 524)' },
    { id: 'ev-nsw-drones', kind: 'pilot', date: '2026-02', org: 'NSW Police Force', ...IS61,
      title: 'Local police in Australia trial remote-operated drones' },
    { id: 'ev-mongolia-ai', kind: 'pilot', date: '2026-02', org: 'National Police Agency of Mongolia', ...IS61,
      title: 'Mongolian police integrate AI into investigative procedures' },
    { id: 'ev-mta-cv', kind: 'pilot', date: '2026-02', org: 'New York Metropolitan Transportation Authority', ...IS61,
      title: "Monitoring threat in New York's urban transit using AI" },
    { id: 'ev-uk-deepfake', kind: 'standard', date: '2026-04', org: 'UK Government', ...IS62,
      title: 'UK develops deepfake detection evaluation framework' },
    { id: 'ev-synthwave-plus', kind: 'research', date: '2026-04', org: 'INTERPOL Innovation Centre', url: IS62.url,
      title: 'Project SynthWave PLUS expands global response to synthetic media' },
    { id: 'ev-india-legal', kind: 'implementation', date: '2026-04', org: 'Birbhum District Police, West Bengal', ...IS62,
      title: 'AI app for real-time legal guidance in India' }
  ].map(x => ({ verified: V, via: null, ...x, via: x.via || null }));

  return { schema: 'fain.evidence/1', verified: V, items, byId: id => items.find(x => x.id === id) || null };
});
