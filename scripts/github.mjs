// Saves Fionn's public GitHub contribution calendar to src/data/github.json, for the graph on About me.
// Run `npm run github` to refresh it. It also runs before every build; if GitHub can't be reached,
// the last snapshot is kept, so the build never fails on it.
import { readFileSync, writeFileSync } from 'node:fs';

const user = 'fionnmowlds07-a11y';
const out = new URL('../src/data/github.json', import.meta.url);

try {
  const res = await fetch(`https://github.com/users/${user}/contributions`, { headers: { 'User-Agent': 'portfolio-build' } });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const html = await res.text();

  // Each day is a cell with a date and a level (0 to 4); its count is in the tooltip that points at the cell's id
  const counts = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*for="(contribution-day-component-[\d-]+)"[^>]*>([^<]*)</g)) {
    const n = m[2].match(/^(\d+) contribution/);
    counts.set(m[1], n ? Number(n[1]) : 0);
  }
  const days = [...html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="(contribution-day-component-[\d-]+)"\s+data-level="(\d)"/g)]
    .map(([, date, id, level]) => ({ date, count: counts.get(id) ?? 0, level: Number(level) }))
    .sort((a, b) => a.date.localeCompare(b.date));
  if (days.length < 300) throw new Error(`only ${days.length} days found, the page layout may have changed`);

  writeFileSync(out, JSON.stringify({ user, fetched: new Date().toISOString().slice(0, 10), days }) + '\n');
  console.log(`github: ${days.reduce((t, d) => t + d.count, 0)} contributions over ${days.length} days`);
} catch (err) {
  try { readFileSync(out); console.warn(`github: kept the last snapshot (${err.message})`); }
  catch { console.warn(`github: no snapshot yet and could not fetch (${err.message})`); writeFileSync(out, JSON.stringify({ user, fetched: '', days: [] }) + '\n'); }
}
