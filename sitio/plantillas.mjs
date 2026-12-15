/**
 * Plantillas HTML del sitio público de VILLEDA y de la zona privada /app.
 * Todo texto que viene del contenido editable pasa por esc() (protección XSS: el CMS no puede inyectar HTML).
 */

import { createHash as __h } from 'node:crypto';
import { readFileSync as __r } from 'node:fs';
const V = (() => { try { const h = __h('md5'); for (const f of ['sitio.css', 'sitio.js', 'lab.js']) h.update(__r(new URL('./estaticos/' + f, import.meta.url))); return h.digest('hex').slice(0, 8); } catch { return '1'; } })();

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Párrafos a partir de texto plano (saltos de línea dobles). */
const parrafos = (t) => String(t || '').split(/\n{2,}/).filter(Boolean).map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`).join('');
/** ¿Hay textos marcados como pendientes, p. ej. "[por confirmar]"? */
export const tienePendientes = (v) => (typeof v === 'string' ? /\[[^\]]{3,}\]/.test(v)
  : v && typeof v === 'object' ? Object.values(v).some(tienePendientes) : false);
const real = (s) => s && !tienePendientes(s);
const jsonld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const mxn = (n) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', maximumFractionDigits: 0 }).format(n);
const urlSegura = (u) => (/^https?:\/\//i.test(u || '') ? u : '');
const imgSrc = (u) => (/^(https?:\/\/|\/)/i.test(u || '') ? u : '');

// ---------------------------------------------------------------- iconos (SVG en línea, sin dependencias)
const ICONOS = {
  globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/>',
  catalogo: '<rect x="3" y="4" width="7" height="7" rx="1.5"/><rect x="14" y="4" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 10h8M8 13h5"/>',
  voz: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  sistema: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4M7 13l3-3 2 2 5-5"/>',
  candado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  flecha: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  marketing: '<path d="M4 14v-4l11-5v14L4 14z"/><path d="M15 9c2 .5 3 1.7 3 3s-1 2.5-3 3M7 14l1 5h3l-1-4"/>',
  producto: '<rect x="8" y="3" width="8" height="18" rx="2"/><path d="M11 18h2M3 9c1.5 1 1.5 5 0 6M21 9c-1.5 1-1.5 5 0 6"/>',
  app: '<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 18.5h4M9 7h6M9 10.5h6"/>',
  lab: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M8 15h8"/>',
  documento: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 15h5"/>',
};
const ICONO_CAT = { 'Sitio web': 'globo', 'Sistema empresarial': 'sistema', 'Asistente de IA': 'chat', 'Marketing digital': 'marketing', 'Producto físico y digital': 'producto', 'App': 'app', 'Documentos': 'documento' };
const iconoCat = (c) => ICONO_CAT[c] || 'sistema';
const icono = (n, cls = 'icono') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n] || ICONOS.sistema}</svg>`;

// ---------------------------------------------------------------- layout
function navegacion(ctx, actual) {
  const items = [['/portafolio', 'Proyectos'], ['/servicios', 'Servicios'], ['/lab', 'Lab'], ['/nosotros', 'Nosotros']];
  return items.map(([h, t]) => `<a href="${h}"${actual === h || actual.startsWith(h + '/') ? ' aria-current="page"' : ''}>${t}</a>`).join('');
}

function layout(ctx, { ruta, titulo, descripcion, cuerpo, ld = [], migas = null, noindex = false, imagen = '/estaticos/og.png', tipo = 'website', scripts = [] }) {
  const s = ctx.sitio;
  const canonical = s.url + (ruta === '/' ? '/' : ruta);
  const og = /^https?:/.test(imagen) ? imagen : s.url + imagen;
  const ldMigas = migas ? [{
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [['Inicio', '/'], ...migas].map(([n, r], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: s.url + (r === '/' ? '/' : r) })),
  }] : [];
  const migasHtml = migas ? `<nav class="migas contenedor" aria-label="Ruta de navegación"><a href="/">Inicio</a>${migas.map(([n, r], i) => i === migas.length - 1 ? `<span aria-current="page">${esc(n)}</span>` : `<a href="${r}">${esc(n)}</a>`).join('')}</nav>` : '';
  const robots = ctx.preview || noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large';
  return `<!DOCTYPE html>
<html lang="${esc(s.idioma)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${esc(canonical)}">
<meta name="theme-color" content="#EFE6D4">
<meta name="color-scheme" content="light">
<meta property="og:type" content="${tipo}">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="${esc(s.nombre)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:image" content="${esc(og)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(titulo)}">
<meta name="twitter:description" content="${esc(descripcion)}">
<meta name="twitter:image" content="${esc(og)}">
<link rel="icon" href="/estaticos/favicon.png" type="image/png">
<link rel="apple-touch-icon" href="/estaticos/apple-touch-icon.png">
<link rel="stylesheet" href="/estaticos/sitio.css?v=${V}">
<script src="/estaticos/sitio.js?v=${V}" defer></script>
${scripts.map((x) => `<script src="${x}" defer></script>`).join("\n")}
${[...ld, ...ldMigas].map(jsonld).join('\n')}
</head>
<body class="pub">
${ruta === '/' ? '<div class="intro" data-intro><div class="intro-velo"></div><img class="intro-logo" src="/estaticos/logo-v.webp" alt="VILLEDA INC" width="640" height="530"><button type="button" class="intro-saltar" data-intro-saltar>Omitir intro</button></div>' : ''}
<a class="saltar" href="#principal">Saltar al contenido</a>
${ctx.preview ? '<div class="franja-preview" role="status">Vista previa con borradores — no publicar</div>' : ''}
<div class="progreso" data-progreso aria-hidden="true"></div>
<header class="cabecera" data-cabecera>
  <div class="contenedor cabecera-in">
    <a class="marca" href="/" aria-label="${esc(s.nombre)}, inicio"><img class="marca-logo" src="/estaticos/logo-sm.webp" alt="Logotipo de VILLEDA" width="34" height="28"><span>${esc(s.nombre_corto)}</span></a>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu" data-menu-btn><span></span><span></span><span class="sr">Menú</span></button>
    <nav id="menu" class="menu" aria-label="Principal"><span class="menu-ind" aria-hidden="true"></span>${navegacion(ctx, ruta)}<a class="nav-wa" href="https://wa.me/message/TKEU76OKQSUJI1" target="_blank" rel="noopener">WhatsApp</a><a class="btn btn-chico" href="/contacto" data-magnetico>Hablemos</a></nav>
  </div>
</header>
${migasHtml}
<main id="principal">
${cuerpo}
</main>
<a class="wa-flotante" href="https://wa.me/message/TKEU76OKQSUJI1" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15l-1.4 5 5.2-1.4A10 10 0 1 0 12 2Zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.600-4-4.700-4.200-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.300c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.300 0 .5l-.4.600-.3.400c-.1.100-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.5.100.6-.1l.9-1.100c.2-.2.400-.2.600-.1l2 .9c.2.100.4.200.5.300.1.200.1.800-.1 1.400Z"/></svg><span>WhatsApp</span></a>
<footer class="pie">
  <div class="contenedor pie-in">
    <div>
      <a class="marca" href="/" aria-label="${esc(s.nombre)}, inicio"><img class="marca-logo" src="/estaticos/logo-sm.webp" alt="Logotipo de VILLEDA" width="34" height="28"><span>${esc(s.nombre_corto)}</span></a>
      <p class="pie-lema">${esc(s.lema)}</p>
      ${contactoLista(s)}
    </div>
    <nav aria-label="Secciones"><p class="pie-titulo">Sitio</p><a href="/nosotros">Nosotros</a><a href="/servicios">Servicios</a><a href="/portafolio">Proyectos</a><a href="/lab">Lab</a><a href="/clientes">Clientes</a><a href="/resultados">Resultados</a><a href="/contacto">Contacto</a></nav>
    <nav aria-label="Legal"><p class="pie-titulo">Legal</p><a href="/aviso-de-privacidad">Aviso de privacidad</a><a href="/terminos">Términos y condiciones</a><a href="/cookies">Política de cookies</a><a href="/aviso-de-privacidad#derechos-arco">Derechos ARCO</a></nav>
  </div>
  <div class="contenedor pie-legal"><small>© ${ctx.anio} ${esc(s.nombre)}. Marcas y logotipos de clientes se muestran con su autorización.</small></div>
</footer>
</body>
</html>
`;
}

