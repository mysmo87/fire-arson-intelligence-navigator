/* Verified seed content for concepts 09 to 13. Every item was opened and checked on 6 December 2026:
   source, title, organisation and date as the source states them. Nothing here is illustrative except
   where a board says so (technology grade counts). Network limits in the research environment meant
   several key publishers (IAAI, ATF, NFPA, NIST, USFA, UL FSRI) could not be opened; their feeds are
   verified from the live site in Phase D. */
(function () {
  const V = '6 Dec 2026';

  /* concept 09: the latest Pulse items on the home page and one Outlook theme */
  window.ITEMS = [
    { cat: 'implementation', title: 'Copernicus EMS rapid mapping activations for wildfires in Greece, Croatia and Spain', org: 'Copernicus EMS', date: '15 Sep 2026', verified: V },
    { cat: 'research', title: 'The Long Shadow of Wildfires: Smoke, Air Quality and Health', org: 'World Meteorological Organization', date: '19 Jun 2026', verified: V },
    { cat: 'standard', title: 'Communication on integrated wildfire risk management, COM(2026) 330', org: 'European Commission', date: '25 Mar 2026', verified: V }
  ];
  window.OL = { g: 'em', theme: 'Generative AI in investigations, with governance',
    statement: 'Police services have begun using generative AI for transcription and report drafting; lawmakers are responding with disclosure rules.',
    org: 'INTERPOL; Europol; State of California', date: '2025 to 2026' };

  /* concept 10: real-world applications of predictive inspection targeting. None verified, so the section says so */
  window.REAL = [];

  /* concept 11: computer vision, maturity by application */
  window.MAT = [
    { app: '3D scene documentation from drone imagery', g: 'pv', org: 'INTERPOL Innovation Snapshots', title: 'NYPD drone use for 3D scanning and mapping of scenes since 2018', date: 'Feb 2025' },
    { app: 'AI interpretation of live camera networks', g: 'em', org: 'INTERPOL Innovation Snapshots', title: 'New York MTA examining AI across more than 15,000 cameras', date: 'Feb 2026' },
    { app: 'Detecting manipulated images and video', g: 'em', org: 'UK Government, reported by INTERPOL', title: 'Deepfake detection evaluation framework', date: 'Apr 2026' },
    { app: 'Automated reading of fire patterns', g: 'sp', org: 'No published evidence verified yet', title: 'flagged for the next research release', date: '' }
  ];

  /* concept 12: Industry Pulse */
  window.PULSE = {
    status: 'Every item dated and attributed · automatic feeds refresh every 6 hours',
    items: [
      { cat: 'implementation', date: '2026-09-15', title: 'Copernicus EMS rapid mapping activations for wildfires in Greece, Croatia and Spain', org: 'Copernicus Emergency Management Service', host: 'emergency.copernicus.eu', verified: V, tags: ['Geographic intelligence', 'Emergency response'] },
      { cat: 'standard', date: '2026-09-08', title: 'Technical Secretariat for the Fire Information Exchange Platform (FIEP): call for tenders', org: 'European Commission, DG GROW', host: 'ec.europa.eu', verified: V, tags: ['Prevention and risk'] },
      { cat: 'research', date: '2026-06-19', title: 'The Long Shadow of Wildfires: Smoke, Air Quality and Health', org: 'World Meteorological Organization, WMO Bulletin', host: 'wmo.int', verified: V, tags: ['AI and ML', 'Predictive analytics'] },
      { cat: 'innovation', date: '2026-04', title: 'Project SynthWave PLUS expands global response to synthetic media', org: 'INTERPOL Innovation Centre', host: 'interpol.int', verified: V, tags: ['Digital forensics', 'Generative AI'] },
      { cat: 'standard', date: '2026-03-25', title: 'Communication on integrated wildfire risk management, COM(2026) 330', org: 'European Commission', host: 'ec.europa.eu', verified: V, tags: ['Predictive analytics', 'Origin and cause'] },
      { cat: 'implementation', date: '2026-02', title: 'Local police in Australia trial remote-operated drones', org: 'NSW Police Force, reported by INTERPOL', host: 'interpol.int', verified: V, tags: ['Robotics and drones'] },
      { cat: 'innovation', date: '2026-02', title: 'Mongolian police integrate AI into investigative procedures', org: 'National Police Agency of Mongolia, reported by INTERPOL', host: 'interpol.int', verified: V, tags: ['Generative AI'] }
    ],
    events: [
      { start: '2027-08-23', title: 'WWRP Conference 2027: Advancing Weather Science for Resilient Societies', org: 'World Meteorological Organization', where: 'Nanjing', range: '23 to 25 Aug' }
    ],
    eventsNote: 'Fire investigation events for 2027 are added when organisers publish their dates.',
    standards: [
      { title: 'California requires transparency in AI-drafted police reports (SB 524)', org: 'State of California, reported by INTERPOL', date: 'Dec 2025' },
      { title: 'UK develops deepfake detection evaluation framework', org: 'UK Government, reported by INTERPOL', date: 'Apr 2026' },
      { title: 'Guidance on fire safety linked to the electrification and renovation of buildings', org: 'European Commission, DG ENER', date: 'Feb 2025' }
    ],
    sources: [
      { name: 'European Commission press corner', note: 'feed verified', st: '' },
      { name: 'Copernicus EMS', note: 'listing, no feed', st: 'off' },
      { name: 'World Meteorological Organization', note: 'curated', st: 'off' },
      { name: 'INTERPOL Innovation Centre', note: 'curated', st: 'off' },
      { name: 'IAAI', note: 'to verify', st: 'c' },
      { name: 'ATF', note: 'to verify', st: 'c' },
      { name: 'NFPA', note: 'to verify', st: 'c' },
      { name: 'NIST', note: 'to verify', st: 'c' },
      { name: 'USFA', note: 'to verify', st: 'c' },
      { name: 'UL Fire Safety Research Institute', note: 'to verify', st: 'c' }
    ]
  };

  /* concept 13: Outlook themes, graded by the evidence that could be verified */
  window.TH = [
    { g: 'pv', theme: 'Satellite wildfire monitoring and damage mapping', statement: 'EU satellite services give emergency managers routine wildfire detection, mapping and on-demand rapid damage assessment.', org: 'Copernicus EMS; European Commission', date: 'Mar to Sep 2026', tech: [['pin', 'Geographic intelligence']] },
    { g: 'pv', theme: 'Drones for scene documentation', statement: 'Police services use drones for aerial scene documentation and 3D mapping; the NYPD has done so since 2018.', org: 'INTERPOL Innovation Snapshots; Europol', date: '2025', tech: [['drone', 'Robotics and drones'], ['eye', 'Computer vision']] },
    { g: 'em', theme: 'Generative AI in investigations, with governance', statement: 'Police services have begun using generative AI for transcription, report drafting and legal guidance, and lawmakers are responding with disclosure rules.', org: 'INTERPOL; Europol; State of California', date: '2025 to 2026', tech: [['genai', 'Generative AI'], ['agent', 'Agentic AI']] },
    { g: 'em', theme: 'AI for fire detection and early warning', statement: 'Satellite monitoring and smoke forecasting are operational; AI fire modelling and detection are in research and planned EU capability.', org: 'European Commission; WMO', date: 'Mar to Jun 2026', tech: [['cpu', 'AI and ML'], ['trend', 'Predictive analytics']] },
    { g: 'em', theme: 'Battery and electric vehicle fires', statement: 'Regulators recognise that batteries, solar and charging infrastructure change building fire risk, and are preparing guidance.', org: 'European Commission, DG ENER', date: 'Feb 2025', tech: [['origin', 'Origin and cause']] },
    { g: 'sp', theme: 'Digital twins for incident response', statement: 'EU policy promotes digital twins to simulate wildfire risk; their use in live incident response is not yet evidenced.', org: 'European Commission, COM(2026) 330', date: 'Mar 2026', tech: [['twin', 'Digital twins']] },
    { g: 'sp', theme: 'More autonomous robots in emergency work', statement: 'Foresight work expects AI to drive a next wave of more autonomous robots and drones; uptake in law enforcement is still limited but growing.', org: 'Europol Innovation Lab, The Unmanned Future(s)', date: '2025', tech: [['drone', 'Robotics and drones'], ['cpu', 'AI and ML']] }
  ];
})();
