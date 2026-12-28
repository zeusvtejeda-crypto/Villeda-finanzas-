#!/usr/bin/env node
// Revisa el sitio generado: enlaces y anclas, fotos sin repetir, ids, alt y JSON-LD.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { OFFICES } from './data.mjs';

// Sin argumentos revisa la demo; HS_PROD=1 revisa la versión final (dist-happysmiles/).
const PROD = process.env.HS_PROD === '1';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(ROOT, ...(PROD ? ['dist-happysmiles'] : ['sitio', 'demos', 'happysmiles']));
const BASE = PROD ? '/' : '/demos/happysmiles/';
const pages = fs.readdirSync(OUT, { recursive: true }).map(String).filter((f) => f.endsWith('index.html'));
const read = (f) => fs.readFileSync(path.join(OUT, f), 'utf8');
const photos = { en: [], es: [] };

for (const file of pages) {
  const html = read(file);
  const lang = file.startsWith('es/') ? 'es' : 'en';
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, `${file}: id repetido`);
  for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
    assert.match(tag, /\salt="[^"]+"/, `${file}: imagen sin texto alternativo`);
    const src = tag.match(/\ssrc="([^"]+)"/)[1];
    if (!src.split('?')[0].endsWith('assets/logo.webp')) photos[lang].push(src);
  }
  for (const [, href] of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    if (!href.startsWith(BASE) && !href.startsWith('#')) continue;
    const [route, anchor] = href.split('#');
    let target = route ? route.split('?')[0].slice(BASE.length) : file;
    if (route && (target === '' || target.endsWith('/'))) target += 'index.html';
    assert.ok(fs.existsSync(path.join(OUT, target)), `${file}: enlace roto ${href}`);
    if (anchor) assert.ok(read(target).includes(`id="${anchor}"`), `${file}: ancla rota ${href}`);
  }
  for (const [, json] of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) JSON.parse(json);
  assert.ok(fs.existsSync(path.join(OUT, lang === 'es' ? file.slice(3) : `es/${file}`)), `${file}: falta la otra versión de idioma`);
}
for (const [lang, list] of Object.entries(photos)) assert.equal(new Set(list).size, list.length, `foto repetida (${lang})`);
assert.deepEqual([...photos.en].sort(), [...photos.es].sort(), 'las fotos difieren entre idiomas');
// Cada página de sucursal muestra solo su clínica (el menú es lo único que nombra a las otras).
const ORIGIN = PROD ? 'https://happysmilesla.com' : 'https://villeda.com.mx';
for (const o of OFFICES) {
  for (const lang of ['en', 'es']) {
    const file = `${lang === 'es' ? 'es/' : ''}locations/${o.id}/index.html`;
    const html = read(file);
    const data = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => m[1]).join('');
    const own = [html.match(/<main\b.*<\/main>/s)[0], html.match(/<footer class="foot".*<\/footer>/s)[0], html.slice(html.indexOf('<div class="mobile-bar"')), data].join('\n');
    for (const x of OFFICES.filter((y) => y !== o)) {
      const names = x.id === 'los-angeles' ? [x.city, 'Los Ángeles'] : [x.city];
      for (const needle of [...names, x.phone, x.tel, x.street, x.zip, String(x.lat), x.cid, `${x.reviews} Google`, `${x.reviews} reseñas`]) {
        assert.ok(!own.includes(needle), `${file}: aparece "${needle}" de ${x.id}`);
      }
    }
    for (const [, number] of html.matchAll(/href="tel:([^"]+)"/g)) assert.equal(number, o.tel, `${file}: teléfono de otra sucursal`);
    const here = (l) => `${ORIGIN}${BASE}${l === 'es' ? 'es/' : ''}locations/${o.id}/`;
    assert.ok(html.includes(`<link rel="canonical" href="${here(lang)}">`), `${file}: canonical`);
    for (const [code, l] of [['en', 'en'], ['es', 'es'], ['x-default', 'en']]) assert.ok(html.includes(`hreflang="${code}" href="${here(l)}"`), `${file}: hreflang ${code}`);
    const graph = JSON.parse(data)['@graph'];
    assert.deepEqual(graph.map((n) => n['@type']), ['Dentist', 'BreadcrumbList'], `${file}: datos estructurados`);
    assert.equal(graph[0]['@id'], `${here(lang)}#office`, `${file}: @id`);
    assert.ok(!html.includes('location.replace'), `${file}: la sucursal no debe redirigir`);
  }
}
console.log(`Happy Smiles OK: ${pages.length} páginas, ${photos.en.length} fotos distintas por idioma.`);
