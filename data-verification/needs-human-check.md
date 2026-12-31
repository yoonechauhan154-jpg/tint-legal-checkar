# Needs human check

Anything below is **not** fully first-party verified. Nothing here is published as fact beyond what
the log records; states with an unresolved number stay `published: false`.

## A. States published on a secondary-confirmed figure (re-read the .gov page)

| State | Field | What to confirm | Why |
| --- | --- | --- | --- |
| Maryland | all four 35% values | opening clause of Transp. § 22-406(i)(1) | HTML **and** PDF fetches truncated the clause; 35% was taken from the statute's own repeated references ("allowed 35%") |
| Colorado | 27% / 70% / rear condition | C.R.S. 42-4-227(1)(a)(I)–(II) | read via `colorado.public.law` mirror (its own source is `leg.colorado.gov`, which returned 403) |
| Ohio | 70% / 50% / ±3% tolerance | OAC 4501-41-03(A)(2)–(4) | read via Cornell LII mirror of the Ohio Administrative Code; consider adding the `codes.ohio.gov` URL once reachable |
| Texas | rear-window rule | 37 TAC 21.3(c)(4) | clause truncated in fetch; published as "any darkness with dual outside mirrors" |
| Texas | windshield 25% | 21.3(c)(2)(A) | mirror copy; the primary `texasreg.sos.state.tx.us` page redirected and could not be read |
| North Carolina | windshield handling | G.S. 20-127(b) + DMV page | the statute gives a strip rule but no windshield VLT; we model it as "no film below the strip" (minVLT 100) |
| Florida, Maryland, Arizona | windshield handling | strip-only statutes | same modelling question as North Carolina — confirm the product wording is acceptable |

## B. Publishing decisions a human should make

1. **Strip-only windshields → `minVLT: 100`** (Texas, Florida, North Carolina, Maryland, Arizona).
   This encodes "no film permitted below the strip". The checker then returns *LEGAL WITH CONDITIONS*
   for any film %, which is conservative but will also flag a legal 5-inch sun strip. Decide whether
   to (a) keep it, (b) add an explicit "sun strip only" answer option, or (c) treat the windshield
   as "not applicable" and exclude it from the verdict.
2. **Michigan-style film bans** (no numeric VLT anywhere in the statute: windshield and front sides
   prohibit film outright). Same question: how should the checker score a window whose rule is a ban
   rather than a percentage? Michigan is deliberately left unpublished until this is decided.
3. **Colorado medical exemption** — not found in C.R.S. 42-4-227; confirm with Colorado DMV before
   publishing a "no exemption" claim (currently stored as `allowed: false` with a TODO note).
4. **Mirror-as-official-source policy** — the build validator accepts `*.gov`, `*.us`, legislature
   domains and the statute-text mirrors `law.cornell.edu` / `public.law`. If you want stricter rules,
   remove the mirror clause in `scripts/validate-data.mjs` `isOfficialUrl()`.

## C. Unresolved conflicts / ambiguities

- **Massachusetts medical exemption — two different routes, one stored.** §9D exception (8) (read in
  full 2026-09-30) routes the application **in writing to the medical advisory board under c.90
  s.8C**, supported by a physician's **written attestation**, and on approval the **registrar issues
  a "sufficiently noticeable sticker" affixed to the side window next to the operator** — the statute
  mentions no registration renewal. The stored `medicalExemption.process` instead describes the
  **RMV tinted-glass waiver form** to RMV Medical Affairs, and `medicalExemption.notes` claims that
  for waivers issued after 16 Jan 2025 the RMV sends an updated **registration** to carry. These may
  be the current practical process layered on top of the statute, or they may be a different route.
  A reviewer must decide which the page presents, and whether `stickerRequired: true` is justified by
  §9D(8) alone. Not reconciled in this session because the existing regression test asserts the RMV
  wording.
- **Massachusetts `prohibitedColors` stays TODO_VERIFY.** §9D was read in full and names no color,
  but §9D delegates to the registrar the power to establish rules for these standards, so a color
  restriction would live in **540 CMR** — not re-read this session. Recording `[]` would assert
  Massachusetts bans no tint colors, which §9D's silence does not establish. Re-read 540 CMR 22.00 /
  4.00 to settle it.
- **Illinois rear `minVLT: 0` is a modelling judgement, not a quoted permission.** (b) permits a
  *"perforated window screen or other decorative window application"* behind the driver. It states
  no rear transmittance minimum, which is why `0` is stored, but it is a permissions clause about
  screens/decorative treatments — not a statement that unrestricted black film is legal on the rear
  glass. The conditional (untreated front sides + Section 12-502 mirrors) is recorded in the notes.
  Confirm the product wording.
- ~~**Massachusetts `published: false`**~~ — **now published (2026-09-30).** All eight `minVLT`
  values, the official §9D source URL, a real `lastVerified` date and clean FAQs are in place;
  `medicalExemption.process`, `prohibitedColors` and `inspectionNotes` stay unresolved and are
  hidden by the template.
