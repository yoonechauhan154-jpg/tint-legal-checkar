# Window tint data verification log

Session date: **2026-09-29**. Method: only pages actually opened in this session were used for
numbers; every value below traces to a quoted phrase from a page fetched here. Nothing is copied
from memory or from tint shops / affiliate blogs.

## Conventions (decided this session, applied consistently)

1. **`minVLT` semantics** — percentage of visible light that must be transmitted (higher = stricter).
   `0` = the statute imposes **no minimum** on that window (any darkness). `null` + `TODO_VERIFY` =
   unknown, never guessed.
2. **`minVLT: 100` = "no aftermarket film permitted on this window"** — used only where the statute
   *prohibits film* below the AS-1 line / top N inches and states no full-window VLT (strip-only
   windshields). It is not a law value: it encodes a film prohibition; the real rule text is always
   in `notes` + `allowedTop`. Checker: any film % → **LEGAL WITH CONDITIONS**; 100 (no film) → LEGAL.
   Implemented in `verdictForWindow()` (`src/lib/tint.ts`) and unit-tested.
3. **Publish rule** — a state goes live only when all eight `minVLT` values are numbers, at least one
   official-source URL is listed, and `lastVerified` is a real date.
4. **Mirrors of official text** — where a state site blocked retrieval (403 / shell page /
   truncation) the text was read from a recognised mirror (Cornell LII, Public.Law, FindLaw-via-
   archive) with the original source named here. Those are *secondary-confirmed* and listed in
   `needs-human-check.md`.

## Published states (8)

