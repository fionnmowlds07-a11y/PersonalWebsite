// Prints /archive to the PDF archive copy for Brightspace: public/fionn-mowlds-portfolio.pdf.
// Run after a build: `npm run build && npm run pdf`. It also copies the PDF into dist/, so the
// "PDF archive" link works straight away; the next build picks it up from public/.
// The PDF keeps clickable links and a bookmark per section, so it is easy to move around in.
import { createServer } from 'node:http';
import { execFile, execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import sharp from 'sharp';

const out = 'public/fionn-mowlds-portfolio.pdf';
const chrome = ['chromium', 'google-chrome-stable', 'google-chrome', 'chromium-browser']
  .find((c) => { try { execFileSync('which', [c], { stdio: 'ignore' }); return true; } catch { return false; } });
if (!chrome) throw new Error('No Chromium or Chrome found to print the PDF with');
if (!existsSync('dist/archive/index.html')) throw new Error('Build the site first: npm run build');

// A small static server for dist/, so printing doesn't depend on astro preview
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.mp4': 'video/mp4', '.pdf': 'application/pdf' };
const server = createServer((req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join('dist', path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) { res.writeHead(404).end(); return; }
  // Photos go to the PDF as JPEGs at most 1200px wide: Chromium keeps JPEGs compressed, but stores WebP and PNG uncompressed
  if (['.webp', '.png', '.jpg', '.jpeg'].includes(extname(file).toLowerCase()) && !file.includes('favicon')) {
    sharp(file).resize({ width: 1200, withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 72, mozjpeg: true }).toBuffer()
      .then((buf) => res.writeHead(200, { 'Content-Type': 'image/jpeg' }).end(buf), () => res.writeHead(500).end());
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(readFileSync(file));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const { port } = server.address();

// Asynchronous, so this script's server can answer Chromium while it prints
const print = (query = '') => new Promise((resolve, reject) => execFile(chrome, [
  '--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--generate-pdf-document-outline',
  '--virtual-time-budget=10000', `--print-to-pdf=${out}`, `http://127.0.0.1:${port}/print${query}`,
], { timeout: 120000 }, (err) => (err ? reject(err) : resolve())));

// Each section's running header ("03  /  WHAT I LEARNED ...") is on every page of it, so the first
// page whose text has it is where the section starts. Those numbers go into the contents on a second print.
const markers = { about: '01 / ABOUT ME', 'learn-more': '02 / LEARN MORE', others: '03 / WHAT I LEARNED', industry: '04 / PROFESSIONAL', beyond: '05 / BEYOND', developed: '06 / HOW I DEVELOPED', next: '07 / WHERE AM I', projects: 'APPENDIX / PROJECTS', declarations: 'DECLARATIONS' };
try {
  await print();
  let query = '';
  try {
    const pages = execFileSync('pdftotext', ['-layout', out, '-'], { encoding: 'utf8' }).split('\f').map((t) => t.replace(/\s+/g, ' '));
    const found = Object.entries(markers).map(([id, m]) => [id, pages.findIndex((t) => t.includes(m)) + 1]).filter(([, n]) => n > 0);
    query = '?p=' + found.map(([id, n]) => `${id}:${n}`).join(',');
    await print(query);
  } catch { console.warn('pdf: pdftotext not found, so the contents has no page numbers'); }
  console.log(`pdf: contents pages ${query.slice(3) || 'none'}`);
} finally {
  server.close();
}
if (!existsSync(out)) throw new Error('Chromium did not write the PDF');
copyFileSync(out, 'dist/fionn-mowlds-portfolio.pdf');
console.log(`pdf: wrote ${out}`);
