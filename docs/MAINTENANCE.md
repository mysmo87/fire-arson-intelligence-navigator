# Content maintenance

The Fire & Arson Intelligence Navigator stays current through dated content releases. This file lists the work held back from Version 1.0 so that it can be picked up in later releases. Nothing in it is shown to visitors. Every item stays unpublished until it is verified at its own source.

## How an item is verified

1. Open the organisation's own page: the organiser for an event, the operating organisation for an implementation, the publisher for research or a standard.
2. Record the title in its original wording, the organisation, the date, the link and the date of verification in `public/data/evidence.js` (or in the events list of `public/data/pulse.js`).
3. Use only permitted access. A site whose terms forbid automated access, or which refuses automated requests, is read by hand, never by working around its controls.
4. Run `npm test`. The suite checks the sources, both languages, the wording rules and the maturity rules.

## Upcoming events awaiting verification

These 16 leads come from search index excerpts of each organiser's own site. The organiser pages could not be opened from the working environment, so none is verified, and none is published. Dates and places below are as the search excerpts state them and must be confirmed on the page listed. Remove a lead once its event has passed.

| Event (lead) | Organiser (as found) | Dates (unverified) | Place (unverified) | Page to check |
|---|---|---|---|---|
| Intersec Global 2027 | Messe Frankfurt Middle East | 2027-01-12 to 2027-01-14 | Dubai, United Arab Emirates | https://intersecglobal.ae.messefrankfurt.com/dubai/en.html |
| 79th AAFS Annual Scientific Conference | American Academy of Forensic Sciences (AAFS) | 2027-02-15 to 2027-02-20 | Orlando, Florida, United States | https://www.aafs.org/annual-conference |
| 37th Annual National Fire and Emergency Services Symposium and Dinner | Congressional Fire Services Institute (CFSI) | 2027-02-17 to 2027-02-18 | Washington, D.C., United States | https://cfsi.org/annual-symposium-and-dinner/ |
| Wildland-Urban Interface Conference 2027 | International Association of Fire Chiefs (IAFC) | 2027-03-23 to 2027-03-25 | Austin, Texas, United States | https://www.iafc.org/event/wuiconference/ |
| EENA Conference & Exhibition 2027 | European Emergency Number Association (EENA) | 2027-04-07 to 2027-04-09 | Malmö, Sweden | https://eena.org/eena-events/eena-conference-exhibition-2027/ |
| FDIC International 2027 | Clarion Events (Fire Engineering) | 2027-04-12 to 2027-04-17 | Indianapolis, Indiana, United States | https://www.fdic.com/ |
| 2027 SFPE European Conference & Expo on Fire Safety Engineering | Society of Fire Protection Engineers (SFPE) | 2027-04-14 to 2027-04-15 | Geneva, Switzerland | https://www.sfpe.org/europe27/home |
| Forensics Europe Expo 2027 | Forensics Europe Expo, part of Public Protection Week (operating company not confirmed on official site) | 2027-06-22 to 2027-06-23 | London, United Kingdom | https://www.forensicseuropeexpo.com/ |
| 6th International Fire Safety Symposium (IFireSS 2027) | University of Insubria, with Politecnico di Milano and the Como Fire Brigade (CIB W014 symposium series) | 2027-06-23 to 2027-06-25 | Como, Italy | https://ifiress2027.com/ |
| APCO 2027 Annual Conference & Expo | APCO International (Association of Public-Safety Communications Officials) | 2027-07-25 to 2027-07-28 | Anaheim, California, United States | https://www.apcointl.org/events/ |
| 2027 IAI 111th Educational Conference | International Association for Identification (IAI) | 2027-08-15 to 2027-08-21 | Dallas, Texas, United States | https://www.theiai.org/upcoming_conferences.php |
| Fire-Rescue International 2027 | International Association of Fire Chiefs (IAFC) | 2027-08-18 to 2027-08-20 | Anaheim, California, United States | https://www.iafc.org/fri/ |
| The Emergency Services Show 2027 | The Emergency Services Show (operating company not confirmed on official site) | 2027-10-06 to 2027-10-07 | Birmingham, United Kingdom | https://www.emergencyuk.com/ |
| SFPE Annual Conference & Expo 2027 | Society of Fire Protection Engineers (SFPE) | 2027-10-12 to 2027-10-14 | Minneapolis, Minnesota, United States | https://www.sfpe.org/events-education/conferences/conferences/annualconference |
| Symposium in the Sun 2027 | International Association of Fire Chiefs (IAFC), Volunteer & Combination Officers Section (VCOS) | 2027-11-10 to 2027-11-14 | St. Pete Beach, Florida, United States | https://www.iafc.org/event/symposium-in-the-sun-2027/ |
| IAEM Annual Conference 2027 | International Association of Emergency Managers (IAEM) | 2027-11-12 to 2027-11-18 | Colorado Springs, Colorado, United States | https://www.iaem.org/usconf/ |