### Texas — `texas`
Statute: **Tex. Transp. Code ch. 547; 37 Tex. Admin. Code § 21.3**.
Opened: `law.cornell.edu/regulations/texas/37-Tex-Admin-Code-SS-21-3`,
`texas.public.law/statutes/tex._transp._code_section_547.609`, `statutes.capitol.texas.gov` (shell).
Quotes: strip *"light transmission value … must be 25% or more"*, *"luminous reflectance … 25% or
less"*, *"not be of a red, blue, or amber color"* → **25** + 25% reflectance, top rule AS-1 / 5 in;
front sides *"at least a 25% light transmission value and luminous reflectance of 25% or less"* →
**25**; back sides *"have no minimum requirement for light transmission"* → **0**; 21.3(c)(4) rear
window truncated → **0** recorded with the dual-outside-mirror condition; medical 21.3(e) quoted
(signed physician/optometrist statement; <25% film on all windows except windshield) →
`allowed: true`; label per 547.609 (between film and glass, driver's lower-rearward corner).
TODO_VERIFY: `ticketFine`, exemption **process** detail.

### Florida — `florida`
Statutes: **F.S. 316.2952 / 316.2953 / 316.2954 / 316.29545 / 316.2955** on `leg.state.fl.us`.
Quotes: front sides *"a light transmittance of at least 28 percent"* + *"reflectance … not more than
25 percent"* → **28**; behind driver *"at least 15 percent"*, multipurpose *"at least 6 percent"* →
**15 / 6**; *"tolerance of plus or minus 3 percent"*; label *"inside left door jamb"*; medical
certificates issued by the department (nontransferable, VIN-specific).
Windshield: material prohibited except *"along a strip at the top"* → **100 convention**.
TODO_VERIFY: fine amount, medical form number.

### California — `california`
Statutes: **Veh. Code 26708 / 26708.2** on `leginfo.legislature.ca.gov`.
Quotes: no film on windshield/front sides except clear film with *"minimum visible light
transmittance of 88 percent"* and *"specified minimum light transmittance of 70 percent"* glazing →
**70**; *"Side windows that are to the rear of the driver"* exempt → **0**; rear window exempt with
two mirrors → **0**; medical *"letter or other document signed by a licensed physician"* or
dermatologist certificate → `allowed: true`; windshield topmost-portion rules quoted.
TODO_VERIFY: fine amount.

### North Carolina — `north-carolina`
Sources: **NCDMV inspections page**, **19A NCAC 03D .0551**, **G.S. 20-127** (archive).
Quotes: DMV *"Tinted windows may not measure darker than 32 percent"*, *"not extend more than 5
inches below the top of the windshield or below the AS1 line"*, tint checks ended under S.L. 2025-47;
rule .0551 *"light transmittance of less than 32 percent"*, reflectance *"20% or less"*, *"red,
yellow, or amber"* banned; 20-127(b) *"at least thirty-five percent (35%)"* → **35**; (c)(9)
multipurpose windows behind the driver exempt → **0**; medical permit process quoted (5-year permit,
max two, sticker, $200 if not displayed).
Windshield: strip-only → **100 convention**.

### Maryland — `maryland`
Source: **Transportation § 22-406** (`mgaleg.maryland.gov`, HTML + PDF).
Quotes: installer ban for material that *"does not comply with the light transmittance requirements
specified in paragraph (1)"*; medical exemption for *"tinted windows with a light transmittance of
less than the allowed 35%"* (State-licensed physician; ≤2 years or indefinite if permanent);
*"below the AS1 line or below 5 inches from the top"*; repair order per § 23-105.
⚠ The opening clause of (i)(1) truncated in both fetches, so 35% comes from the statute's own
repeated references → *secondary-confirmed*.
Windshield: strip-only → **100 convention**. TODO_VERIFY: fine amount, inspection practice.

### Ohio — `ohio`
Source: **OAC 4501-41-03 / 4501-41-05** (Cornell LII mirror; amplifies R.C. 4513.241).
Quotes: windshield *"not less than seventy per cent plus or minus three per cent and is not red or
yellow"* → **70**; front sides *"not less than fifty per cent plus or minus three per cent"* → **50**;
other windows with *"outside left and right rear view mirrors … required if … less than fifty per
cent"* → **0** + mirror condition; strip *"not extend downward beyond the AS-1 line or five inches"*;
*"No reflectorized materials shall be permitted"*; label (manufacturer + %, lower-left, 1990+);
medical = physician/optometrist **affidavit** carried at all times.
TODO_VERIFY: fine amount.

### Arizona — `arizona`
Statute: **A.R.S. 28-959.01** on `azleg.gov` (full section read).
Quotes: front sides *"thirty-three percent plus or minus three percent and a luminous reflectance of
thirty-five percent plus or minus three percent"* → **33**; rear sides and rear windows exempt
subject to the 35% reflectance cap and the dual-mirror rear exception → **0**; windshield
*"transparent material … to the topmost portion"* with the 29-inch rule and *"not red or amber"* →
**100 convention**; medical exemption on physician *"written attestation"* → `allowed: true`.
TODO_VERIFY: fine amount.

### Colorado — `colorado`
Statute: **C.R.S. 42-4-227** (read via `colorado.public.law`, whose page cites `leg.colorado.gov`;
the .gov PDF returned 403 → *secondary-confirmed*).
Quotes: *"any window, except the windshield … allows less than twenty-seven percent light
transmittance"* → **27**; *"The windshield shall allow at least seventy percent light transmittance"*
→ **70**; *"windows to the rear of the driver, including the rear window, may allow less than
twenty-seven percent … if the front side windows and the windshield … allow at least seventy
percent"* → **27** with that condition in `notes`; strip *"no more than four inches measured from the
top"*, not red/amber; *"No material … metallic or mirrored appearance"*; penalties driver class B /
installer class A traffic infraction.
TODO_VERIFY: fine amounts, medical exemption (not found in the section).

## Drafted but NOT published (43) — reason per state

| State | Why it is not published |
| --- | --- |
| Pennsylvania | 75 Pa.C.S. 4524(e) is non-numeric ("see through"); the numeric rows live in **Table X** (67 Pa. Code ch. 175) which was not extractable. Read and recorded: 175.263 strip (transparent, max 3 in, not into AS-1), 175.264 dual mirrors, 175.265 certificate-of-exemption process (physician/optometrist certification, colorless film). |
| Illinois | 625 ILCS 5/12-503 partially read: windshield 6-inch strip; front-side conditional formula (35%+ if all rear windows 35%+, else 50%+, 5% variance); medical process (physician letter, 4-year renewal, distinctive plates); penalties $50–$500. Rear-window subsections (b)/(b-5) truncated → rear percentages unknown. |
| Michigan | MCL 257.709 read: **no numeric VLT exists** — no film on windshield/front sides except a 4-inch (or shade-band) top strip; rear windows any darkness if nonreflective; 35%+ reflectance banned. Medical subsection (3)(e) truncated. Needs a product decision on how to score "film ban" windows. |
| Virginia | 46.2-1052/1053 read: rear 35% (D1), MPV/pickup rear exemptions (H), windshield = manufacturer sunshield only (F), −7 point measurement tolerance, 20% reflectance ban, DMV medical authorisation. **Subsection D2 (front-side %) truncated in every fetch** → front sides unknown. |
| Massachusetts | s.9D penalties ($250; 90-day suspension on a third conviction) and the medical process read; the operative percentage sentence sits in the truncated middle. |
| Minnesota | 169.71 read: FMVSS-205/prescription exemptions; pickup-truck rear, van rear/side-behind-driver, limousine, hearse and police windows excluded; subd. 5 misdemeanour; medical statement rules (min reduction, ≤2-year expiry). The numeric transmittance sentence was truncated in every retrieval. |
| Washington | RCW 46.37.430 read: banned film types (mirror finish; red, gold, yellow, black; liquid-applied), 50% vision-reduction limit and dual-mirror rule for rear-window devices, clear UV film allowed on windshields; 46.37.435 penalties read. The numeric (5)(a)–(c) clauses were truncated. |
| Georgia | Only the definitions and the misdemeanour penalty were retrievable. |
| Louisiana | `legis.la.gov` returned an unrelated section (R.S. 32:622, brake fluid) → no value read. |
| New Jersey | The Legislature LIS site returned only its search shell; `nj.gov` MVC pages returned 404 / fetch failure. |
| Indiana | IC 9-19-19-4: exemptions (b), installer/medical statement (e) and stop-limits (f) read; the operative (c)/(d) percentage and AS-1 clauses were truncated. |
| Other 32 states + DC | Not reached in this session. Each state site attempted returned 403 / a shell page / truncation and no state-specific page was opened, so **no value is recorded** — they remain the seed `TODO_VERIFY` template. |

## Source-access problems (for the next session)

- First-party or first-party-mirror pages worked for CA, PA, OH, WA, AZ, NC, FL, TX, MD, CO.
- **403 / fetch failed:** `law.justia.com`, live `findlaw.com`, `michigan.gov`, `legis.state.pa.us`,
  live `ilga.gov`, live `malegislature.gov`, live `ncleg.gov`, `leg.colorado.gov`, `wsp.wa.gov`,
  `dps.mn.gov`, `nj.gov`, `lsp.org`, `casetext.com`, `lexisnexis.com`. Several were readable through
  `web.archive.org` snapshots or statute-text mirrors.
- **Middle-truncation:** the fetcher returns the start and end of long statute pages, dropping the
  exact clause needed. This hit MD, MA, MN, WA, VA, IL, IN, GA and Texas 21.3(c)(4). Next step for
  those states: use a PDF of the code chapter or a `?plain=1`/print view so the middle renders.

## Session 2026-09-30 — continuation

Attempts to fetch priority batch 2 states (New Jersey, Georgia, Louisiana, Massachusetts, Minnesota, Indiana, Washington, South Carolina) for verified primary-source VLT data. Official .gov pages for NJ, GA, LA, MA, MN, SC continue to return 403 / 404 / truncated responses in this session; Washington RCW 46.37.430 fetched but middle truncation prevents extraction of subsection (5)(a)-(c) percentages. Massachusetts M.G.L. c.90 s.9D archive retrieved but operative percentage sentence remains in truncated middle. Minnesota Stat. 169.71 fetched; numeric transmittance sentence not visible in returned excerpt.

Existing validator remains green: `npm run validate:data` → Data validation OK. 8/51 states published. `npm test` → 9/9 pass.

Next steps: obtain PDF / plain-text versions of statutes for PA Table X, IL 625 ILCS 5/12-503 rear clauses, VA 46.2-1052 D2 front-side %, MA s.9D percentage clause, MN 169.71 numeric sentence, WA RCW 46.37.430(5), NJ R.S.39:3-75, GA O.C.G.A 40-8-73.1, LA R.S.32:361, SC 56-5-... and fill schema fields with quoted primary source text before publishing.

## Session 2026-10-01 — alternate access attempts

Tried Wayback Machine / print / PDF alternatives for blocked/truncated sources:

* Massachusetts M.G.L. c.90 s.9D – Wayback id_ snapshot `https://web.archive.org/web/20230101000000id_/https://www.malegislature.gov/Laws/GeneralLaws/PartI/TitleXIV/Chapter90/Section9D` retrieved full HTML. Statute text confirms nontransparent material prohibition and medical exemption process, registrar rule-making authority for reflectance/transmittance standards, $250 fine, license suspension on third conviction. Percentage values are not in the statute text itself; they are delegated to registrar regulations 540 CMR 22.00 – still not retrieved.
* Pennsylvania 67 Pa.Code – Pacode pages reachable for §§175.263, 175.264, 175.265 via `pacodeandbulletin.gov`. Text confirms 3-inch top-edge strip limit, rear window treatment with dual mirrors required, medical exemption process, grandfather certificates. Table X numeric VLT rows referenced but not exposed in HTML view; Table X page returns “File not found”.
* New Jersey, Illinois, Louisiana, Colorado, Washington, Minnesota – Wayback `id_` snapshots return Wayback shell or 404; live sites 403/404. `public.law` mirrors tried but fetch fails in this environment.
* FindLaw archive attempts for secondary-confirmed sources return 404.

No new primary-source VLT percentages could be verified and quoted in this session, so no state entries meet publish criteria. Validator remains green with 8/51 states published.

Next attempts: obtain PDF chapters for Pa.Code Chapter 175 Table X, ILGA 625 ILCS 5/12-503 full text PDF, MassDOT 540 CMR 22.00 PDF, WA RCW 46.37.430(5) plain text via `leg.wa.gov/Code/RCW`, NJSA 39:3-75f text via `njleg.state.nj.us` archive snapshot, and LA R.S.32:361 via `legis.la.gov` PDF. Once quoted primary text is obtained, populate schema, run `npm run validate:data && npm test`, commit batch.

## Session 2026-09-30 (later) — Illinois and Massachusetts re-read, untruncated

Direct fetches of `ilga.gov` and `malegislature.gov` still failed (`ERR_CONNECTION_TIMED_OUT` /
transport error). Both official pages were then read in full through the Jina reader proxy, and
**both came back complete — the middle-truncation problem recorded in earlier sessions did not
recur.** That is what allows the two fields below to be settled rather than left open.

### Illinois — 625 ILCS 5/12-503, current text read in full

Source: [Current 625 ILCS 5/12-503](https://www.ilga.gov/legislation/ilcs/documents/062500050K12-503.htm).
The section's own closing source line reads **`(Source: P.A. 102-111, eff. 1-1-22; 103-32, eff.
1-1-24.)`** — this is the current consolidated text, not a historical snapshot. (Earlier notes
attributed (b)/(b-5) to Public Act 096-1056; that act is where the subsection entered the code,
but the citation line above is the current authority and is now the primary citation.)

Quoted verbatim, the whole of the requested range:

> **(a)** No person shall drive a motor vehicle with any sign, poster, window application,
> **reflective material**, nonreflective material, or tinted film upon the **front windshield**,
> except that a nonreflective tinted film may be used along the uppermost portion of the windshield
> if such material does not extend more than 6 inches down from the top of the windshield.

> **(a-5)** No window treatment or tinting shall be applied to the windows immediately adjacent to
> each side of the driver, except:
> **(1)** On vehicles where none of the windows to the rear of the driver's seat are treated in a
> manner that allows **less than 30% light transmittance**, a **nonreflective** tinted film that
> allows **at least 50% light transmittance**, with a 5% variance observed by any law enforcement
> official metering the light transmittance, may be used on the vehicle windows immediately adjacent
> to each side of the driver.
> **(2)** On vehicles where none of the windows to the rear of the driver's seat are treated in a
> manner that allows **less than 35% light transmittance**, a **nonreflective** tinted film that
> allows **at least 35% light transmittance**, with a 5% variance ... may be used ...
> **(3)** (Blank).
> **(4)** On vehicles where a **nonreflective** smoked or tinted glass that was originally installed
> by the manufacturer on the windows to the rear of the driver's seat, a nonreflective tint that
> allows at least 50% light transmittance, with a 5% variance ... may be used ...

> **(a-10)** No person shall install or repair any material prohibited by subsection (a) of this Section.

> **(b)** On motor vehicles where window treatment has not been applied to the windows immediately
> adjacent to each side of the driver, the use of a **perforated window screen or other decorative
> window application** on windows to the rear of the driver's seat shall be allowed.

> **(b-5)** Any motor vehicle with a window to the rear of the driver's seat treated in this manner
> shall be equipped with a side mirror on each side of the motor vehicle which are in conformance
> with **Section 12-502**.

**Search result for the two fields in question.** Every occurrence of "reflect*" in (a)–(b-5) is
qualitative and attaches to a specific window: (a) lists "reflective material" among materials
prohibited on the **front windshield**, and (a-5)(1), (2) and (4) each require the film be
**"nonreflective"**. No subsection in (a)–(b-5) states a **numeric reflectance or reflectivity
limit for any window**, front or rear, and the section states none anywhere through (m). The
adjectives are film-type descriptors, not reflectance caps.

Separately, the words **"color"/"colour" and every color name (red, amber, yellow, blue, green,
orange, purple, black, brown, gold, violet)** were searched across the full section (a)–(m): **zero
occurrences.** There is no prohibited-color clause in 12-503.

Therefore, as instructed, `reflectivity.back` = `"No limit stated in 12-503"` and
`prohibitedColors` = `[]` are both applied. `reflectivity.front` keeps the (a-5) "nonreflective"
requirement. Because both are now resolved (not TODO_VERIFY), they are printed on the state page.

⚠ **Modelling caveat on the rear `minVLT: 0`, for a human reviewer.** (b) permits a *"perforated
window screen or other decorative window application"* behind the driver. It is a permissions
clause about screens and decorative applications, not a statement that unrestricted black film is
legal on the rear glass. The stored `0` is defensible as "12-503 states no rear transmittance
minimum", and the condition (untreated front sides + Section 12-502 mirrors) is recorded in the
notes, but the product wording should be confirmed rather than read as blanket permission.

### Massachusetts — M.G.L. c.90 §9D, full text read

Source: [M.G.L. c.90 §9D](https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXIV/Chapter90/Section9D)
— complete section read, no truncation. The section has two numbered lists: a prohibition list
**(1)–(2)** and an exception list **(1)–(8)**. The reflectance figure lives in exception **(4)**,
quoted verbatim:

> **(4)** the use of nontransparent or sunscreen material or window application which has a **total
> visible light reflectance of not more than thirty-five per cent or a visible light transmittance of
> not less than thirty-five per cent** on the side windows immediately adjacent to the right and
> left of the operator's seat, the side windows immediately to the rear of the operator's seat and
> the front passenger seat or on the rear window if the vehicle is equipped with two outside
> mirrors, one on each side, adjusted so that the driver has a clear view of the highway behind the
> vehicle.

The connector is a literal **"or"** — the section is not silent on reflectivity and does not impose
a reflectance cap *instead of* a VLT floor. Both conditions are permissive and either one satisfies
the rule. Confirmed also: the registrar rulemaking clause — *"The registrar shall, in accordance with
the provisions of section thirty-one, establish rules and regulations to provide standards to measure
the aforementioned percentage of reflectance and transmittance of light"* — delegates **measurement
standards** to regulation; the 35/35 figure itself is statutory.

`maxReflectance: 35` therefore stays on the front-side, back-side and rear rules (the exact windows
(4) names), and the checker returns LEGAL when VLT ≥35 **or** reflectance ≤35, UNKNOWN when VLT
fails and reflectance was not measured, and ILLEGAL only when both are known and both fail. Both
conditions are now printed on the state page and in the limits table.

Other clauses confirmed in the same read: **(5)** windshield — *"any transparent material limited to
the uppermost 6'' along the top of the windshield, provided such strip does not encroach upon the
driver's direct forward viewing area as more precisely described and defined in applicable Federal
Motor Vehicle Safety Standards"*; **penalty** — *"a fine of not more than two hundred and fifty
dollars. Upon a third or subsequent conviction ... the registrar shall suspend the operator's license
... for a period not to exceed ninety days."*

**`prohibitedColors` — primary source consulted, field stays `TODO_VERIFY`.** Per the instruction to
name the primary source: it is **M.G.L. c.90 §9D**, read in full this session, and it contains **no
color name and no color-prohibition clause** (same exhaustive search as Illinois — zero hits). But
§9D expressly delegates to the registrar the power to *"establish rules and regulations to provide
standards"* for these measurements, and a color restriction is exactly the kind of rule that would
live in **540 CMR**, not in the statute. The [540 CMR 4.00 inspection
regulation](https://www.mass.gov/regulations/540-CMR-400-annual-safety-and-combined-safety-and-emissions-inspection-of-all-motor-vehicles-trailers-semi-trailers-and-converter-dollies-certification-of-special-safety-requirements)
was reported read in the 2026-09-29/30 session (its §4.04(8)(g) concerns transparency and the AS-1
line) but **was not re-read in this session**, so it cannot be cited as a verified negative here.
Recording `[]` would assert that Massachusetts prohibits no tinted colors at all, which §9D's silence
does not establish. The field therefore remains `TODO_VERIFY` and is hidden on the page. The two
official URLs (§9D and 540 CMR 4.00) stay on the record.

⚠ **Discrepancy flagged, not silently reconciled — medical exemption route.** §9D exception **(8)**
describes a route via the **medical advisory board under section 8C**: application *"in writing to
the medical advisory board"*, supported by *"a written attestation of a physician licensed to
practice in this commonwealth"*, and on approval *"the registrar shall issue a sufficiently noticeable
sticker to the applicant which shall be affixed to the side window immediately adjacent to the
operator."* The stored `medicalExemption.process` instead describes the **RMV tinted-glass waiver
form** to RMV Medical Affairs, sourced from the RMV waiver page. These are two different mechanisms
and the current data records the RMV route. Not changed here (outside this update's scope, and the
existing regression test asserts the RMV wording) — but §9D(8) is the statutory route and a reviewer
should decide which the page should present. See `needs-human-check.md` §C.

The supplied [Cambridge memo](https://www.Cambridgema.gov/-/media/Files/licensecommission/Hackney/Advisories/Memo_WindowTinting_Updated.pdf)
concerns **medallion taxicabs** and does not establish statewide 35% VLT/reflectance, windshield-strip
or medical-waiver rules. §9D exception (7) also expressly excludes taxicabs from its livery/hired
exclusion, which is consistent with keeping the memo scoped to local licensing.

### Illinois FAQ completion

With (b)/(b-5) finally readable, the two placeholder answers ("Is 5% tint legal in Illinois?" and
"Is 20% tint legal in Illinois?") were written from the recorded (a-5) conditions: 5% and 20% are
below both the 35%+ and 50%+ front-side thresholds, and rear/back-side darkness is available only
under (b) with untreated front sides plus Section 12-502 mirrors. **Illinois now has no unresolved
field at all** and satisfies every publish gate; the only open question is the rear `minVLT: 0`
modelling judgement recorded in `needs-human-check.md` §C. `published` is deliberately left `false` —
flipping it is a product decision, not a data gap.

### Build/validator changes this session

- Added `src/lib/visibility.ts` as the single source of truth: `containsTodo`,
  `showIfVerified`, `OPTIONAL_TODO_FIELDS`, `visibleFields`. The state page now derives its
  show/hide decisions from it, so the page and the validator cannot disagree.
- `scripts/validate-data.mjs` keeps the hard publish gates (all eight `minVLT` numbers, official
  source URL, real date, window notes/allowedTop, sources, `stickerRequired`,
  `medicalExemption.allowed`, every FAQ) and now **additionally** enforces that a published state
  may only hold `TODO_VERIFY` in the allow-listed optional fields, and that every one of those
  fields is actually routed through `showIfVerified()` in the templates — a new optional field that
  is not template-hidden fails the build. It also prints a per-state blocker list, separating states
  with no *required* blockers from those with real gaps, and grouping the ~30 states still on the
  untouched seed template.
- No publishing gate was relaxed. No law value changed. Massachusetts and Illinois both remain
  `published: false` — as product decisions, not data gaps.
- `npm run build` fails on `src/pages/sitemap.xml.ts` (`Expected "(" but found "{"`): a `---`
  frontmatter fence in a `.ts` endpoint, which Astro permits in `.astro` but not here. Pre-existing
  and unrelated — confirmed by stashing this session's changes. Not touched.

### Verified outcome

`npm run validate:data` → **OK, 8/51 published**. `npm test` → **18/18 pass**. Unresolved-but-allowed
optional fields on published pages: `ticketFine` (AZ, CA, OH, TX), `medicalExemption.process`
(CO, TX), `medicalExemption.notes` (CO), `inspectionNotes` (MD). **Illinois and Massachusetts have
no required blockers left.**

## Session 2026-09-30 (later still) — build repair, SEO isolation, IL + MA published

**Build repair.** `npm run build` was broken in four independent places, all now fixed:
`sitemap.xml.ts` used a `---` frontmatter fence *and* a top-level `return`, neither valid in an
Astro `.ts` endpoint (it now exports `GET`); `404.astro` and `compare/index.astro` used
`../../` paths that resolve one level too high; `blog/index.ts` exported a lowercase `get` handler
that Astro never registers. A fifth bug was in `[slug].astro`: a duplicated `{showColors &&` opener
from an earlier edit, plus an unsupported `is:inline` + `define:vars` combination. Build is green:
**68 pages**.

**SEO isolation for unverified states.** `PUBLISHED_STATES` / `PENDING_STATES` added to
`src/lib/states.ts` and used by the sitemap, footer, hub, home, 404, compare dropdown and the state
page's related-links. Unpublished pages get `noindex,follow`, emit no JSON-LD rich results, and
claim no "Last verified" date. The hub table lists published states only; pending states are named
as plain text. Three real leaks were found and fixed while auditing the built HTML: `LimitsTable`
printed a seeded `allowedTop` of `TODO_VERIFY`, the windshield `<li>` printed it inline, and the
source list rendered the `example.com` placeholder row. `tests/seo.test.mjs` (12 tests) plus
`scripts/audit-build.mjs` now fail on any of these.

**Illinois published (`published: true`).** New `requiresCondition` / `condition` fields on
`WindowRule` and an `applyCondition()` helper in `src/lib/tint.ts`: the rear and back-side rules
carry `requiresCondition: true` with the (b-5) mirror requirement, so a 5% rear reading now returns
**LEGAL WITH CONDITIONS**, not LEGAL. Front sides and the windshield are unaffected. Verified against
the shipped `public/js/checker.js` by `scripts/audit-checker.mjs`. The (b) decorative-application
caveat is retained in `notes`.

**Massachusetts published (`published: true`).** `medicalExemption.process` set to `TODO_VERIFY` and
is hidden, because §9D(8)/c.90 §8C and the RMV waiver route are still unreconciled; the rationale
lives in `medicalExemption.notes`, which stays visible. `prohibitedColors` stays `TODO_VERIFY` and
hidden (540 CMR still unread). The medical FAQ was rewritten to describe **both** routes and to
decline to name one, and the test that asserted the RMV wording now asserts the opposite.

**Final counts.** `npm run verify` (validate:data → test → build → audit:build → audit:checker)
all green: **10/51 published** (AZ, CA, CO, FL, IL, MD, MA, NC, OH, TX), **35/35 tests**,
**68 pages**, all 41 pending pages clean. Unresolved-but-hidden optional fields on published pages:
`ticketFine` (AZ, CA, OH, TX), `medicalExemption.process` (CO, TX, MA),
`medicalExemption.notes` (CO), `inspectionNotes` (MD, MA), `prohibitedColors` (MA).
**Nothing was deployed.**

## Session 2026-09-30 (third) — brand, single-source URL, legal-page rewrite

**Brand and URL.** `SITE_NAME` is now `IsMyTintLegal`. `PUBLIC_SITE_URL` is the single env var
behind every absolute URL on the site: canonical tags, hreflang, Open Graph, Twitter cards,
JSON-LD, `sitemap.xml`, and the `Sitemap:` line in `robots.txt`. `src/lib/site.ts` exposes
`SITE_URL` (trailing slashes stripped, so `${SITE_URL}/path/` cannot double up) and an
`absoluteUrl()` helper; `SEO.astro` builds canonical and OG URLs through it rather than
constructing `new URL(...)` against a literal origin.

`public/robots.txt` was a static file with a hardcoded domain — it would have kept pointing at the
old host after a domain change. It is now the endpoint `src/pages/robots.txt.ts`, generated from
`SITE_URL`. A test fails if a static `public/robots.txt` reappears.

`netlify.toml` keeps `command = "npm run build"` and `publish = "dist"`, adds `NODE_VERSION = "22"`,
and carries `PUBLIC_SITE_URL` / `PUBLIC_SITE_NAME` / `PUBLIC_CONTACT_EMAIL` in
`[build.environment]`. The URL is documented in **both** `.env.example` and `netlify.toml`, and a
test fails if the two disagree — the "single place to change" guarantee is enforced, not assumed.

**Legal pages rewritten.** About, Privacy, Terms, Disclaimer and Contact all interpolate `SITE_NAME`
and link `CONTACT_EMAIL` (`PUBLIC_CONTACT_EMAIL`). The old `corrections@example.com` and the "replace
before launch" note are gone. Each page carries a last-updated date and its canonical URL; the
footer shows the contact address too.

**Contact address set** to `yoonechauahan154@gmail.com` in `.env.example`, `netlify.toml` and the
`site.ts` fallback. The earlier `hello@ismytintlegal.netlify.app` placeholder is gone from source and
from every built page.

**OG images** regenerated from `PUBLIC_SITE_NAME`: default `IsMyTintLegal`, per-state
`{State} Tint Laws` with the brand as subtitle. A test fails on any OG image still showing the old
brand, so `npm run generate:og` is part of the workflow after a rename.

**Indexing policy verified, not assumed.** A test walks every built HTML file and asserts the robots
meta matches the data: published states `index,follow`, unverified states and 404 `noindex,follow`,
everything else `index,follow`. Unpublished states remain absent from `sitemap.xml` and unlinked
from the hub, footer, home and 404.

## Session 2026-09-30 (fourth) — independence disclaimer and verdict wording

**Disclaimer text.** `DISCLAIMER_TEXT` is now "…is an independent informational site, not affiliated
with any government agency. Not legal advice. Verify with your state's DMV or statute." It is
interpolated from `SITE_NAME` so a rename cannot leave a stale brand in the disclaimer that appears
on every page, and the same sentence is repeated in the footer. A new `DISCLAIMER_DETAIL` holds the
longer explanation (meter tolerances, colour/mirror/sticker rules that sit outside the percentage).

**Verdict wording.** The checker no longer prints a bare "LEGAL" or "ILLEGAL" to a visitor. The labels
are now `MEETS THE STATED LIMIT`, `BELOW THE STATED LIMIT`, and `MEETS THE STATED LIMIT — CONDITIONS
APPLY`, and the small print says the result "compares your reading with the limit on record; it is
not legal advice and not a guarantee". Internal tokens are unchanged (`LEGAL`/`ILLEGAL`/
`CONDITIONAL`/`UNKNOWN`), so the verdict computation and its unit tests are untouched. Per-window
notes now read "stated limit ≥X%, yours Y%". The home FAQ question "is the verdict guaranteed?" was
reworded to "how far does a verdict go?" so the page asks the question without asserting the word.

**`tests/copy.test.mjs` (8 tests).** Fails on overclaiming language — but the check understands that
"not a guarantee" is the *correct* copy: "guarantee" is only permitted where a negator precedes it,
comments are stripped before scanning, and "cannot be cited" is only allowed when presented as the
thing the reader must not infer. It also asserts the independence line reaches every built page, and
re-checks the shipped `dist/js/checker.js` bundle so the wording guard covers what actually ships.

**Final counts.** `npm run verify` green: **10/51 published**, **60/60 tests**, **68 pages**,
all 41 pending pages clean. **Nothing was deployed.**
