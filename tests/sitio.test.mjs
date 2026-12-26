/**
 * Pruebas del sitio público y del empaquetado (sin dependencias).  node tests/sitio.test.mjs
 * Construye en carpetas temporales en modo PRODUCCIÓN y PREVIEW y revisa SEO, separación público/privado,
 * borradores, integridad de la app de finanzas y escape de HTML.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as P from '../sitio/plantillas.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let n = 0, fallas = 0;
const ok = (cond, msg) => { n++; if (!cond) { fallas++; console.error('✗ ' + msg); } };

function construir(preview) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'villeda-'));
  execFileSync(process.execPath, [path.join(RAIZ, 'sitio/build.mjs'), ...(preview ? ['--preview'] : [])], { env: { ...process.env, VILLEDA_SALIDA: dir }, stdio: 'pipe' });
  return dir;
}
const html = (dir, rel) => fs.readFileSync(path.join(dir, rel), 'utf8');
const listar = (dir) => fs.readdirSync(dir, { recursive: true }).map(String);
const sitio = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/sitio.json'), 'utf8'));
const U = sitio.url; const UR = U.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------------------------------------------------------------- PRODUCCIÓN
const prod = construir(false);
const archivos = listar(prod);
const publicas = archivos.filter((f) => f.endsWith('.html') && !f.startsWith('app') && !f.startsWith('admin') && !f.startsWith('demos/'));

// Rutas públicas obligatorias (anexo §4)
for (const r of ['index', 'nosotros', 'servicios', 'portafolio', 'clientes', 'demo', 'resultados', 'contacto', 'aviso-de-privacidad', 'terminos', 'cookies', '404'])
  ok(fs.existsSync(path.join(prod, r + '.html')), `existe /${r}`);

// SEO por página
const titulos = new Set();
for (const f of publicas) {
  const h = html(prod, f);
  ok((h.match(/<h1[\s>]/g) || []).length === 1, `${f}: exactamente un <h1>`);
  const t = (h.match(/<title>([^<]+)<\/title>/) || [])[1];
  ok(t && !titulos.has(t), `${f}: <title> presente y único (${t})`); titulos.add(t);
  ok(/<meta name="description" content="[^"]{20,}">/.test(h), `${f}: meta description`);
  ok(new RegExp('<link rel="canonical" href="' + UR).test(h), `${f}: canonical absoluto`);
  ok(/property="og:image" content="https:\/\//.test(h) && /name="twitter:card"/.test(h), `${f}: Open Graph y Twitter Card`);
  ok((f.startsWith('customer/') ? /<html lang="en">/ : /<html lang="es-MX">/).test(h), `${f}: idioma correcto`);
  ok(!/href="\/app/.test(h) && !/href="\/admin/.test(h), `${f}: no enlaza a zonas privadas`);
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let v = null; try { v = JSON.parse(m[1]); } catch {}
    ok(v && v['@context'] === 'https://schema.org', `${f}: JSON-LD válido`);
  }
  ok(/aviso-de-privacidad/.test(h), `${f}: enlace al aviso de privacidad en el pie`);
}
const inicio = html(prod, 'index.html');
ok(/"@type":"Organization"/.test(inicio) && /"@type":"WebSite"/.test(inicio), 'inicio: JSON-LD Organization + WebSite');
ok(/content="index, follow/.test(inicio), 'inicio: indexable');
ok(/"@type":"BreadcrumbList"/.test(html(prod, 'contacto.html')), 'páginas internas: BreadcrumbList');

// Borradores fuera de producción
ok(!archivos.some((f) => /proyecto-ejemplo|cliente-ejemplo|demo-ejemplo/.test(f)), 'producción: sin páginas de borradores');
ok(!publicas.some((f) => /Cliente de ejemplo|Proyecto de ejemplo|BORRADOR|Borrador<\/span>/i.test(html(prod, f))), 'producción: sin textos de borradores');
ok(!/noindex/.test(html(prod, 'portafolio.html')) && /data-filtro/.test(html(prod, 'portafolio.html')), 'portafolio con proyectos: indexable y con filtros');
ok(!/noindex/.test(html(prod, 'nosotros.html')), 'nosotros publicado: indexable');

// robots.txt y sitemap
const robots = html(prod, 'robots.txt');
ok(/Disallow: \/app\//.test(robots) && /Disallow: \/admin\//.test(robots) && /Allow: \/\n/.test(robots), 'robots: público permitido, /app y /admin fuera');
ok(robots.includes(`Sitemap: ${U}/sitemap.xml`), 'robots: declara sitemap');
const sm = html(prod, 'sitemap.xml');
const locs = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
ok(locs.includes(U + '/') && locs.includes(U + '/contacto'), 'sitemap: inicio y contacto');
ok(!locs.some((l) => /\/app|\/admin|\/api|gracias/.test(l)), 'sitemap: sin privadas ni gracias');
for (const l of locs) {
  const r = l.replace(U, '');
  ok(fs.existsSync(path.join(prod, r === '/' ? 'index.html' : r.slice(1) + '.html')), `sitemap → archivo existe (${r})`);
  ok(!/noindex/.test(html(prod, r === '/' ? 'index.html' : r.slice(1) + '.html')), `sitemap: ${r} no es noindex`);
}

// Zona privada
for (const f of archivos.filter((x) => x.endsWith('.html') && (x.startsWith('app') || x.startsWith('admin'))))
  ok(/noindex, nofollow/.test(html(prod, f)), `${f}: noindex`);
for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'css/app.css', 'js/app.js', 'js/core/crypto.js', 'js/modules/panel.js', 'icons/icon-192.png'])
  ok(Buffer.compare(fs.readFileSync(path.join(RAIZ, f)), fs.readFileSync(path.join(prod, 'app/finanzas', f))) === 0, `app/finanzas/${f} idéntico al original`);
ok(!archivos.some((f) => /^app\/finanzas\/(tests|docs|tools)/.test(f)), 'app/finanzas: sin tests, docs ni tools');
const rutas = JSON.parse(html(prod, '_routes.json'));
ok(['/app/*', '/admin/*', '/api/*'].every((r) => rutas.include.includes(r)), '_routes.json: Functions en /app, /admin y /api');
ok(/Content-Security-Policy: default-src 'self'/.test(html(prod, '_headers')), '_headers: CSP pública');
const admin = html(prod, 'admin/index.html');
ok(/decap-cms@3\.19\.0\/dist\/decap-cms\.js" integrity="sha384-/.test(admin), 'admin: Decap con versión exacta e integridad SRI');
ok(/repo: zeusvtejeda-crypto\/Villeda-finanzas-/.test(html(prod, 'admin/config.yml')), 'admin: config apunta al repo');

// Formulario de contacto con consentimiento
const contacto = html(prod, 'contacto.html');
ok(/name="consentimiento" value="si" required>/.test(contacto) && !/name="consentimiento"[^>]*checked/.test(contacto), 'contacto: consentimiento obligatorio y no premarcado');
ok(/name="comercial" value="si">/.test(contacto), 'contacto: finalidad comercial opcional');
ok(/name="sitio_web" tabindex="-1"/.test(contacto), 'contacto: trampa anti-bots');
ok(/id="derechos-arco"/.test(html(prod, 'aviso-de-privacidad.html')), 'aviso: sección de derechos ARCO');

// ---------------------------------------------------------------- PREVIEW
const prev = construir(true);
ok(fs.existsSync(path.join(prev, 'servicios/sitios-web.html')) && fs.existsSync(path.join(prev, 'portafolio/proyecto-ejemplo.html')), 'preview: incluye borradores');
ok(/Borrador<\/span>/.test(html(prev, 'portafolio/proyecto-ejemplo.html')), 'preview: marca BORRADOR');
ok(html(prev, 'robots.txt').trim() === 'User-agent: *\nDisallow: /', 'preview: robots bloquea todo');
ok(listar(prev).filter((f) => f.endsWith('.html') && !f.startsWith('app') && !f.startsWith('admin') && !f.startsWith('demos/')).every((f) => /noindex, nofollow/.test(html(prev, f))), 'preview: todas las páginas noindex');
const sv = html(prev, 'servicios/sitios-web.html');
ok(/"@type":"Service"/.test(sv) && sv.includes(`"provider":{"@id":"${U}/#organizacion"}`), 'servicio: JSON-LD Service con proveedor');

// ---------------------------------------------------------------- escape (XSS desde el CMS)
const malo = '<script>alert(1)</script>"><img src=x onerror=alert(2)>';
const ctx = { preview: false, anio: 2026, sitio: { ...sitio, nombre: malo, lema: malo }, inicio: { ...JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/paginas/inicio.json'), 'utf8')), hero_titulo: malo },
  nosotros: { titulo: malo, subtitulo: malo, cuerpo: malo, valores: [], minimo: true, titulo_seo: malo, descripcion_seo: malo },
  servicios: [{ slug: 'x', estado: 'publicado', titulo: malo, resumen: malo, descripcion: malo, incluye: [malo], icono: 'globo' }],
  proyectos: [{ slug: 'p', estado: 'publicado', autorizacion_publicacion: true, titulo: malo, resumen: malo, reto: malo, solucion: malo, url: 'javascript:alert(1)', imagen: 'javascript:alert(1)', resultados: [{ valor: malo, indicador: malo }] }],
  clientes: [{ slug: 'c', estado: 'publicado', autorizacion_publicacion: true, nombre: malo, descripcion: malo, testimonio: malo, sitio_web: 'javascript:alert(1)' }], demos: [] };
const todo = P.paginasPublicas(ctx).map((p) => p.html).join('');
ok(!todo.includes('<script>alert') && !todo.includes('<img src=x'), 'XSS: el contenido del CMS se escapa');
ok(!/href="javascript:|src="javascript:/i.test(todo), 'XSS: URLs javascript: descartadas');

[prod, prev].forEach((d) => fs.rmSync(d, { recursive: true, force: true }));
console.log(fallas ? `FALLAN ${fallas} de ${n} pruebas` : `OK ${n} pruebas`);
process.exit(fallas ? 1 : 0);
