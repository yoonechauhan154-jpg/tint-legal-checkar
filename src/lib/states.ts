import states from '../data/states.json';
import type { StateTintLaw } from './schema';

export const STATES = states as StateTintLaw[];

/**
 * Only verified states. Unverified states are noindex,follow, so they are kept out of
 * the sitemap, the footer grid, the hub table and every internal link list — a
 * noindexed page that is heavily linked internally wastes crawl budget and dilutes
 * PageRank. `tests/seo.test.mjs` fails if an unpublished state ever leaks into a
 * sitemap entry or an indexable internal link.
 */
export const PUBLISHED_STATES = STATES.filter((s) => s.published);

/** Unverified states, listed as plain text (never as links) for transparency. */
export const PENDING_STATES = STATES.filter((s) => !s.published);

export function getState(slug: string): StateTintLaw | undefined {
  return STATES.find((s) => s.slug === slug);
}

export function stateUrl(slug: string): string {
  return `/window-tint-laws/${slug}/`;
}

export function frontLimitLabel(s: StateTintLaw, vehicle: 'sedan' | 'suvVan' = 'sedan'): string {
  const v = vehicle === 'sedan' ? s.sedan.frontSide.minVLT : s.suvVan.frontSide.minVLT;
  if (v === null || v === undefined) return 'limit not yet verified';
  if (v <= 0) return 'any darkness allowed';
  return `at least ${v}% VLT`;
}

export function buildIntro(s: StateTintLaw): string {
  // Data-driven unique intro (>250 words with FAQ + tables on page).
  const fSedan = s.sedan.frontSide.minVLT;
  const fSuv = s.suvVan.frontSide.minVLT;
  const f = (v: number | null) =>
    v === null ? 'still being verified for this site (check the statute link below)' : v <= 0 ? 'no minimum — any darkness is allowed' : `at least ${v}% VLT (lighter than ${v}% would fail)`;
  return [
    `Looking up ${s.name} window tint laws? This page shows the ${s.name} legal tint limit for every window — windshield, front side windows, back side windows and rear window — for both sedans and SUVs/vans, plus reflectivity, color, sticker, medical exemption and ticket-fine notes where our data is verified.`,
    `For passenger cars in ${s.name} (${s.abbr}), front side windows must allow ${f(fSedan)}. For SUVs, vans and trucks the front-side rule is ${f(fSuv)}. The windshield rule, rear-window rule and any AS-1 line or top-strip allowance are listed in the table below with exact notes.`,
    `Remember VLT means Visible Light Transmission: lower % = darker film. A 5% limo tint is far darker than a 35% or 50% film. Use the checker at the top of this page — preset to ${s.name} — to enter your film % and see whether it meets the stated limit, how many percent darker or lighter it is than that limit, plus the recommended film shade for each window. A result is a comparison against the limit on record, not legal advice and not a guarantee.`,
    `Tint enforcement in ${s.name} can also depend on reflectivity, prohibited colors, stickers and inspection rules, so read those sections before you buy film. If you have a medical light-sensitivity condition, see the medical exemption section. Everything here is informational only, not legal advice — always confirm with the ${s.name} DMV or the linked statute. Last verified date and sources are listed at the bottom of this page.`
  ].join(' ');
}