function contactoLista(s) {
  const c = s.contacto || {};
  const li = [];
  if (real(c.email)) li.push(`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`);
  if (real(c.telefono)) li.push(`<a href="tel:${esc(c.telefono.replace(/\s/g, ''))}">${esc(c.telefono)}</a>`);
  if (real(c.whatsapp)) li.push(`<a href="https://wa.me/${esc(c.whatsapp.replace(/\D/g, ''))}" rel="noopener">WhatsApp</a>`);
  return li.length ? `<p class="pie-contacto">${li.join(' · ')}</p>` : '';
}

const borrador = (ctx, item) => ctx.preview && (item.estado !== 'publicado' || item.autorizacion_publicacion === false) ? '<span class="chip-borrador">Borrador</span>' : '';
const encabezado = (titulo, subtitulo, etiqueta = '') => `<section class="encabezado"><div class="contenedor revelar">${etiqueta ? `<p class="etiqueta">${esc(etiqueta)}</p>` : ''}<h1>${esc(titulo)}</h1>${subtitulo ? `<p class="sub">${esc(subtitulo)}</p>` : ''}</div></section>`;
const vacio = (texto) => `<div class="vacio revelar"><p>${esc(texto)}</p><a class="btn" href="/contacto">Hablemos de tu proyecto</a></div>`;
const cierre = (ctx) => `<section class="cierre"><div class="contenedor revelar"><h2>${esc(ctx.inicio.cierre_titulo)}</h2><p>${esc(ctx.inicio.cierre_texto)}</p><a class="btn btn-grande" href="/contacto">${esc(ctx.inicio.cta_principal)} ${icono('flecha', 'icono-in')}</a></div></section>`;

function organizacion(s) {
  const sameAs = Object.values(s.redes || {}).filter((u) => urlSegura(u));
  const o = { '@context': 'https://schema.org', '@type': 'Organization', '@id': s.url + '/#organizacion', name: s.nombre, url: s.url + '/', logo: s.url + '/estaticos/logo-512.png', description: s.descripcion };
  if (sameAs.length) o.sameAs = sameAs;
  o.areaServed = { '@type': 'Country', name: 'México' };
  if (real(s.contacto?.email)) o.email = s.contacto.email;
  if (real(s.contacto?.telefono)) o.telephone = s.contacto.telefono;
  if (real(s.ciudad)) o.address = { '@type': 'PostalAddress', addressLocality: s.ciudad, ...(real(s.estado_region) ? { addressRegion: s.estado_region } : {}), addressCountry: s.pais };
  return o;
}

// ---------------------------------------------------------------- tarjetas
const tarjetaServicio = (ctx, sv) => `<a class="tarjeta revelar" href="/servicios/${sv.slug}">${borrador(ctx, sv)}${icono(sv.icono)}<h3>${esc(sv.titulo)}</h3><p>${esc(sv.resumen)}</p>${sv.mostrar_precio && sv.precio_desde ? `<p class="precio">Desde ${mxn(sv.precio_desde)}</p>` : ''}<span class="mas">Ver servicio ${icono('flecha', 'icono-in')}</span></a>`;
const ETAPAS = { publicado: 'Publicado', demo: 'Demo', concepto: 'Concepto' };
// Sólo se marca lo que NO es trabajo real publicado (demo / concepto); lo publicado no lleva sello.
const chipEtapa = (p) => (p.etapa === 'demo' || p.etapa === 'concepto' ? `<span class="etapa etapa-${esc(p.etapa)}">${ETAPAS[p.etapa]}</span>` : '');
const dispositivos = (p, cls, lazy) => `<div class="${cls}"><img class="disp-d" src="${esc(p.imagen)}" alt="${esc(p.titulo)} en computadora" ${lazy ? 'loading="lazy" ' : ''}width="1920" height="1200">${imgSrc(p.imagen_movil) ? `<img class="disp-m" src="${esc(p.imagen_movil)}" alt="${esc(p.titulo)} en celular" ${lazy ? 'loading="lazy" ' : ''}width="780" height="1688">` : ''}</div>`;
const tarjetaProyecto = (ctx, p, i = 0) => `<a class="proyecto revelar${i === 0 ? ' proyecto-grande' : ''}" href="/portafolio/${p.slug}" data-cat="${esc(p.categoria)}" data-tono="${esc(iconoCat(p.categoria))}">${borrador(ctx, p)}<div class="proyecto-img">${imgSrc(p.imagen) ? (imgSrc(p.imagen_movil) ? dispositivos(p, 'mini', true) : `<img src="${esc(p.imagen)}" alt="${esc(p.titulo)}" loading="lazy" width="800" height="500">`) : `<div class="portada-gen">${icono(iconoCat(p.categoria), 'icono icono-portada')}<span>${esc(p.categoria || 'Proyecto')}</span></div>`}${chipEtapa(p)}</div><div class="proyecto-txt"><p class="etiqueta">${esc(p.categoria)}${p.anio ? ' · ' + esc(p.anio) : ''}</p><h3>${esc(p.titulo)}</h3><p>${esc(p.resumen)}</p><span class="mas">Ver caso ${icono('flecha', 'icono-in')}</span></div></a>`;

const anioRango = (ps) => { const a = ps.map((x) => x.anio).filter(Boolean); return a.length ? (Math.min(...a) === Math.max(...a) ? String(a[0]) : `${Math.min(...a)} — ${Math.max(...a)}`) : 'Proyectos'; };