The event leads from the first research round (`docs/research/2026-12-06/candidates_unverified.json`) are either published after verification on the organiser's site (the IAAI International Training Conference and the NFPA Conference & Expo) or listed above.

## Applications graded down for want of a primary source

Version 1.0 counts a source reported only through a secondary publication (such as INTERPOL Innovation Snapshots, which states that INTERPOL does not authenticate its contents) one level lower: operational use reported that way supports Emerging at most, and a pilot reported that way Experimental at most. The grade can return to its earlier level once the operating organisation's own publication confirms the deployment.

| Application | Graded in | Version 1.0 grade | Earlier grade | Primary source to seek |
|---|---|---|---|---|
| Callers sharing live video and location with emergency centres | Technologies (geographic intelligence), Outlook (connected response) | Emerging | Established | Korean National Police Agency |
| Linking people, groups and aliases across cases; bringing intelligence reports together | Use cases (arson intelligence: network, integration), Technologies (network analysis) | Experimental | Emerging | National Investigation Agency (India) |
| AI assistants for investigators; answering from legal codes and procedures | Use cases (AI and agentic: assistant, knowledge), Technologies (AI and machine learning), Outlook | Experimental | Emerging | Birbhum District Police, West Bengal |
| AI-assisted preparation of reports for human review | Use case (AI and agentic: reporting), Technologies (generative AI), Outlook | Experimental | Emerging | Singapore Police Force; the published text of California Senate Bill 524 |
| Transcribing interviews and statements | Use case (AI and agentic: statements), Technologies (generative AI), Outlook | Experimental | Emerging | National Police Agency of Mongolia |
| Drones flown remotely from docking stations | Technologies (drones), Outlook (drones and robotics) | Experimental | Emerging | NSW Police Force |
| Drones dispatched autonomously by public safety alerts | Technologies (drones), Outlook (connected response) | Experimental | Emerging | New York City Police Department |

Applications that rest on a secondary report of operational use keep Emerging under the same rule: the Hong Kong Police Force rescue app (Technologies and Outlook). Smoke dispersion forecasting stays Established, because the World Meteorological Organization describes its own warning and advisory system. Police ground robots stay Emerging on Europol's own report.

## Use cases without verified real-world evidence

All 31 use cases are kept. Four have no verified published evidence yet and show "Insufficient evidence": scene correlation (origin and cause), arson incident linkage (arson intelligence), financial motive analysis (insurance fraud) and chain of custody checks (AI and agentic investigation). Their illustrative showcases remain, labelled as such. Add a reference only once it is verified, and grade it on what the source shows.

## Primary sources that could not be reached

FDNY FireCast, West Midlands Fire Service, the ATF Bomb Arson Tracking System, the Insurance Fraud Bureau, the Hertfordshire AI pilot and EIOPA. Each is a candidate for a verified reference once its own page can be read.

## Industry Pulse sources read by hand

UL FSRI (its terms do not permit automated access), NFPA, IAAI, CTIF, IAFC and IFE (no current feed), ATF and INTERPOL (automated requests refused), Copernicus EMS and WMO (no current feed) and Europol (its feed carries no item dates). Review them in each content release. The USFA bulletin service refuses automated requests and is not polled; its blog feed is read automatically.
