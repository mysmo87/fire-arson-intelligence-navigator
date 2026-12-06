# Industry Pulse and Outlook research: verification report (6 December 2026)

## Result

The research environment's network allowed only a few industry hosts. WebFetch runs through the same restricted network as the shell, so most fire-sector sites could not be opened: nist.gov, fsri.org, usfa.fema.gov, nfpa.org, atf.gov, firearson.com, ctif.org, iafc.org, trade press, Springer, ScienceDirect, and the JRC, DG ECHO and EFFIS sub-sites. Usable: ec.europa.eu, wmo.int, emergency.copernicus.eu, Europol and INTERPOL (PDFs only). undrr.org and oecd.org are allowed but return 403.

The files are honest but skewed: strong on EU wildfire policy, WMO early warning and law-enforcement technology; weak on fire investigation itself. No fire-sector 2027 event could be verified.

## Files

- feeds.json: 31 organisations, 4 feeds verified (all ec.europa.eu). Europol's feed has no item dates (fails). 26 not verified, mostly blocked hosts. Search-found candidates kept as `candidate_feed_url_unverified`.
- curated.json: 26 verified items: 7 standards and regulatory, 7 AI and technology, 6 implementations, 5 research, 1 event in 2027.
- outlook.json: 11 themes: 2 proven, 7 emerging, 2 speculative.
- candidates_unverified.json: 20 leads from search results only, none opened (2027 events such as FDIC, FRI, AAFS, NFPA C&E, IAAI ITC, Intersec, ESS, IFireSS; FSRI reports; NERIS; a NIST battery-sound AI study; OSAC fire subcommittee; CTIF fire investigation group; UK fire statistics). Each needs checking before use.

## Recommended feeds for automatic refresh

Only one feed is verified, official and current: European Commission Press Corner RSS (https://ec.europa.eu/commission/presscorner/api/rss), 10 dated items, newest 4 Dec 2026, none fire-related. Usable only with a keyword filter (wildfire, fire, rescEU, civil protection). The other three EC Newsroom feeds are stale (2021, 2024, 2024).

## What was verified

EU wildfire Communication COM(2026) 330 (25.3.2026); EU wildfire factsheet (March 2026); two EU tenders (FIEP secretariat, 8 Sep 2026; fire safety guidance for building electrification, 21 Feb 2025); five WMO items (2025 to 2026); three Europol Innovation Lab reports (2025); 12 items from INTERPOL Innovation Snapshots (Feb 2025 to Apr 2026); Copernicus EMS wildfire activations (Sep 2026); WWRP Conference 2027 (23 to 25 Aug 2027, Nanjing).

## To finish verification

Allow these exact hosts and rerun verification on feeds.json and candidates_unverified.json: www.firearson.com, www.atf.gov, www.nfpa.org, docinfofiles.nfpa.org, www.nist.gov, nist.gov, www.usfa.fema.gov, fsri.org, www.ctif.org, ctif.org, www.ife.org.uk, ife.org.uk, www.iafc.org, www.fireengineering.com, www.firerescue1.com, www.firehouse.com, link.springer.com, www.sciencedirect.com, civil-protection-humanitarian-aid.ec.europa.eu, joint-research-centre.ec.europa.eu, forest-fire.emergency.copernicus.eu, rapidmapping.emergency.copernicus.eu, www.gov.uk, www.fdic.com, aafs.org, www.easychair.org, intersecglobal.ae.messefrankfurt.com. NFCC and ENFSI domains were not confirmed by any search; confirm them first. Alternatively, run feed verification from the scheduled GitHub Action, which has open internet access.

## Caveats

- 12 of 26 curated items come from INTERPOL Innovation Snapshots, a newsletter whose disclaimer says INTERPOL does not authenticate its contents. Treat as secondary; replace with the operating agency's own page where possible.
- Europol reports state only the year 2025.
- WMO Air Quality and Climate Bulletin: landing page only; full PDF not opened.
- The only verified 2027 event (WWRP) is indirectly relevant. Fire-sector 2027 events are unverified; some have conflicting dates or only third-party sources.
- Outlook grades reflect verified evidence only. The two proven grades are police drone scene documentation and satellite wildfire mapping, not firefighting drones. Camera networks, battery and EV fire investigation and digital forensics in fire investigation would likely move up once fire-sector sources can be reached.
- Product and supplier names were left out; no em dashes; all JSON files parse.