// Preguntas frecuentes (sin cifras ni plazos inventados)
const FAQ = [
  ['¿Qué servicios ofrece VILLEDA INC?', 'Diseñamos y desarrollamos sitios web, catálogos digitales, asistentes de WhatsApp, recepcionista de voz con inteligencia artificial y sistemas a la medida para negocios en México.'],
  ['¿Trabajan con negocios fuera de Tepic?', 'Sí. Estamos en Tepic, Nayarit, y atendemos negocios de todo México, por videollamada, WhatsApp o en persona.'],
  ['¿Cuánto cuesta un sitio web o un asistente?', 'Depende de lo que tu negocio necesite. Cuéntanos tu caso por WhatsApp y te enviamos una propuesta clara, con precio y alcance antes de empezar.'],
  ['¿Cuánto tardan en entregar un proyecto?', 'El tiempo depende del alcance. Al cotizar te damos un calendario con fechas de entrega por etapa.'],
  ['¿Qué pasa con el dominio, el hosting y el mantenimiento?', 'Podemos encargarnos del dominio, el hosting y el mantenimiento, o entregarte todo para que lo administres tú. Lo acordamos en la propuesta.'],
  ['¿Puedo probar una solución antes de contratarla?', 'Sí. En VILLEDA Lab hay demostraciones con datos simulados para que veas cómo funciona.'],
];
const faqLd = (s) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const faqHtml = () => `<section class="seccion" id="preguntas"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">Preguntas frecuentes</p><h2>Lo que nos preguntan antes de empezar</h2></div><div class="faq">${FAQ.map(([q, a]) => `<details class="revelar"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div></div></section>`;

const PROBLEMAS = [
  ['No consigo suficientes clientes', 'Sitio, catálogo y atención por WhatsApp para que más personas te encuentren y te escriban.', '/servicios/sitios-web'],
  ['Mi negocio no tiene presencia digital profesional', 'Un sitio rápido, con tu marca y tu dominio, listo para aparecer en Google.', '/servicios/sitios-web'],
  ['Pierdo tiempo realizando tareas manuales', 'Asistentes y automatizaciones que responden y dan seguimiento por ti.', '/servicios/asistentes-whatsapp'],
  ['No tengo control de mis ventas', 'Sistemas a la medida para registrar ventas, clientes e inventario.', '/servicios/sistemas-a-la-medida'],
  ['Mi publicidad no genera resultados', 'Revisamos tu embudo completo: anuncio, página y seguimiento al cliente.', '/contacto'],
  ['Necesito modernizar mi empresa', 'Digitalizamos procesos con tecnología que tu equipo sí usa.', '/servicios'],
];
const PORQUE = [
  ['Todo en un mismo equipo', 'Desarrollo, diseño, marketing y automatización coordinados, sin repartirte entre proveedores.'],
  ['Trato directo', 'Hablas con quien construye tu proyecto, de principio a fin.'],
  ['Soluciones a la medida', 'Cada proyecto parte de tu negocio, no de una plantilla genérica.'],
  ['Pruébalo antes de contratar', 'En VILLEDA Lab hay demostraciones funcionales con datos simulados.'],
];
// ---------------------------------------------------------------- páginas públicas
export function paginasPublicas(ctx) {
  const { sitio: s, inicio: ini, servicios, proyectos, clientes, demos } = ctx;
  const P = [];
  const add = (pg) => P.push(pg);
  const svPorSlug = Object.fromEntries(servicios.map((x) => [x.slug, x]));
  const clPorSlug = Object.fromEntries(clientes.map((x) => [x.slug, x]));
  const destacados = proyectos.filter((p) => p.destacado).slice(0, 5);
  const casos = proyectos.filter((p) => (p.resultados || []).length);

  // Inicio
  add({ ruta: '/', indexable: true, fuente: ini, html: layout(ctx, {
    ruta: '/', titulo: ini.titulo_seo, descripcion: ini.descripcion_seo,
    ld: [organizacion(s), { '@context': 'https://schema.org', '@type': 'WebSite', '@id': s.url + '/#sitio', name: s.nombre, url: s.url + '/', inLanguage: s.idioma, publisher: { '@id': s.url + '/#organizacion' } }, faqLd(s)],
    cuerpo: `
<section class="hero">
  <div class="hero-fondo" aria-hidden="true"><span class="orbe o1"></span><span class="orbe o2"></span><span class="orbe o3"></span><span class="rejilla"></span></div>
  <div class="contenedor hero-grid">
    <div class="hero-in">
      <p class="etiqueta">${esc(ini.hero_etiqueta)} — Tepic, México</p>
      <h1 data-palabras>${esc(ini.hero_titulo)}</h1>
      <p class="sub">${esc(ini.hero_subtitulo)}</p>
      <div class="acciones"><a class="btn btn-grande" href="/contacto" data-magnetico>${esc(ini.cta_principal)} ${icono('flecha', 'icono-in')}</a><a class="btn btn-fantasma btn-grande" href="/portafolio" data-magnetico>${esc(ini.cta_secundario)}</a></div>
    </div>
    <div class="dispositivos" aria-hidden="true" data-paralaje>
      <div class="laptop"><div class="pantalla"><img src="/medios/os-escritorio.webp" alt="Panel de VILLEDA SAI en computadora: ingresos, gastos y utilidad" width="1200" height="750" fetchpriority="high"></div></div>
      <div class="telefono"><div class="pantalla"><img src="/medios/os-movil.webp" alt="VILLEDA SAI en celular" width="390" height="844"></div></div>
      <p class="pie-mock">VILLEDA SAI · Sistema administrativo central · captura real, datos de demostración</p>
    </div>
  </div>
  <a class="indicador" href="#trabajo" aria-label="Ir a proyectos"><span></span></a>
</section>
${proyectos.length ? `<div class="marquesina" aria-hidden="true"><div class="marquesina-pista">${[0, 1].map(() => `<ul>${[...servicios.map((x) => x.titulo), ...proyectos.map((x) => x.titulo)].map((t) => `<li>${esc(t)}</li>`).join('')}</ul>`).join('')}</div></div>` : ''}
<section class="cifras"><div class="contenedor"><ul class="cifras-in">
  <li class="revelar"><strong data-contar="${proyectos.length}">${proyectos.length}</strong><span>Proyectos construidos</span></li>
  <li class="revelar"><strong data-contar="${servicios.length}">${servicios.length}</strong><span>Servicios</span></li>
  <li class="revelar"><strong>24/7</strong><span>Asistentes que atienden por ti</span></li>
  <li class="revelar"><strong>1:1</strong><span>Trato directo con quien construye</span></li>
