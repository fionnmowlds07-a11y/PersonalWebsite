// Counts the writing on each tab against the brief, and lists what is still drafted or missing.
// Counts prose only: not headings, captions, skill lists or job titles. Run `npm run build` first.
import { readFileSync } from 'node:fs';
const src = readFileSync('src/data/sections.ts', 'utf8');
const rows = [...src.matchAll(/id: '([^']+)', href: '([^']+)', title: '([^']+)'.*?words: \[(\d+), (\d+)\]/g)];
let total = 0;
for (const [, , href, title, min, max] of rows) {
  const file = href === '/' ? 'dist/index.html' : `dist${href}/index.html`;
  const html = readFileSync(file, 'utf8');
  const body = html.slice(html.indexOf('data-section-body'), html.indexOf('class="onward"'));
  const prose = [...body.matchAll(/<(p|dd)[^>]*\sdata-w[^>]*>([\s\S]*?)<\/\1>/g)].map((m) => m[2].replace(/<[^>]+>/g, ''));
  const n = prose.join(' ').trim().split(/\s+/).filter(Boolean).length;
  const count = (re) => (body.match(re) ?? []).length;
  total += n;
  const state = n < +min ? `${min - n} to go` : n > +max ? `${n - max} over` : 'in range';
  console.log(`${title.padEnd(28)} ${String(n).padStart(4)} / ${min}-${max}  ${state.padEnd(12)} drafts ${count(/block--draft/g)}  to write ${count(/class="slot"/g)}  evidence missing ${count(/evidence__blank|notes__empty/g)}`);
}
console.log(`${'Total'.padEnd(28)} ${String(total).padStart(4)} / 1500-2000`);
