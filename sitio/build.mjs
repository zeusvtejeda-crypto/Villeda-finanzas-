#!/usr/bin/env node
/**
 * VILLEDA — generador del sitio público + empaquetado de /app y /admin (sin dependencias).
 *
 *   node sitio/build.mjs                 → dist/ de PRODUCCIÓN (sólo contenido publicado y autorizado)
 *   node sitio/build.mjs --preview       → incluye borradores con aviso "BORRADOR" (nunca publicar así)
 *   node sitio/build.mjs --serve [puerto] → construye en modo preview y sirve dist/ con URLs limpias
 *   node sitio/build.mjs --estricto      → falla si algo publicado tiene textos "[por confirmar]"
 *   VILLEDA_SALIDA=/ruta node sitio/build.mjs → otra carpeta de salida (pruebas)
 *
 * Contenido editable: contenido/*.json (lo edita el administrador /admin, Decap CMS, vía commits a main;
 * Cloudflare Pages reconstruye solo). La app de finanzas (raíz del repo) se copia SIN CAMBIOS a
 * dist/app/finanzas/.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import * as P from './plantillas.mjs';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const SERVIR = args.includes('--serve');
const PREVIEW = SERVIR || args.includes('--preview');
const ESTRICTO = args.includes('--estricto');
const SALIDA = path.resolve(process.env.VILLEDA_SALIDA || path.join(RAIZ, 'dist'));

/** Archivos de la app de finanzas que se publican en /app/finanzas/ (nada de tests, docs ni tools). */
const APP_FINANZAS = ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons'];

// ---------------------------------------------------------------- lectura de contenido
const leer = (rel) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido', rel), 'utf8'));
function coleccion(dir) {
  const abs = path.join(RAIZ, 'contenido', dir);
  if (!fs.existsSync(abs)) return [];
  return fs.readdirSync(abs).filter((f) => f.endsWith('.json')).sort().map((f) => ({
    slug: f.replace(/\.json$/, ''),
    ...JSON.parse(fs.readFileSync(path.join(abs, f), 'utf8')),
  }));
}

/** Publicable = estado "publicado" (+ autorización escrita si muestra a un tercero). */
function publicable(item, requiereAutorizacion) {
  const ok = item.estado === 'publicado' && (!requiereAutorizacion || item.autorizacion_publicacion === true);
  return ok || PREVIEW;
}
const porOrden = (a, b) => (a.orden ?? 99) - (b.orden ?? 99) || String(a.titulo || a.nombre).localeCompare(b.titulo || b.nombre);

export function cargarContenido() {
  const sitio = leer('sitio.json');
  const inicio = leer('paginas/inicio.json');
  const nosotros = leer('paginas/nosotros.json');
  const servicios = coleccion('servicios').filter((s) => publicable(s)).sort(porOrden);
  const clientes = coleccion('clientes').filter((c) => publicable(c, true)).sort(porOrden);
  const slugsClientes = new Set(clientes.map((c) => c.slug));
  // Un proyecto sólo se muestra si su cliente también es publicable (o no tiene cliente asignado).
  const proyectos = coleccion('proyectos')
    .filter((p) => publicable(p, true) && (!p.cliente || slugsClientes.has(p.cliente)))
    .sort(porOrden);
  const demos = coleccion('demos').filter((d) => publicable(d)).sort(porOrden);
    // /nosotros siempre existe (ruta pública obligatoria); si el texto sigue en borrador se usa una versión mínima sin indexar.
  const nosotrosFinal = publicable(nosotros) ? nosotros : { ...nosotros, minimo: true, titulo: 'Nosotros', subtitulo: sitio.lema, cuerpo: sitio.descripcion, valores: [] };
  return { sitio, inicio, nosotros: nosotrosFinal, servicios, clientes, proyectos, demos };
}