</ul></div></section>
<section class="seccion" id="problemas"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">Problemas</p><h2>¿Qué problemas solucionamos?</h2></div><div class="rejilla-tarjetas">${PROBLEMAS.map(([t, d, h]) => `<a class="tarjeta revelar" href="${h}"><h3>${esc(t)}</h3><p>${esc(d)}</p></a>`).join('')}</div></div></section>
${destacados.length ? `<section class="seccion" id="trabajo"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">${anioRango(proyectos)}</p><h2 class="titulo-mascara">Proyectos seleccionados.</h2><a class="ver-todo" href="/portafolio">Ver los ${proyectos.length} proyectos ${icono('flecha', 'icono-in')}</a></div><div class="bento">${destacados.map((x, i) => tarjetaProyecto(ctx, x, i)).join('')}</div><ul class="nube revelar" aria-label="Todos los proyectos">${proyectos.map((x) => `<li><a href="/portafolio/${x.slug}">${esc(x.titulo)}</a></li>`).join('')}</ul></div></section>` : ''}
${servicios.length ? `<section class="seccion seccion-alt"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">Servicios</p><h2>Lo que hacemos</h2></div><div class="rejilla-tarjetas">${servicios.map((x) => tarjetaServicio(ctx, x)).join('')}</div></div></section>` : ''}
<section class="escenas" data-escenas aria-label="Cómo trabajamos"><div class="escenas-pin"><img class="escenas-logo" src="/estaticos/logo-v.webp" alt="Logotipo de VILLEDA" width="640" height="530" loading="lazy"><div class="escenas-txt"><p class="etiqueta">Escena <span data-esc-n>01</span> / 04</p><div class="escenas-lista"><article class="escena activa"><p class="escena-titulo">Estrategia.</p><p>Entendemos tu negocio antes de tocar una línea de código.</p></article><article class="escena"><p class="escena-titulo">Diseño.</p><p>Una identidad clara que se ve bien en el celular de tu cliente.</p></article><article class="escena"><p class="escena-titulo">Tecnología.</p><p>Sitios, catálogos y sistemas rápidos, hechos a la medida.</p></article><article class="escena"><p class="escena-titulo">Inteligencia artificial.</p><p>Asistentes que atienden por WhatsApp mientras tú trabajas.</p></article></div></div></div><div class="escenas-pasos" aria-hidden="true"><span></span><span></span><span></span><span></span></div></section>
<section class="seccion"><div class="contenedor lab-teaser revelar"><div><p class="etiqueta">VILLEDA Lab</p><h2>Pruébalo antes de contratarlo.</h2><p class="sub">Demos funcionales con datos ficticios: gestión de ingresos y ventas, citas y atención automatizada.</p><a class="btn btn-grande" href="/lab" data-magnetico>Entrar al Lab ${icono('flecha', 'icono-in')}</a></div><ul class="lab-chips"><li>VILLEDA SAI</li><li>VILLEDA Booking</li><li>VILLEDA AI</li></ul></div></section>
<section class="seccion seccion-alt"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">Método</p><h2>${esc(ini.metodo_titulo)}</h2></div><ol class="pasos">${(ini.metodo || []).map((m, i) => `<li class="paso revelar"><span class="paso-n">${String(i + 1).padStart(2, '0')}</span><h3>${esc(m.titulo)}</h3><p>${esc(m.texto)}</p></li>`).join('')}</ol></div></section>
${clientes.length ? `<section class="seccion"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">Clientes</p><h2>Negocios que confían en nosotros</h2></div><ul class="logos">${clientes.map((cl) => `<li class="revelar"><a href="/clientes/${cl.slug}">${imgSrc(cl.logo) ? `<img src="${esc(cl.logo)}" alt="${esc(cl.nombre)}" loading="lazy" height="48">` : esc(cl.nombre)}</a></li>`).join('')}</ul></div></section>` : ''}
<section class="seccion" id="por-que"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">¿Por qué VILLEDA?</p><h2>Tecnología, creatividad y estrategia en un mismo equipo</h2></div><ul class="rejilla-tarjetas">${PORQUE.map(([t, d]) => `<li class="tarjeta revelar"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ul></div></section>
<section class="seccion seccion-alt" id="diagnostico"><div class="contenedor"><div class="seccion-cab revelar"><p class="etiqueta">Diagnóstico empresarial</p><h2>Cuéntanos de tu negocio y te proponemos el siguiente paso</h2></div><form class="formulario revelar" method="get" action="/contacto" aria-label="Diagnóstico empresarial">
  <div class="campo"><label for="d-giro">Giro de tu negocio</label><input id="d-giro" name="giro" maxlength="80" autocomplete="off"></div>
  <div class="campo"><label for="d-nec">¿Qué necesitas?</label><select id="d-nec" name="necesidad"><option value="">Selecciona una opción</option>${PROBLEMAS.map(([t]) => `<option>${esc(t)}</option>`).join('')}</select></div>
  <div class="campo"><label for="d-pres">Presupuesto aproximado <span class="opc">(opcional)</span></label><input id="d-pres" name="presupuesto" maxlength="40" autocomplete="off"></div>
  <div class="campo"><label for="d-obj">¿Qué quieres lograr?</label><textarea id="d-obj" name="objetivo" rows="3" maxlength="500"></textarea></div>
  <button class="btn btn-grande" type="submit">Continuar con mi diagnóstico ${icono('flecha', 'icono-in')}</button>
