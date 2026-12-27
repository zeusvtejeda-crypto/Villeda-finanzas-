#!/usr/bin/env node
// Revisa el sitio generado: enlaces y anclas, fotos sin repetir, ids, alt y JSON-LD.
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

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
    if (!src.split('?')[0].endsWith('assets/logo.png')) photos[lang].push(src);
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
console.log(`Happy Smiles OK: ${pages.length} páginas, ${photos.en.length} fotos distintas por idioma.`);