- **Illinois `published: true`** — published on the "12-503 states no rear transmittance minimum"
  reading of (b). The (b-5) mirror requirement is enforced in the checker as LEGAL WITH CONDITIONS
  rather than a bare LEGAL, so a conditional answer is what a visitor sees.

- **Maryland:** the 35% figure is inferred (see A). No conflict found with a second source because
  only one source was readable.
- **Texas:** the (c)(4) rear-window text could not be read; the recorded "any darkness with dual
  mirrors" relies on the code mirror plus your provided calibration. The louver/privacy-glass
  "50% of driver rear visibility" sentence inside (c)(4) is still unverified.
- **North Carolina:** enforcement measure (32% meter threshold) versus the statutory 35% minimum —
  both are recorded verbatim; the 3-point gap is a real tolerance, not a conflict, but the checker
  uses 35 and the notes explain the 32% presumption.
- **Florida / Arizona:** the statutes ban windshield material below a top strip but never state a
  full-windshield VLT, so any "windshield 70%" style claim for these states would be invented.
- ~~**Illinois**~~ — **resolved 2026-09-30.** The middle-truncation is gone: the current 625 ILCS
  5/12-503 came back in full through the Jina reader, including (b) and (b-5). No numeric reflectance
  limit and no color list anywhere in (a)–(m). See LOG.md and the §C rear-`minVLT` modelling note.
- **Minnesota / Washington / Virginia / Indiana / Georgia:** the exact clause needed was still in the
  truncated middle of the page. Re-read via a code PDF or a plain-text view before publishing.

## D. Fields intentionally left TODO_VERIFY on published pages

These are hidden by the page template (never printed as "TODO_VERIFY"). The allow-list and the hide
logic now live in `src/lib/visibility.ts` (`OPTIONAL_TODO_FIELDS` + `showIfVerified`), and
`scripts/validate-data.mjs` fails the build if an optional field is not routed through the guard, or
if a published state holds a `TODO_VERIFY` outside the allow-list. Allowed fields:
`ticketFine`, `inspectionNotes`, `medicalExemption.process`, `medicalExemption.notes`, `notes`,
`reflectivity.front`, `reflectivity.back`, `prohibitedColors`.

Current unresolved optional fields on the 10 published states (`npm run validate:data` prints these):

- `ticketFine`: Arizona, California, Ohio, Texas (Colorado keeps the infraction class, not an amount).
- `medicalExemption.process` **and** `.notes`: Colorado (exemption not found in C.R.S. 42-4-227).
- `medicalExemption.process`: Texas (physician/optometrist statement quoted, form number unknown);
  Massachusetts (see §C — hidden until §9D(8) and the RMV route are reconciled).
- `inspectionNotes`: Maryland and Massachusetts.
- `prohibitedColors`: Massachusetts (540 CMR unread).

Not yet published, so not counted above: Pennsylvania (`ticketFine`, `reflectivity.front`/`.back`),
and ~30 states still on the untouched seed template.

## E. Next states to finish (highest value, in order)

1. **Pennsylvania** (read Table X) 2. **Virginia** (read 46.2-1052 D2) 3. **Michigan** (decide
   film-ban scoring) 4. Georgia 5. Minnesota 6. Washington 7. New Jersey 8. Louisiana 9. Indiana
   10. Any of the 30 states + DC still on the seed template.

Illinois and Massachusetts are now **published**, so they are off this list. The ~31 states + DC
with no value read at all are listed as a group in the `validate:data` output.

## F. Build failures — all fixed 2026-09-30

`npm run build` had been broken in five independent places; all are fixed and the build now emits
68 pages. Kept here as a record of what went wrong and why, since each was a silent-seeming failure
in a different file:

- `src/pages/sitemap.xml.ts` — `---` frontmatter fence (only valid in `.astro`) **and** a
  top-level `return` (illegal in an ES module). Now exports `GET`.
- `src/pages/404.astro` — imported `../../layouts/Base.astro` from `src/pages/`, one level too high.
- `src/pages/compare/index.astro` — same off-by-one for `Base.astro` and `lib/states`.
- `src/pages/blog/index.ts` — exported lowercase `get`; Astro only registers uppercase
  `GET`/`POST`/… and warned "No API Route handler exists for the method GET".
- `src/pages/window-tint-laws/[slug].astro` — a duplicated `{showColors &&` opener left by an
  earlier edit, and `is:inline` combined with `define:vars` (not a supported pair; the slug is now
  passed via a `data-` attribute).

`npm run verify` chains validate:data → test → build → audit:build → audit:checker.

## G. Open items carried forward

- **Massachusetts medical exemption route** — see §C. The field is hidden and the page states
  neither route as settled. Needs a decision before the FAQ can describe one process.
- **Massachusetts prohibitedColors / inspectionNotes** — need 540 CMR and a Registry standard read.
- **Illinois rear `minVLT: 0`** — see §C. Published on the "no stated minimum" reading; the
  checker reports LEGAL WITH CONDITIONS for rear darkness because of the (b-5) mirrors.