</form></div></section>
${faqHtml()}
${cierre(ctx)}` }) });

  // Nosotros
  {
    const n = ctx.nosotros;
    add({ ruta: '/nosotros', indexable: !n.minimo, fuente: n.minimo ? null : n, html: layout(ctx, { ruta: '/nosotros', titulo: n.titulo_seo, descripcion: n.descripcion_seo, migas: [['Nosotros', '/nosotros']], noindex: !!n.minimo,
      ld: [organizacion(s)],
      cuerpo: `${encabezado(n.titulo, n.subtitulo, 'Nosotros')}<section class="seccion"><div class="contenedor texto revelar">${borrador(ctx, n)}${parrafos(n.cuerpo)}</div><div class="contenedor"><ul class="rejilla-tarjetas">${(n.valores || []).map((v) => `<li class="tarjeta revelar"><h3>${esc(v.titulo)}</h3><p>${esc(v.texto)}</p></li>`).join('')}</ul></div></section>${cierre(ctx)}` }) });
  }

  // Servicios
  add({ ruta: '/servicios', indexable: servicios.length > 0, html: layout(ctx, { ruta: '/servicios', titulo: `Servicios — ${s.nombre}`, descripcion: `Servicios de ${s.nombre}: ${servicios.map((x) => x.titulo).join(', ') || 'desarrollo web, sistemas y asistentes con IA'}.`, migas: [['Servicios', '/servicios']], noindex: !servicios.length,
    cuerpo: `${encabezado('Servicios', 'Soluciones digitales a la medida de tu negocio.', 'Qué hacemos')}<section class="seccion"><div class="contenedor">${servicios.length ? `<div class="rejilla-tarjetas">${servicios.map((x) => tarjetaServicio(ctx, x)).join('')}</div>` : vacio('Estamos actualizando nuestro catálogo de servicios.')}</div></section>${cierre(ctx)}` }) });
  for (const sv of servicios) {
    const relacionados = proyectos.filter((p) => (p.servicios || []).includes(sv.slug));
    const ld = { '@context': 'https://schema.org', '@type': 'Service', name: sv.titulo, description: sv.resumen, serviceType: sv.titulo, provider: { '@id': s.url + '/#organizacion' }, areaServed: { '@type': 'Country', name: 'México' }, url: `${s.url}/servicios/${sv.slug}` };
    if (sv.mostrar_precio && sv.precio_desde) ld.offers = { '@type': 'Offer', priceCurrency: 'MXN', priceSpecification: { '@type': 'PriceSpecification', minPrice: sv.precio_desde, priceCurrency: 'MXN' } };
    add({ ruta: `/servicios/${sv.slug}`, indexable: true, fuente: sv, html: layout(ctx, { ruta: `/servicios/${sv.slug}`, titulo: sv.titulo_seo || `${sv.titulo} — ${s.nombre}`, descripcion: sv.descripcion_seo || sv.resumen, migas: [['Servicios', '/servicios'], [sv.titulo, `/servicios/${sv.slug}`]], ld: [ld],
      cuerpo: `${encabezado(sv.titulo, sv.resumen, 'Servicio')}<section class="seccion"><div class="contenedor dos-col"><div class="texto revelar">${borrador(ctx, sv)}${parrafos(sv.descripcion)}</div><aside class="caja revelar">${icono(sv.icono, 'icono icono-grande')}<h2>Incluye</h2><ul class="lista-check">${(sv.incluye || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>${sv.mostrar_precio && sv.precio_desde ? `<p class="precio">Desde ${mxn(sv.precio_desde)}</p><p class="nota">Precio informativo; la cotización final depende del alcance.</p>` : ''}<a class="btn" href="/contacto?servicio=${sv.slug}">Cotizar este servicio</a></aside></div></section>${relacionados.length ? `<section class="seccion seccion-alt"><div class="contenedor"><h2 class="revelar">Proyectos relacionados</h2><div class="rejilla-proyectos">${relacionados.map((p) => tarjetaProyecto(ctx, p)).join('')}</div></div></section>` : ''}${cierre(ctx)}` }) });
  }

  // Portafolio
  add({ ruta: '/portafolio', indexable: proyectos.length > 0, html: layout(ctx, { ruta: '/portafolio', titulo: `Portafolio — ${s.nombre}`, descripcion: `Proyectos realizados por ${s.nombre}: sitios web, catálogos, sistemas y asistentes con IA.`, migas: [['Portafolio', '/portafolio']], noindex: !proyectos.length,
    cuerpo: `${encabezado('Portafolio', 'Lo que hemos construido: sistemas, asistentes, sitios y herramientas para negocios.', 'Trabajo')}<section class="seccion"><div class="contenedor">${proyectos.length ? `<div class="filtros revelar" role="group" aria-label="Filtrar por categoría"><button type="button" class="filtro activo" data-filtro="">Todos <b>${proyectos.length}</b></button>${[...new Set(proyectos.map((x) => x.categoria).filter(Boolean))].map((c) => `<button type="button" class="filtro" data-filtro="${esc(c)}">${esc(c)} <b>${proyectos.filter((x) => x.categoria === c).length}</b></button>`).join('')}</div><div class="rejilla-proyectos" data-rejilla-filtro>${proyectos.map((p, i) => tarjetaProyecto(ctx, p, -1 - i)).join('')}</div>` : vacio('Muy pronto publicaremos aquí nuestros proyectos.')}</div></section>${cierre(ctx)}` }) });
  for (const p of proyectos) {
    const cl = clPorSlug[p.cliente];
    const ld = { '@context': 'https://schema.org', '@type': 'CreativeWork', name: p.titulo, description: p.resumen, creator: { '@id': s.url + '/#organizacion' }, url: `${s.url}/portafolio/${p.slug}` };
    if (p.anio) ld.dateCreated = String(p.anio);
    if (imgSrc(p.imagen)) ld.image = /^https?:/.test(p.imagen) ? p.imagen : s.url + p.imagen;
    add({ ruta: `/portafolio/${p.slug}`, indexable: true, fuente: p, html: layout(ctx, { ruta: `/portafolio/${p.slug}`, titulo: p.titulo_seo || `${p.titulo} — Portafolio ${s.nombre_corto}`, descripcion: p.descripcion_seo || p.resumen, migas: [['Portafolio', '/portafolio'], [p.titulo, `/portafolio/${p.slug}`]], ld: [ld], tipo: 'article', imagen: imgSrc(p.imagen) || undefined,
      cuerpo: `${encabezado(p.titulo, p.resumen, [p.categoria, p.anio].filter(Boolean).join(' · '))}<section class="seccion"><div class="contenedor">${borrador(ctx, p)}${chipEtapa(p) ? `<p class="estado-caso">${chipEtapa(p)}` : ''}${p.etapa === 'demo' ? '<span>Demostración con datos simulados.</span>' : p.etapa === 'concepto' ? '<span>Concepto: aún no es un trabajo contratado.</span>' : ''}${chipEtapa(p) ? '</p>' : ''}${imgSrc(p.imagen) ? (imgSrc(p.imagen_movil) ? dispositivos(p, 'portada-disp revelar', false) : `<img class="portada revelar" src="${esc(p.imagen)}" alt="${esc(p.titulo)}" width="1200" height="700">`) : ''}<div class="dos-col"><div class="texto revelar">${p.contexto ? `<h2>El contexto</h2>${parrafos(p.contexto)}` : ''}<h2>El reto</h2>${parrafos(p.reto)}<h2>La solución</h2>${parrafos(p.solucion)}${(p.funcionalidades || []).length ? `<h2>Funcionalidades</h2><ul class="lista-check">${p.funcionalidades.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}</div><aside class="caja revelar">${cl ? `<p class="etiqueta">Cliente</p><p><a href="/clientes/${cl.slug}">${esc(cl.nombre)}</a></p>` : ''}${(p.servicios || []).filter((x) => svPorSlug[x]).length ? `<p class="etiqueta">Servicios</p><ul>${p.servicios.filter((x) => svPorSlug[x]).map((x) => `<li><a href="/servicios/${x}">${esc(svPorSlug[x].titulo)}</a></li>`).join('')}</ul>` : ''}${urlSegura(p.url) ? `<a class="btn" href="${esc(p.url)}" rel="noopener" target="_blank">Ver proyecto en vivo</a>` : ''}<a class="btn btn-fantasma" href="/contacto?servicio=${esc((p.servicios || [])[0] || '')}&amp;proyecto=${esc(p.slug)}" data-magnetico>Quiero algo como esto</a></aside></div>${(p.resultados || []).length ? `<h2 class="revelar">Resultados</h2><ul class="metricas">${p.resultados.map((r) => `<li class="revelar"><strong>${esc(r.valor)}</strong><span>${esc(r.indicador)}</span></li>`).join('')}</ul>` : ''}</div></section>${cierre(ctx)}` }) });
  }

  // Clientes
  add({ ruta: '/clientes', indexable: clientes.length > 0, html: layout(ctx, { ruta: '/clientes', titulo: `Clientes — ${s.nombre}`, descripcion: `Negocios que trabajan con ${s.nombre}.`, migas: [['Clientes', '/clientes']], noindex: !clientes.length,
    cuerpo: `${encabezado('Clientes', 'Sólo mostramos clientes que autorizaron publicar su nombre y marca.', 'Quiénes confían en nosotros')}<section class="seccion"><div class="contenedor">${clientes.length ? `<div class="rejilla-tarjetas">${clientes.map((cl) => `<a class="tarjeta revelar" href="/clientes/${cl.slug}">${borrador(ctx, cl)}${imgSrc(cl.logo) ? `<img class="logo-cliente" src="${esc(cl.logo)}" alt="${esc(cl.nombre)}" loading="lazy" height="56">` : ''}<h3>${esc(cl.nombre)}</h3><p>${esc([cl.sector, cl.ciudad].filter(real).join(' · '))}</p></a>`).join('')}</div>` : vacio('Muy pronto presentaremos aquí a nuestros clientes.')}</div></section>${cierre(ctx)}` }) });
  for (const cl of clientes) {
    const suyos = proyectos.filter((p) => p.cliente === cl.slug);
    add({ ruta: `/clientes/${cl.slug}`, indexable: true, fuente: cl, html: layout(ctx, { ruta: `/clientes/${cl.slug}`, titulo: `${cl.nombre} — Clientes ${s.nombre_corto}`, descripcion: cl.descripcion || `Proyectos de ${s.nombre} para ${cl.nombre}.`, migas: [['Clientes', '/clientes'], [cl.nombre, `/clientes/${cl.slug}`]],
      cuerpo: `${encabezado(cl.nombre, [cl.sector, cl.ciudad].filter(real).join(' · '), 'Cliente')}<section class="seccion"><div class="contenedor">${borrador(ctx, cl)}<div class="texto revelar">${parrafos(cl.descripcion)}${cl.testimonio ? `<blockquote class="testimonio"><p>“${esc(cl.testimonio)}”</p>${cl.testimonio_autor ? `<cite>${esc(cl.testimonio_autor)}</cite>` : ''}</blockquote>` : ''}${urlSegura(cl.sitio_web) ? `<p><a href="${esc(cl.sitio_web)}" rel="noopener" target="_blank">Visitar sitio de ${esc(cl.nombre)}</a></p>` : ''}</div>${suyos.length ? `<h2 class="revelar">Proyectos</h2><div class="rejilla-proyectos">${suyos.map((p) => tarjetaProyecto(ctx, p)).join('')}</div>` : ''}</div></section>${cierre(ctx)}` }) });
  }

  // Resultados (casos de éxito)
  add({ ruta: '/resultados', indexable: casos.length > 0, html: layout(ctx, { ruta: '/resultados', titulo: `Casos de éxito — ${s.nombre}`, descripcion: `Resultados medibles de proyectos de ${s.nombre}.`, migas: [['Resultados', '/resultados']], noindex: !casos.length,
    cuerpo: `${encabezado('Resultados', 'Casos de éxito con cifras reales, publicadas con autorización.', 'Casos de éxito')}<section class="seccion"><div class="contenedor">${casos.length ? casos.map((p) => `<article class="caso revelar">${borrador(ctx, p)}<div><p class="etiqueta">${esc(p.categoria)}</p><h2><a href="/portafolio/${p.slug}">${esc(p.titulo)}</a></h2><p>${esc(p.resumen)}</p></div><ul class="metricas">${p.resultados.map((r) => `<li><strong>${esc(r.valor)}</strong><span>${esc(r.indicador)}</span></li>`).join('')}</ul></article>`).join('') : vacio('Estamos documentando los resultados de nuestros proyectos.')}</div></section>${cierre(ctx)}` }) });

  // Demos
  add({ ruta: '/demo', indexable: demos.length > 0, html: layout(ctx, { ruta: '/demo', titulo: `Demostraciones — ${s.nombre}`, descripcion: `Prueba demostraciones de ${s.nombre} con datos simulados.`, migas: [['Demos', '/demo']], noindex: !demos.length,
    cuerpo: `${encabezado('Demostraciones', 'Prueba nuestras soluciones. Todas usan datos simulados y están separadas de cualquier sistema real.', 'Pruébalo')}<section class="seccion"><div class="contenedor">${demos.length ? `<div class="rejilla-tarjetas">${demos.map((d) => `<article class="tarjeta revelar">${borrador(ctx, d)}<h3>${esc(d.titulo)}</h3><p>${esc(d.descripcion)}</p><p class="nota">Datos simulados.</p>${urlSegura(d.url) ? `<a class="btn btn-chico" href="${esc(d.url)}" rel="noopener" target="_blank">Abrir demo</a>` : ''}</article>`).join('')}</div>` : vacio('Muy pronto podrás probar aquí nuestras demostraciones.')}</div></section>${cierre(ctx)}` }) });

  // VILLEDA Lab (demos con datos ficticios, todo en el navegador)
  add({ ruta: '/lab', indexable: true, html: layout(ctx, { ruta: '/lab', titulo: `VILLEDA Lab — Demos interactivas | ${s.nombre}`, descripcion: 'Prueba demos de gestión empresarial, citas y atención con IA. Todo con datos ficticios.', migas: [['Lab', '/lab']], scripts: ['/estaticos/lab.js?v='+V],
    cuerpo: `${encabezado('VILLEDA Lab', 'Prueba los sistemas antes de contratarlos. Todo es una demostración con datos ficticios, aislada de cualquier sistema real.', 'Pruébalo')}
<section class="seccion"><div class="contenedor lab">
  <article class="lab-demo revelar" id="os"><header><p class="etiqueta">VILLEDA SAI · Sistema administrativo central</p><h2>Ingresos, egresos y ventas</h2><p class="nota">Datos ficticios. Cambia el periodo y agrega un movimiento.</p></header>
    <div class="lab-os" data-lab-os>
      <div class="lab-tabs" role="group" aria-label="Periodo"><button type="button" class="filtro activo" data-os-rango="7">7 días</button><button type="button" class="filtro" data-os-rango="30">30 días</button></div>
      <ul class="lab-kpis"><li><span>Ingresos</span><strong data-os-ing>$0</strong></li><li><span>Egresos</span><strong data-os-egr>$0</strong></li><li><span>Utilidad</span><strong data-os-uti>$0</strong></li></ul>
      <div class="lab-barras" data-os-barras aria-label="Ingresos por día"></div>
      <form class="lab-form" data-os-form><label class="sr" for="os-monto">Monto</label><input id="os-monto" name="monto" type="number" min="1" max="99999" placeholder="Monto ficticio" required><select name="tipo" aria-label="Tipo"><option value="i">Ingreso</option><option value="e">Egreso</option></select><button class="btn btn-chico" type="submit">Agregar</button></form>
    </div></article>
  <article class="lab-demo revelar" id="booking"><header><p class="etiqueta">VILLEDA Booking</p><h2>Citas en línea</h2><p class="nota">Datos ficticios. Elige un día y un horario.</p></header>
    <div class="lab-book" data-lab-book><div class="lab-dias" data-book-dias role="group" aria-label="Día"></div><div class="lab-horas" data-book-horas role="group" aria-label="Horario"></div><p class="lab-conf" data-book-conf role="status" aria-live="polite">Elige un horario disponible.</p></div></article>
  <article class="lab-demo revelar" id="ai"><header><p class="etiqueta">VILLEDA AI</p><h2>Atención automatizada</h2><p class="nota">Respuestas de ejemplo guionadas, sin IA real ni datos reales.</p></header>
    <div class="lab-ai" data-lab-ai><div class="lab-chat" data-ai-chat role="log" aria-live="polite"></div><div class="lab-sug" data-ai-sug></div></div></article>
</div></section>${cierre(ctx)}` }) });

  // Contacto + gracias
  add({ ruta: '/contacto', indexable: true, html: layout(ctx, { ruta: '/contacto', titulo: `Contacto — ${s.nombre}`, descripcion: `Cotiza tu proyecto con ${s.nombre}. Te respondemos con una propuesta clara.`, migas: [['Contacto', '/contacto']],
    ld: [{ '@context': 'https://schema.org', '@type': 'ContactPage', name: `Contacto — ${s.nombre}`, url: s.url + '/contacto', about: { '@id': s.url + '/#organizacion' } }],
    cuerpo: `${encabezado('Contacto', 'Cuéntanos qué necesitas. Respondemos a la brevedad.', 'Hablemos')}<section class="seccion"><div class="contenedor dos-col">${formularioContacto(ctx)}<aside class="caja revelar"><h2>Contacto directo</h2>${contactoLista(s) || '<p class="nota">Usa el formulario y te contactamos.</p>'}<p class="nota">Tus datos se usan sólo para responder tu solicitud. Consulta el <a href="/aviso-de-privacidad">aviso de privacidad</a>.</p></aside></div></section>` }) });
  add({ ruta: '/contacto/gracias', indexable: false, html: layout(ctx, { ruta: '/contacto/gracias', titulo: `Gracias — ${s.nombre}`, descripcion: 'Recibimos tu mensaje.', noindex: true,
    cuerpo: `${encabezado('¡Gracias!', 'Recibimos tu mensaje y te contactaremos pronto.')}<section class="seccion"><div class="contenedor"><a class="btn" href="/">Volver al inicio</a></div></section>` }) });

  // Legales
  for (const lg of legales(ctx)) add({ ruta: lg.ruta, indexable: true, html: layout(ctx, { ruta: lg.ruta, titulo: `${lg.titulo} — ${s.nombre}`, descripcion: lg.descripcion, migas: [[lg.titulo, lg.ruta]],
    cuerpo: `${encabezado(lg.titulo, `Última actualización: ${s.legal.fecha_actualizacion}`)}<section class="seccion"><div class="contenedor texto legal">${!s.legal.revisado_por_abogado && ctx.preview ? '<p class="aviso-revision">Pendiente de revisión jurídica.</p>' : ''}${lg.html}</div></section>` }) });

  return P;
}

