/**
 * Vygeneruje letak/Carib-Yacht-Sailing-letak-A4.pdf z letak/letak.html.
 * Spuštění z kořene projektu:  node letak/build-pdf.js
 */
const { chromium } = require('playwright');
const path = require('path');
const http = require('http');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const TYPES = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript',
                '.woff2':'font/woff2', '.webp':'image/webp', '.jpg':'image/jpeg',
                '.png':'image/png', '.pdf':'application/pdf' };

const server = http.createServer((req, res) => {
  const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
    res.writeHead(404).end(); return;
  }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const port = server.address().port;
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto(`http://localhost:${port}/letak/letak.html`, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.fonts.ready);

  const over = await p.evaluate(() => {
    const el = document.querySelector('.page');
    return el.scrollHeight - el.clientHeight;
  });
  if (over > 1) console.warn(`! Obsah přetéká stránku o ${over}px — uprav letak.html.`);

  const out = path.join(__dirname, 'Carib-Yacht-Sailing-letak-A4.pdf');
  await p.pdf({ path: out, width: '210mm', height: '297mm', printBackground: true, pageRanges: '1' });
  await b.close();
  server.close();
  console.log('Hotovo →', out);
})();
