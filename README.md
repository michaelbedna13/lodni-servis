# Carib Yacht Sailing s.r.o. — web a leták

Jednostránková prezentace a tiskový leták pro lodní čalounictví, interiéry a servis.
Statický web — žádný build, žádné závislosti. Stačí nahrát na hosting.

```
index.html                     prezentační web (jedna stránka)
assets/css/site.css            design systém a styly
assets/js/site.js              hlavička při scrollu + postupné odkrývání
assets/fonts/                  Nohemi (woff2) + licence
assets/img/                    fotky: .webp (responzivní) + .jpg (fallback)
letak/letak.html               zdroj letáku A4
letak/Carib-Yacht-Sailing-letak-A4.pdf   hotový leták k tisku
```

## Spuštění lokálně

```bash
python3 -m http.server 8000
```

Pak otevřít <http://localhost:8000>. Otevírat `index.html` přímo přes `file://`
nedoporučuji — prohlížeč pak kvůli CORS neumí načíst písmo.

## Nasazení

Nahrát celý obsah složky na hosting (kořen domény). Funguje na jakémkoli
statickém hostingu — Netlify, Vercel, GitHub Pages i běžný FTP webhosting.

## Leták

PDF je vyexportované na čistý formát A4 (210 × 297 mm), jednostranné.
Veškerý text je od kraje dál než 10 mm, takže ořez nic neukrojí.

Po úpravě `letak/letak.html` se PDF znovu vygeneruje takto:

```bash
node letak/build-pdf.js
```

> Pro profesionální tiskárnu si vyžádejte požadavek na spadávku (obvykle 3 mm).
> Současné PDF je na čistý formát, bez spadávky a ořezových značek.

## Písmo

Nohemi (Rajesh Rajput) — freeware pro osobní i komerční použití.
**Soubory písma se podle licence nesmí upravovat**, proto jsou v repozitáři
uloženy původní neupravené `.woff2` (žádný subsetting). Viz
`assets/fonts/LICENSE-Nohemi.txt`.

## Co ještě doplnit

- [ ] **Logo** — zatím je použita typografická značka (kolečko „CY" + název).
      Až bude logo, nahradit v `index.html` blok `.brand` a v `letak/letak.html` blok `.brand`.
- [ ] **E-mail** — v `index.html` jsou připravené zakomentované bloky
      (tlačítko „Napsat e-mail" a řádek v kontaktech), stačí odkomentovat a doplnit.
- [ ] **DIČ** — pokud je firma plátce DPH, doplnit vedle IČO v kontaktech a patičce.
- [ ] **Motory a elektroinstalace** — v sekci „Servis a údržba" jsou tyto dvě
      položky zakomentované. Odkomentovat jen pokud je firma opravdu nabízí.
- [ ] **Doména** — v `<link rel="canonical">` je zatím `caribyachtsailing.cz`, upravit.