function formularioContacto(ctx) {
  const opciones = ctx.servicios.map((x) => `<option value="${x.slug}">${esc(x.titulo)}</option>`).join('');
  return `<form class="formulario revelar" method="post" action="/api/contacto" data-form-contacto novalidate>
  <div class="campo"><label for="f-nombre">Nombre</label><input id="f-nombre" name="nombre" autocomplete="name" required maxlength="120"></div>
  <div class="campo"><label for="f-email">Correo electrónico</label><input id="f-email" name="email" type="email" autocomplete="email" required maxlength="160"></div>
  <div class="campo"><label for="f-tel">Teléfono <span class="opc">(opcional)</span></label><input id="f-tel" name="telefono" type="tel" autocomplete="tel" maxlength="30"></div>
  ${opciones ? `<div class="campo"><label for="f-servicio">Servicio de interés</label><select id="f-servicio" name="servicio"><option value="">Selecciona una opción</option>${opciones}<option value="otro">Otro</option></select></div>` : ''}
  <div class="campo"><label for="f-msg">¿En qué te ayudamos?</label><textarea id="f-msg" name="mensaje" rows="5" required maxlength="3000"></textarea></div>
  <div class="campo trampa" aria-hidden="true"><label for="f-web">No llenar</label><input id="f-web" name="sitio_web" tabindex="-1" autocomplete="off"></div>
  <label class="check"><input type="checkbox" name="consentimiento" value="si" required> <span>He leído el <a href="/aviso-de-privacidad" target="_blank">aviso de privacidad</a> y acepto que mis datos se usen para atender esta solicitud.</span></label>
  <label class="check"><input type="checkbox" name="comercial" value="si"> <span>Acepto recibir información comercial de ${esc(ctx.sitio.nombre)} (opcional).</span></label>
  <button class="btn btn-grande" type="submit">Enviar mensaje</button>
  <p class="form-estado" role="status" aria-live="polite" data-form-estado></p>
</form>`;
}

