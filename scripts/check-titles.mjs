// Lists the <Base title=...> of every page and its actual robots setting, so brand strings
// and indexing can be reviewed at a glance. Reads the built HTML when available.
import fs from 'node:fs';
import path from 'node:path';

function walk(d) {
  let r = [];
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) r = r.concat(walk(p));
    else if (e.name.endsWith('.astro')) r.push(p);
  }
  return r;
}

for (const f of walk('src/pages').sort()) {
  const t = fs.readFileSync(f, 'utf8');
  const m = t.match(/<Base title=\{?[`"]([^`"]{0,74})/);
  // The real noindex decision is the `noindex={...}` prop, not the word appearing in prose.
  const prop = (t.match(/noindex=\{([^}]*)\}/) || [, ''])[1];
  console.log(f.padEnd(50), (m ? m[1] : '(dynamic)').padEnd(52), prop ? `noindex={${prop}}` : '');
}
