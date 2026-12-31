// Quick check of the brand/URL output of a build.
import fs from 'node:fs';

const SITE_NAME = 'IsMyTintLegal';
const SITE_URL = 'https://ismytintlegal.netlify.app';

console.log('robots.txt:', JSON.stringify(fs.readFileSync('dist/robots.txt', 'utf8')));
const sitemap = fs.readFileSync('dist/sitemap.xml', 'utf8');
console.log('sitemap first loc:', (sitemap.match(/<loc>([^<]*)<\/loc>/) || [])[1]);
console.log('sitemap old domain:', sitemap.includes('example-tint-checker'));

for (const f of ['index.html', 'about/index.html', 'window-tint-laws/texas/index.html', 'window-tint-laws/alabama/index.html']) {
  const h = fs.readFileSync(`dist/${f}`, 'utf8');
  const site = (h.match(/og:site_name" content="([^"]*)"/) || [])[1];
  const canon = (h.match(/rel="canonical" href="([^"]*)"/) || [])[1];
  const robots = (h.match(/name="robots" content="([^"]*)"/) || [])[1];
  console.log(f.padEnd(34), 'og:site_name=' + site, '| canonical=' + canon, '| robots=' + robots);
  if (!h.includes(SITE_URL)) console.log('   !! no absolute SITE_URL present');
  if (h.includes('example-tint-checker')) console.log('   !! old domain still present');
}