// ---------------------------------------------------------------- textos legales (base; requieren revisión jurídica)
function legales(ctx) {
  const s = ctx.sitio, L = s.legal;
  const resp = esc(L.responsable), dom = esc(L.domicilio), mail = esc(L.email_privacidad);
  return [
    { ruta: '/aviso-de-privacidad', titulo: 'Aviso de privacidad', descripcion: `Aviso de privacidad integral de ${s.nombre}: qué datos personales tratamos, para qué y cómo ejercer tus derechos ARCO.`, html: `
<h2>1. Responsable</h2><p>${resp}${L.rfc ? ` (RFC ${esc(L.rfc)})` : ''}, con domicilio en ${dom}, es responsable del tratamiento de tus datos personales conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares y su normativa aplicable.</p>
<h2>2. Datos personales que tratamos</h2><p>Datos de identificación y contacto que nos proporcionas en el formulario o por otros medios: nombre, correo electrónico, teléfono (opcional) y el contenido de tu mensaje. <strong>No solicitamos datos personales sensibles</strong> ni datos financieros a través de este sitio.</p>
<h2>3. Finalidades</h2><p><strong>Necesarias:</strong> atender tu solicitud, elaborar cotizaciones, dar seguimiento a la relación comercial y cumplir obligaciones legales.</p><p><strong>Adicionales (opcionales):</strong> enviarte información comercial y promociones. Puedes negarte desde el formulario (casilla no marcada) o en cualquier momento escribiendo a ${mail}; negarte no afecta las finalidades necesarias.</p>
<h2>4. Transferencias y encargados</h2><p>No vendemos ni cedemos tus datos. Pueden ser tratados por proveedores que nos prestan servicios de alojamiento y comunicaciones, en calidad de encargados y bajo obligaciones de confidencialidad, así como comunicarse a autoridades cuando una ley lo exija.</p>
<h2 id="derechos-arco">5. Derechos ARCO y revocación del consentimiento</h2><p>Puedes solicitar el <strong>acceso, rectificación, cancelación u oposición</strong> al tratamiento de tus datos, así como revocar tu consentimiento o limitar su uso, enviando un correo a <strong>${mail}</strong> con: tu nombre, un medio para responderte, el documento que acredite tu identidad (o la de tu representante), la descripción clara del derecho que deseas ejercer y cualquier elemento que facilite localizar tus datos. Responderemos en los plazos que establece la ley.</p>
<h2>6. Conservación</h2><p>Conservamos tus datos sólo el tiempo necesario para las finalidades descritas y las obligaciones legales aplicables; después se eliminan o bloquean.</p>
<h2>7. Cookies y tecnologías similares</h2><p>Este sitio no usa cookies de publicidad ni de rastreo. Consulta la <a href="/cookies">política de cookies</a>.</p>
<h2>8. Cambios a este aviso</h2><p>Cualquier cambio se publicará en esta misma página, indicando la fecha de actualización.</p>` },
    { ruta: '/terminos', titulo: 'Términos y condiciones', descripcion: `Términos y condiciones de uso del sitio de ${s.nombre}.`, html: `
<h2>1. Uso del sitio</h2><p>Al usar este sitio aceptas estos términos. El contenido es informativo y puede cambiar sin previo aviso.</p>
<h2>2. Propiedad intelectual</h2><p>Los textos, diseños y código de este sitio pertenecen a ${esc(s.nombre)} o a sus titulares. Las marcas, logotipos, fotografías y testimonios de clientes se muestran con su autorización y pertenecen a sus respectivos titulares.</p>
<h2>3. Cotizaciones y precios</h2><p>Los precios mostrados como «desde» son informativos. Ningún servicio se considera contratado hasta que exista una propuesta aceptada por escrito con alcance, precio, impuestos aplicables y plazos.</p>
<h2>4. Demostraciones</h2><p>Las demostraciones usan datos simulados y no están conectadas a sistemas de producción.</p>
<h2>5. Enlaces externos</h2><p>Los sitios de terceros enlazados se rigen por sus propias políticas.</p>
<h2>6. Legislación aplicable</h2><p>Estos términos se rigen por las leyes de los Estados Unidos Mexicanos.</p>
<h2>7. Contacto</h2><p>Dudas sobre estos términos: ${mail}.</p>` },
    { ruta: '/cookies', titulo: 'Política de cookies', descripcion: `Cómo usa ${s.nombre} las cookies y tecnologías similares.`, html: `
<h2>Qué usamos</h2><p>El sitio público <strong>no instala cookies de publicidad, analítica ni rastreo</strong>. Por eso no mostramos un banner de consentimiento.</p>
<h2>Áreas privadas</h2><p>Las secciones privadas (<code>/app</code> y <code>/admin</code>) usan cookies técnicas estrictamente necesarias para mantener la sesión segura de usuarios autorizados.</p>
<h2>Cambios</h2><p>Si en el futuro incorporamos analítica o publicidad, lo haremos sólo con tu consentimiento previo y actualizaremos esta política.</p>` },
  ];
}

