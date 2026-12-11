/**
 * Vygeneruje všechna PDF ve složce letak/.
 * Spuštění z kořene projektu:  node letak/build-pdf.js
 *
 *  letak.html       -> Carib-Yacht-Sailing-letak-A4.pdf          (1 strana, tisk)
 *  prezentace.html  -> Pavel-Strasil-Carib-Yacht-Sailing-A5.pdf  (4 strany, k posílání)
 *                   -> Pavel-Strasil-Carib-Yacht-Sailing-A4.pdf  (stejné, zvětšené na A4)
 *
 * Prezentace je navržená v A5. A4 a A5 mají stejný poměr stran (1 : √2),
 * takže A4 verze je jen zvětšená o √2 a nic se v ní neposune.
 */
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript',
                '.woff2':'font/woff2', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png' };

const JOBS = [
  { src: 'letak.html',      out: 'Carib-Yacht-Sailing-letak-A4.pdf',         w: '210mm', h: '297mm', scale: 1 },
  { src: 'prezentace.html', out: 'Pavel-Strasil-Carib-Yacht-Sailing-A5.pdf', w: '148mm', h: '210mm', scale: 1 },
  { src: 'prezentace.html', out: 'Pavel-Strasil-Carib-Yacht-Sailing-A4.pdf', w: '210mm', h: '297mm', scale: Math.SQRT2 },
];

const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const b = await chromium.launch();
  let problems = 0;
  for (const j of JOBS) {
    const p = await b.newPage();
    const failed = [];
    p.on('requestfailed', r => failed.push(r.url().split('/').pop()));
    p.on('response', r => { if (r.status() >= 400) failed.push(r.url().split('/').pop()); });
    await p.goto(`http://localhost:${port}/letak/${j.src}`, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    const over = await p.evaluate(() => [...document.querySelectorAll('.page')]
      .map((el, i) => ({ page: i + 1, px: el.scrollHeight - el.clientHeight }))
      .filter(x => x.px > 1));
    if (over.length) { problems++; console.warn(`! ${j.src}: obsah přetéká`, JSON.stringify(over)); }
    if (failed.length) { problems++; console.warn(`! ${j.src}: nenačteno`, failed); }
    await p.pdf({ path: path.join(__dirname, j.out), width: j.w, height: j.h,
                  scale: j.scale, printBackground: true, preferCSSPageSize: false });
    console.log('Hotovo →', j.out);
    await p.close();
  }
  await b.close();
  server.close();
  if (problems) process.exitCode = 1;
})();