// ---------------------------------------------------------------- escritura
function escribir(rel, contenido) {
  const abs = path.join(SALIDA, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, contenido);
}
/** Ruta limpia → archivo: "/" → index.html, "/servicios" → servicios.html (Cloudflare Pages sirve sin .html). */
const archivoDe = (ruta) => (ruta === '/' ? 'index.html' : ruta.replace(/^\//, '') + '.html');
function copiar(origen, destino) {
  fs.cpSync(origen, destino, { recursive: true });
}

// ---------------------------------------------------------------- construcción
export function construir() {
  const c = cargarContenido();
  const avisos = [];
  const sitemap = [];
  fs.rmSync(SALIDA, { recursive: true, force: true });
  fs.mkdirSync(SALIDA, { recursive: true });

  const ctx = { ...c, preview: PREVIEW, anio: new Date().getFullYear() };
  const paginas = P.paginasPublicas(ctx); // [{ ruta, html, indexable, contenidoFuente }]
  const rutas = new Set();
  for (const pg of paginas) {
    if (rutas.has(pg.ruta)) throw new Error('Ruta duplicada: ' + pg.ruta);
    rutas.add(pg.ruta);
    escribir(archivoDe(pg.ruta), pg.html);
    if (pg.indexable && !PREVIEW) sitemap.push(pg.ruta);
    if (pg.indexable && P.tienePendientes(pg.fuente)) avisos.push(`${pg.ruta}: tiene textos "[por confirmar]"`);
  }
  if (!c.sitio.legal.revisado_por_abogado) avisos.push('Aviso de privacidad, términos y cookies: pendientes de revisión jurídica (sitio.json → legal.revisado_por_abogado)');
  if (P.tienePendientes(c.sitio.legal)) avisos.push('sitio.json → legal: faltan datos del responsable (nombre o razón social y domicilio)');

  escribir('404.html', P.pagina404(ctx));
  escribir('robots.txt', P.robots(c.sitio, PREVIEW));
  escribir('llms.txt', P.llmsTxt(c, sitemap));
  escribir('sitemap.xml', P.sitemapXml(c.sitio, sitemap));
  escribir('_headers', fs.readFileSync(path.join(RAIZ, 'sitio', 'cloudflare', '_headers'), 'utf8'));
  escribir('_redirects', fs.readFileSync(path.join(RAIZ, 'sitio', 'cloudflare', '_redirects'), 'utf8'));
  escribir('_routes.json', fs.readFileSync(path.join(RAIZ, 'sitio', 'cloudflare', '_routes.json'), 'utf8'));

  // Activos públicos y medios subidos desde el administrador.
  copiar(path.join(RAIZ, 'sitio', 'estaticos'), path.join(SALIDA, 'estaticos'));
  // Presentaciones privadas por enlace (no indexadas, fuera del sitemap).
  copiar(path.join(RAIZ, 'sitio', 'brite'), path.join(SALIDA, 'brite'));
  copiar(path.join(RAIZ, 'sitio', 'happysmiles'), path.join(SALIDA, 'happysmiles'));
  copiar(path.join(RAIZ, 'sitio', 'winningsmiles'), path.join(SALIDA, 'winningsmiles'));
  copiar(path.join(RAIZ, 'sitio', 'demos'), path.join(SALIDA, 'demos'));
  copiar(path.join(RAIZ, 'sitio', 'customer'), path.join(SALIDA, 'customer'));
  escribir('.well-known/security.txt', `Contact: mailto:${c.sitio.contacto?.email || c.sitio.email}\nExpires: 2027-12-01T00:00:00Z\nPreferred-Languages: es, en\n`);
  const medios = path.join(RAIZ, 'contenido', 'medios');
  if (fs.existsSync(medios)) copiar(medios, path.join(SALIDA, 'medios'));

  // Zona privada: /app (hub + módulos) y /admin (CMS). Protegidas por Cloudflare Access + middleware.
  for (const pg of P.paginasApp(ctx)) escribir(pg.archivo, pg.html);
  for (const f of APP_FINANZAS) copiar(path.join(RAIZ, f), path.join(SALIDA, 'app', 'finanzas', f));
  copiar(path.join(RAIZ, 'sitio', 'admin'), path.join(SALIDA, 'admin'));

  return { paginas: paginas.length, sitemap, avisos, contenido: c };
}

// ---------------------------------------------------------------- servidor de vista previa
async function servir(puerto) {
  // Aplica las mismas cabeceras que producción (CSP incluida) para detectar roturas antes de publicar.
  const { cabecerasZona } = await import('../servidor/acceso.mjs');
  const bloque = fs.readFileSync(path.join(SALIDA, '_headers'), 'utf8').split(/\n(?=\S)/).find((b) => b.startsWith('/*')) || '';
  const publicas = Object.fromEntries(bloque.split('\n').slice(1).map((l) => l.trim()).filter((l) => l && !l.startsWith('#'))
    .map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim().replace(/; upgrade-insecure-requests/, '')]));
  const cabeceras = (p) => (p.startsWith('/app') ? cabecerasZona('app') : p.startsWith('/admin') ? cabecerasZona('admin') : publicas);
  const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
    '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg',
    '.webp': 'image/webp', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.yml': 'text/yaml' };
  http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p.includes('..')) { res.writeHead(400); return res.end(); }
    const candidatos = p.endsWith('/') ? [p + 'index.html'] : [p, p + '.html', p + '/index.html'];
    for (const c of candidatos) {
      const abs = path.join(SALIDA, c);
      if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
        if (c === p + '/index.html') { res.writeHead(308, { Location: p + '/' }); return res.end(); }
        res.writeHead(200, { ...cabeceras(p), 'Content-Type': MIME[path.extname(abs)] || 'application/octet-stream' });
        return fs.createReadStream(abs).pipe(res);
      }
    }
    res.writeHead(404, { 'Content-Type': MIME['.html'] });
    fs.createReadStream(path.join(SALIDA, '404.html')).pipe(res);
  }).listen(puerto, () => console.log(`Vista previa (con borradores): http://localhost:${puerto}/`));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = construir();
  console.log(`${PREVIEW ? 'PREVIEW' : 'PRODUCCIÓN'} → ${SALIDA}`);
  console.log(`  ${r.paginas} páginas públicas · ${r.sitemap.length} en sitemap · servicios ${r.contenido.servicios.length} · proyectos ${r.contenido.proyectos.length} · clientes ${r.contenido.clientes.length}`);
  r.avisos.forEach((a) => console.log('  ⚠ ' + a));
  if (ESTRICTO && r.avisos.length) { console.error('Modo estricto: corrige los avisos antes de publicar.'); process.exit(1); }
  if (SERVIR) servir(Number(args[args.indexOf('--serve') + 1]) || 8080);
}