// ---------------------------------------------------------------- otros archivos públicos
export function pagina404(ctx) {
  return layout(ctx, { ruta: '/404', titulo: `Página no encontrada — ${ctx.sitio.nombre}`, descripcion: 'La página que buscas no existe.', noindex: true,
    cuerpo: `${encabezado('Página no encontrada', 'Puede que el enlace haya cambiado.')}<section class="seccion"><div class="contenedor acciones"><a class="btn" href="/">Ir al inicio</a><a class="btn btn-fantasma" href="/portafolio">Ver portafolio</a></div></section>` });
}

export function robots(s, preview) {
  if (preview) return 'User-agent: *\nDisallow: /\n';
  return `# ${s.nombre} — sitio público indexable; zonas privadas fuera de buscadores.
# Ojo: robots.txt NO es seguridad. /app y /admin exigen inicio de sesión (Cloudflare Access + servidor).
User-agent: *
Allow: /
Disallow: /app/
Disallow: /admin/
Disallow: /api/
Disallow: /contacto/gracias

Sitemap: ${s.url}/sitemap.xml
`;
}

export function sitemapXml(s, rutas) {
  const hoy = new Date().toISOString().slice(0, 10);
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${rutas.map((r) => `  <url><loc>${s.url}${r === '/' ? '/' : r}</loc><lastmod>${hoy}</lastmod></url>`).join('\n')}
</urlset>
`;
}

// ---------------------------------------------------------------- zona privada /app (hub y módulos en construcción)
const MODULOS = [
  { ruta: 'finanzas/', titulo: 'Finanzas', texto: 'Ingresos, egresos, facturas, préstamos, presupuestos y reportes (empresa y personal).', listo: true },
  { ruta: 'crm/', titulo: 'CRM', texto: 'Prospectos que llegan del formulario de contacto. Primera versión: bandeja de solicitudes.', listo: true },
  { ruta: 'ventas/', titulo: 'Ventas', texto: 'Embudo de oportunidades y cierres.' },
  { ruta: 'proyectos/', titulo: 'Proyectos', texto: 'Seguimiento de proyectos por cliente.' },
  { ruta: 'cotizaciones/', titulo: 'Cotizaciones', texto: 'Propuestas con alcance, precio e impuestos.' },
  { ruta: 'estadisticas/', titulo: 'Estadísticas', texto: 'Indicadores del negocio en un tablero.' },
  { ruta: 'configuracion/', titulo: 'Configuración', texto: 'Usuarios, roles y seguridad.' },
];

function layoutApp(titulo, cuerpo, extraHead = '') {
  return `<!DOCTYPE html>
<html lang="es-MX">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow"><meta name="referrer" content="no-referrer">
<title>${esc(titulo)} — VILLEDA App</title>
<link rel="icon" href="/estaticos/favicon.png" type="image/png">
<link rel="stylesheet" href="/estaticos/sitio.css?v=${V}">${extraHead}
</head>
<body class="app">
<header class="cabecera"><div class="contenedor cabecera-in"><a class="marca" href="/app/"><img class="marca-logo" src="/estaticos/logo-sm.webp" alt="Logotipo de VILLEDA" width="34" height="28"><span>VILLEDA App</span></a><nav class="menu menu-app" aria-label="App"><a href="/app/">Inicio</a><a href="/">Sitio público</a><a href="/cdn-cgi/access/logout">Cerrar sesión</a></nav></div></header>
<main id="principal" class="contenedor app-main">${cuerpo}</main>
</body>
</html>
`;
}

export function paginasApp() {
  const hub = layoutApp('Inicio', `<h1>Sistema empresarial</h1><p class="sub">Zona privada. Acceso con inicio de sesión + segundo factor (Cloudflare Access) y verificación de permisos en el servidor.</p>
<div class="rejilla-tarjetas">${MODULOS.map((m) => `<a class="tarjeta${m.listo ? '' : ' tarjeta-pendiente'}" href="/app/${m.ruta}"><h2>${esc(m.titulo)}</h2><p>${esc(m.texto)}</p><span class="chip-${m.listo ? 'listo' : 'pendiente'}">${m.listo ? 'Disponible' : 'En construcción'}</span></a>`).join('')}</div>`);
  const out = [{ archivo: 'app/index.html', html: hub }];
  for (const m of MODULOS.filter((x) => !x.listo)) {
    out.push({ archivo: `app/${m.ruta}index.html`, html: layoutApp(m.titulo, `<h1>${esc(m.titulo)}</h1><p class="sub">${esc(m.texto)}</p><p class="nota">Módulo en construcción. Se habilitará con base de datos protegida por organización (RLS) — ver docs/PLATAFORMA.md.</p><a class="btn" href="/app/">Volver</a>`) });
  }
  out.push({ archivo: 'app/crm/index.html', html: layoutApp('CRM', `<h1>CRM · Solicitudes de contacto</h1><p class="sub">Mensajes enviados desde villeda.com.mx/contacto. Se leen del servidor sólo con sesión autorizada.</p><div data-crm><p class="nota">Cargando…</p></div>`, '\n<script src="/estaticos/crm.js" defer></script>') });
  return out;
}
