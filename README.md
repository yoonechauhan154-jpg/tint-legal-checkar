# IsMyTintLegal — window tint law checker (Astro, static, SEO-first)

Production-ready static site. Zero-cost hosting (Netlify / Vercel / Cloudflare Pages free tier). No backend, no DB, no paid APIs.

## Brand and URLs

`PUBLIC_SITE_URL` is the **one** env var that drives every absolute URL on the site: canonical tags,
hreflang, Open Graph, Twitter cards, JSON-LD, `sitemap.xml`, and the `Sitemap:` line in the generated
`robots.txt`. To move the domain, change it in **both** places and rebuild — nothing else needs editing:

| File | What to change |
| --- | --- |
| `.env.example` | the documented value (copy to `.env` for local dev) |
| `netlify.toml` | `[build.environment] PUBLIC_SITE_URL` |
| `astro.config.mjs` | the local-dev fallback (only if you never set the env var) |

`tests/brand.test.mjs` fails if `.env.example` and `netlify.toml` disagree, or if any placeholder
brand string survives. Keep the URL lowercase and without a trailing path.

Other settings: `PUBLIC_SITE_NAME` (defaults to `IsMyTintLegal`), `PUBLIC_CONTACT_EMAIL` (shown on the
contact, privacy, about, terms and disclaimer pages — **set this before launch**),
`PUBLIC_GSC_VERIFICATION`, and one of `PUBLIC_CF_BEACON_TOKEN` / `PUBLIC_GA4_ID` for analytics.

## Quick start

```bash
cp .env.example .env   # set PUBLIC_SITE_URL / PUBLIC_CONTACT_EMAIL
npm install
npm run validate:data  # build guard — fails if a published state still has TODO_VERIFY
npm test               # unit tests for verdict logic, state data, SEO and brand
npm run dev            # local dev
npm run build          # validate + Astro static build → dist/
npm run verify         # validate:data + test + build + post-build audits
```

## How to add / update a state (NO guessing — user supplies values)

1. Open `src/data/states.json`, find the state by `slug` (e.g. `texas`).
2. Fill `sedan` + `suvVan` → `windshield/frontSide/backSide/rear` → `minVLT` (number), `notes`, `allowedTop`.
3. Fill `reflectivity`, `prohibitedColors`, `medicalExemption`, `stickerRequired`, `ticketFine`, `inspectionNotes`, `notes`, `faqs` (7 entries).
4. Set `lastVerified: "YYYY-MM-DD"`, add ≥1 official `sources[]` entry, set `published: true`.
5. Run `npm run validate:data && npm test && npm run build`.

Until you supply values, every state stays `published: false` with `TODO_VERIFY` placeholders — pages render a “pending verification” notice and the validator blocks publishing guesses.

## Deploy to Netlify (free)

1. Push repo to GitHub → Netlify “Add new site → Import from Git”.
2. Build command `npm run build` and publish directory `dist` are already set in `netlify.toml`,
   along with `NODE_VERSION`.
3. `netlify.toml` sets `PUBLIC_SITE_URL`, `PUBLIC_SITE_NAME` and `PUBLIC_CONTACT_EMAIL` for you.
   Add `PUBLIC_GSC_VERIFICATION` in the Netlify UI after claiming the domain in Search Console.
4. `netlify.toml` + `public/_redirects` handle trailing-slash canonicalization. `robots.txt` is
   generated from `PUBLIC_SITE_URL` at build time (`src/pages/robots.txt.ts`) — nothing to update.

Vercel: import repo, framework preset Astro, output `dist`. Cloudflare Pages: build `npm run build`, output `dist`.

## Search Console checklist

- [ ] Set canonical domain in `.env` + rebuild (canonical/OG/sitemap all derive from `PUBLIC_SITE_URL`).
- [ ] Add `PUBLIC_GSC_VERIFICATION` token, deploy, verify in Search Console.
- [ ] Submit `/sitemap.xml` in Search Console. It contains **only published** state URLs plus the
      hub, 5 shade pages and topic pages — unverified states are excluded on purpose.
- [ ] Verify one state page with Rich Results Test (FAQPage + BreadcrumbList + WebApplication JSON-LD).
- [ ] As states get verified (`published: true`), request indexing for that state URL.

## Generated URLs

- `/` (checker + FAQs), `/window-tint-laws/` (hub), `/window-tint-laws/{51 slugs}/`
- `/tint-percentage/{5,20,35,50,70}-percent/`, `/medical-exemption-window-tint/`, `/window-tint-ticket-fine/`, `/windshield-tint-strip-laws/`
- `/compare/?a=texas&b=florida`, `/about/`, `/contact/`, `/privacy/`, `/terms/`, `/disclaimer/`, `/blog/` (reserved), `/sitemap.xml`, `/robots.txt`

## Indexing policy

A state page is rendered for all 51 jurisdictions so the checker stays usable, but only a
**published** state is indexable:

- `published: true` → `index,follow`, present in `sitemap.xml`, linked from the footer/hub/home,
  shows a "Last verified" date and its sources, and emits FAQ/Breadcrumb/WebApplication JSON-LD.
- `published: false` → `noindex,follow`, absent from the sitemap, named as plain text with no link,
  no last-verified claim, no JSON-LD, and any unresolved field is hidden rather than printed.

`tests/seo.test.mjs` and `scripts/audit-build.mjs` fail on any regression.

## QA checklist

- [ ] `npm run verify` green (validate:data → test → build → audit:build → audit:checker)
- [ ] Every published state page: exactly one H1, limits table + FAQ + sources visible with JS disabled
- [ ] `Last verified` + source link on every published state page; disclaimer visible
- [ ] Share-link query params (`?state=&vehicle=&window=&vlt=`) restore checker state
- [ ] Lighthouse 95+ (mobile + desktop) after `npm run build` + `preview`; no CLS (fixed-height ad slots, system fonts)
