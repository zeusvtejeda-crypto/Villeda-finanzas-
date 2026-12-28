#!/usr/bin/env node
// Genera el rediseño de Happy Smiles (EN en la raíz, ES en es/). Sin dependencias.
//   node tools/happysmiles/build.mjs        -> demo en sitio/demos/happysmiles/
//   HS_PROD=1 node tools/happysmiles/build.mjs -> versión para happysmilesla.com en dist-happysmiles/
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BRAND, OFFICES, PHOTOS, DOCTORS, STAFF, TREATMENTS, NEEDS, VISIT, BENEFITS, FAQ, VIDEOS, PRIVACY, TERMS } from './data.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(HERE, '..', '..');
const PROD = process.env.HS_PROD === '1';
const BASE = PROD ? '/' : '/demos/happysmiles/';
const ORIGIN = PROD ? 'https://happysmilesla.com' : 'https://villeda.com.mx';
const OUT = process.env.HS_OUT || (PROD ? path.join(ROOT, 'dist-happysmiles') : path.join(ROOT, 'sitio', 'demos', 'happysmiles'));
const CLIPS = process.env.HS_VIDEOS ? JSON.parse(process.env.HS_VIDEOS) : VIDEOS; // HS_VIDEOS solo para pruebas
const LANGS = ['en', 'es'];
const MAIN = OFFICES[0];

let L = 0; // 0 = inglés, 1 = español
const t = (pair) => pair[L];
const tx = (en, es) => (L ? es : en);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (page, lang = LANGS[L]) => BASE + (lang === 'es' ? 'es/' : '') + page;
const versions = new Map();
const asset = (file) => {
  if (file.endsWith('.woff2')) return BASE + 'assets/' + file; // la hoja de estilos las pide con esta misma dirección
  if (!versions.has(file)) versions.set(file, createHash('sha1').update(fs.readFileSync(path.join(HERE, file.startsWith('site.') ? '' : 'assets', file))).digest('hex').slice(0, 8));
  return `${BASE}assets/${file}?v=${versions.get(file)}`;
};

const ICONS = {
  tooth: 'M7.2 3C4.7 3 3 5 3 7.6c0 2 .9 3.2 1.5 4.8.6 1.700.6 3.600 1.200 5.500.4 1.400 1 3.100 2 3.100 1.400 0 1.100-2.600 2.100-4.600.5-1 1.300-1.500 2.200-1.500s1.700.5 2.200 1.500c1 2 .7 4.600 2.100 4.600 1 0 1.600-1.700 2-3.100.6-1.900.6-3.800 1.200-5.500.6-1.600 1.500-2.800 1.500-4.800C21 5 19.300 3 16.800 3c-2 0-2.900 1.100-4.800 1.100S9.200 3 7.200 3Z',
  braces: 'M3 6.500h18v11H3zM9 6.500v11M15 6.500v11M3 12h18M6 10.500v3M12 10.500v3M18 10.500v3',
  implant: 'M7 3h10l-1.200 6H8.200zM12 9v12M8.800 12h6.400M9.200 15h5.600M10 18h4',
  sparkle: 'M12 3c.8 4.600 4.400 8.200 9 9-4.600.8-8.200 4.400-9 9-.8-4.600-4.400-8.200-9-9 4.600-.8 8.200-4.400 9-9Z',
  denture: 'M3 9c0-2.500 4-4.500 9-4.500s9 2 9 4.500c0 1.700-1.300 2.500-3 2.500H6c-1.700 0-3-.8-3-2.500ZM3.500 15c.6 2.600 4.100 4.500 8.500 4.500s7.900-1.900 8.500-4.500M8 8.500v3M12 8v3.500M16 8.500v3',
  crown: 'M4.500 19h15M4.500 16 3 7l5.200 3.800L12 4.500l3.800 6.300L21 7l-1.500 9z',
  child: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8.500 10h.01M15.500 10h.01M8 14c1 1.700 2.400 2.600 4 2.600s3-.9 4-2.600',
  face: 'M12 3c-4.400 0-7.500 3.300-7.500 7.800C4.500 16.400 8.300 21 12 21s7.500-4.600 7.500-10.200C19.500 6.300 16.400 3 12 3ZM9 15.500c1.800 1.200 4.200 1.200 6 0M8.500 10h1.500M14 10h1.500',
  root: 'M7.2 3C4.7 3 3 5 3 7.6c0 2 .9 3.2 1.5 4.8.6 1.700.6 3.600 1.200 5.500.4 1.400 1 3.100 2 3.100 1.400 0 1.100-2.600 2.100-4.600.5-1 1.300-1.500 2.200-1.500s1.700.5 2.200 1.500c1 2 .7 4.600 2.100 4.600 1 0 1.600-1.700 2-3.100.6-1.900.6-3.800 1.200-5.500.6-1.600 1.500-2.800 1.500-4.800C21 5 19.300 3 16.800 3c-2 0-2.900 1.100-4.800 1.100S9.200 3 7.200 3ZM12 8v7',
  phone: 'M5 4h4l2 5-2.500 1.500a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  star: 'm12 3 2.700 5.600 6.100.9-4.400 4.300 1 6.100L12 17l-5.400 2.900 1-6.100-4.400-4.300 6.100-.9z',
};
const icon = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS[name]}"/></svg>`;

// Las fotos de la clínica se guardan ya reducidas en assets/fotos/ (nombre-ancho.webp): pesan menos
// y la página no depende del servidor anterior. data.mjs conserva la dirección original de cada una.
const FOTOS = fs.readdirSync(path.join(HERE, 'assets', 'fotos'));
function sizesOf(src) {
  const name = path.basename(src).replace(/\.\w+$/, '').toLowerCase();
  const list = FOTOS.map((f) => [f, f.match(/^(.*)-(\d+)\.webp$/)]).filter(([, m]) => m && m[1] === name).map(([f, m]) => [Number(m[2]), `fotos/${f}`]).sort((a, b) => a[0] - b[0]);
  if (!list.length) throw new Error(`Falta la foto optimizada de ${src} en tools/happysmiles/assets/fotos/`);
  return list;
}
const fullPhoto = (src) => ORIGIN + asset(sizesOf(src).at(-1)[1]);

const used = { en: [], es: [] };
function pic(p, { cls = '', eager = false, alt, sizes } = {}) {
  used[LANGS[L]].push(p.src);
  const pos = p.pos ? ` style="object-position:${p.pos}"` : '';
  const list = sizesOf(p.src);
  // Las panorámicas se recortan a 16:10, así que necesitan más ancho del que ocupan.
  const show = sizes ?? (p.w / p.h > 2 ? '(min-width:900px) 910px, 167vw' : '(min-width:900px) 544px, calc(100vw - 50px)');
  const set = list.length > 1 ? ` srcset="${list.map(([w, f]) => `${asset(f)} ${w}w`).join(', ')}" sizes="${show}"` : '';
  return `<img${cls ? ` class="${cls}"` : ''} src="${asset(list[Math.min(1, list.length - 1)][1])}"${set} width="${p.w}" height="${p.h}" alt="${esc(alt ?? t(p.alt))}"${pos} ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}

// La hoja de estilos va dentro de cada página: así el navegador dibuja sin esperar otro archivo.
const CSS = fs.readFileSync(path.join(HERE, 'site.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, ' ').replace(/url\((manrope|inter)\.woff2\)/g, `url(${BASE}assets/$1.woff2)`).trim();

const tel = (o, src, cls = '', label) => `<a${cls ? ` class="${cls}"` : ''} href="tel:${o.tel}" data-src="${src}">${label ?? `${icon('phone')}<span>${o.phone}</span>`}</a>`;
const cityName = (o) => (L && o.id === 'los-angeles' ? 'Los Ángeles' : o.city);
const fullAddress = (o) => `${o.gname}, ${o.street}, ${o.locality}, CA ${o.zip}`;
const mapSearch = (o) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress(o))}`;
function mapEmbed(o) {
  const hl = LANGS[L];
  return `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3306!2d${o.lng}!3d${o.lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s${o.cid.replace(':', '%3A')}!2s${encodeURIComponent(o.gname)}!5e0!3m2!1s${hl}!2sus!4v1798364503080!5m2!1s${hl}!2sus`;
}

const hoursList = (o) => `<dl class="hours">${o.hoursText.map(([d, h]) => `<div><dt>${t(d)}</dt><dd>${t(h)}</dd></div>`).join('')}</dl>`;
const ratingLine = (o) => `<a class="rating" href="${mapSearch(o)}" rel="noopener" target="_blank">${icon('star', 'ic star')}<strong>${o.rating}</strong> <span>${tx(`${o.reviews} Google reviews`, `${o.reviews} reseñas en Google`)}</span></a>`;

function mapCard(o, { heading = 'h3', link = true } = {}) {
  return `<article class="place" data-office="${o.id}" data-mine="${tx('Your office', 'Tu oficina')}">
  <div class="frame"><iframe src="${esc(mapEmbed(o))}" title="${tx('Map of Happy Smiles in', 'Mapa de Happy Smiles en')} ${cityName(o)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>
  <div class="address">
    <${heading}>${t(o.name)}</${heading}>
    ${ratingLine(o)}
    <p>${o.street}<br>${o.locality}, CA ${o.zip}</p>
    <p class="muted">${t(o.place)}</p>
    ${hoursList(o)}
    <p class="actions">${tel(o, 'other', 'btn btn-royal')}
    <a class="btn btn-line" href="${mapSearch(o)}" target="_blank" rel="noopener">${tx('Open in Maps', 'Abrir en Maps')}</a></p>
    <p class="links"><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${encodeURIComponent(fullAddress(o))}" target="_blank" rel="noopener">${tx('Directions', 'Cómo llegar')}</a>
    <a href="https://maps.apple.com/?daddr=${encodeURIComponent(`${o.street}, ${o.locality}, CA ${o.zip}`)}" target="_blank" rel="noopener">${tx('Apple Maps', 'Mapas de Apple')}</a>
    ${link ? `<a href="${url(`locations/${o.id}/`)}">${tx('Office details', 'Ver oficina')}</a>` : ''}</p>
  </div>
</article>`;
}

// Título palabra por palabra, el gesto de VILLEDA: cada palabra sube desde una máscara.
const h1 = (text) => `<h1 aria-label="${esc(text)}">${text.split(' ').map((w, i) => `<span class="w" aria-hidden="true"><span style="--i:${i}">${w}</span></span>`).join(' ')}</h1>`;

// La curva amarilla va en su propia capa para poder dibujarse sola.
const curve = (cls, d) => `<svg${cls ? ` class="${cls}"` : ''} viewBox="0 0 1440 90" preserveAspectRatio="none" focusable="false"><path class="${d.endsWith('Z') ? 'fill' : 'line'}" d="${d}"/></svg>`;
const smile = () => `<div class="smile" aria-hidden="true">${curve('', 'M0 14C360 96 1080 96 1440 14V90H0Z')}${curve('draw', 'M0 14C360 96 1080 96 1440 14')}</div>`;

const serviceOptions = () => [['checkup', tx('Checkup or cleaning', 'Revisión o limpieza')], ...TREATMENTS.map((x) => [x.slug, t(x.name)]), ['not-sure', tx('Not sure yet', 'Todavía no sé')]];

function booking({ only, service = '' } = {}) {
  const list = only ? [only] : OFFICES;
  const title = `<h2 id="book-title">${only ? tx(`Request an appointment in ${only.city}`, `Solicita una cita en ${cityName(only)}`) : tx('Request an appointment', 'Solicita una cita')}</h2>`;
  // La versión final no muestra formulario hasta definir a dónde llegan las solicitudes: solo llamada.
  if (PROD) return `<section class="book" id="book" aria-labelledby="book-title">
<div class="wrap book-grid">
  <div class="book-intro">${title}<p>${tx('Call your office to agree on a day and time.', 'Llama a tu oficina para acordar día y hora.')}</p></div>
  <ul class="call-card">${list.map((o) => `<li><p><strong>${cityName(o)}</strong><br>${o.street}</p>${tel(o, 'form', 'btn btn-royal')}</li>`).join('')}</ul>
</div>
</section>`;
  const radio = (name, value, label, extra = '', checked = false) => `<label class="choice"><input type="radio" name="${name}" value="${value}" required${checked ? ' checked' : ''}><span><strong>${label}</strong>${extra ? `<small>${extra}</small>` : ''}</span></label>`;
  const total = only ? 3 : 4;
  return `<section class="book" id="book" aria-labelledby="book-title">
<div class="wrap book-grid">
  <div class="book-intro">
    ${title}
    <p>${only ? tx('Three short steps. The office calls or texts you to confirm the day and time.', 'Tres pasos cortos. La oficina te llama o te escribe para confirmar día y hora.') : tx('Four short steps. The office calls or texts you to confirm the day and time.', 'Cuatro pasos cortos. La oficina te llama o te escribe para confirmar día y hora.')}</p>
    <ul class="phones">${list.map((o) => `<li><span>${cityName(o)}</span>${tel(o, 'form')}</li>`).join('')}</ul>
  </div>
  <form class="booking" method="post" action="#book">
    <p class="demo-note">${tx('Demo form: your details are not sent or saved.', 'Formulario de muestra: tus datos no se envían ni se guardan.')}</p>
    <noscript><p class="demo-note">${tx('To request a visit, please call one of our offices.', 'Para pedir cita, llama a una de nuestras oficinas.')}</p></noscript>
    ${only ? `<p class="your-office">${tx('Your office', 'Tu oficina')}: <strong>${cityName(only)}</strong>, ${only.street}</p><input type="hidden" name="office" value="${only.id}" data-label="${cityName(only)}">` : ''}
    <p class="progress" aria-live="polite" data-label="${tx(`Step {n} of ${total}`, `Paso {n} de ${total}`)}"></p>
    ${only ? '' : `<fieldset data-step="1"><legend>${tx('Which office?', '¿Qué oficina?')}</legend>
      ${OFFICES.map((o) => radio('office', o.id, cityName(o), o.street)).join('')}
    </fieldset>`}
    <fieldset data-step="2"><legend>${tx('How should we reach you?', '¿Cómo te contactamos?')}</legend>
      <div class="pair">${radio('contact', 'call', tx('Phone call', 'Llamada'), '', true)}${radio('contact', 'text', tx('Text message', 'Mensaje de texto'))}</div>
      <label>${tx('Best time of day', 'Mejor horario')}<select name="time"><option value="any">${tx('Any time', 'Cualquiera')}</option><option value="am">${tx('Morning', 'Mañana')}</option><option value="pm">${tx('Afternoon', 'Tarde')}</option></select></label>
      <label>${tx('Preferred day (optional)', 'Día preferido (opcional)')}<input type="date" name="day"></label>
    </fieldset>
    <fieldset data-step="3"><legend>${tx('Your details', 'Tus datos')}</legend>
      <label>${tx('Name', 'Nombre')}<input name="name" autocomplete="name" required maxlength="60"></label>
      <label>${tx('Phone', 'Teléfono')}<input name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="20" pattern="[0-9\\s\\(\\)\\+\\.\\-]{7,}"></label>
      <label>${tx('What can we help with?', '¿En qué te ayudamos?')}<select name="service">${serviceOptions().map(([v, n]) => `<option value="${v}"${v === service ? ' selected' : ''}>${n}</option>`).join('')}</select></label>
      <p class="muted">${tx('Please leave medical details for your visit.', 'Los detalles médicos coméntalos en tu visita.')}</p>
    </fieldset>
    <fieldset data-step="4"><legend>${tx('Check and send', 'Revisa y envía')}</legend>
      <dl class="review" data-labels="${esc(JSON.stringify({ office: tx('Office', 'Oficina'), contact: tx('Contact by', 'Contacto'), time: tx('Time', 'Horario'), day: tx('Day', 'Día'), name: tx('Name', 'Nombre'), phone: tx('Phone', 'Teléfono'), service: tx('Help with', 'Motivo') }))}"></dl>
      ${BRAND.turnstile ? `<div class="check" data-sitekey="${BRAND.turnstile}" data-wait="${tx('Complete the security check first.', 'Primero completa la verificación de seguridad.')}" data-fail="${tx('We could not verify you. Try again or call us.', 'No pudimos verificarte. Intenta otra vez o llámanos.')}"></div><p class="check-msg" role="alert" hidden></p>` : ''}
      <p class="muted">${tx('By sending, you accept the', 'Al enviar, aceptas los')} <a href="${url('terms/')}">${tx('terms', 'términos')}</a> ${tx('and the', 'y la')} <a href="${url('privacy/')}">${tx('privacy policy', 'política de privacidad')}</a>.</p>
    </fieldset>
    <div class="nav-steps"><button type="button" class="btn btn-line" data-back>${tx('Back', 'Atrás')}</button><button type="button" class="btn btn-royal" data-next>${tx('Continue', 'Continuar')}</button><button type="submit" class="btn btn-sun" data-send>${tx('Send request', 'Enviar solicitud')}</button></div>
    <div class="done" role="status" tabindex="-1" hidden>
      <h3>${tx('That is the whole flow', 'Ese es todo el proceso')}</h3>
      <p>${only ? tx(`This is a demo, so your request for ${only.city} was not sent. On the live site the office would call you to confirm. To book today, call us.`, `Es una muestra, así que tu solicitud para ${cityName(only)} no se envió. En el sitio real la oficina te llama para confirmar. Para hacer tu cita hoy, llámanos.`) : tx('This is a demo, so your request was not sent. On the live site the office would call you to confirm. To book today, call us.', 'Es una muestra, así que tu solicitud no se envió. En el sitio real la oficina te llama para confirmar. Para hacer tu cita hoy, llámanos.')}</p>
      <p class="actions">${tel(only || MAIN, 'form', 'btn btn-royal')}<button type="button" class="btn btn-line" data-restart>${tx('Start over', 'Empezar de nuevo')}</button></p>
    </div>
  </form>
</div>
</section>`;
}

function header(page, noindex) {
  const cur = (p) => (p === page && !noindex ? ' aria-current="page"' : '');
  const here = (dir) => (page.startsWith(dir) ? ' here' : '');
  const home = url('');
  const other = url(page, L ? 'en' : 'es');
  const links = `<a href="${url('team/')}"${cur('team/')}>${tx('Our team', 'Equipo')}</a>
      <a href="${home}#visit">${tx('New patients', 'Pacientes nuevos')}</a>
      <a href="${home}#financing">${tx('Financing', 'Financiamiento')}</a>`;
  const branches = OFFICES.map((o) => `<a href="${url(`locations/${o.id}/`)}">${cityName(o)}</a>`).join('') + `<a href="${home}#locations">${tx('All locations', 'Todas las oficinas')}</a>`;
  const treatments = TREATMENTS.map((x) => `<a href="${url(`treatments/${x.slug}/`)}">${t(x.name)}</a>`).join('');
  return `<header class="top">
  <div class="wrap bar">
    <a class="logo" href="${home}"><img src="${asset('logo.webp')}" width="248" height="116" alt="Happy Smiles"></a>
    <nav class="desk" aria-label="${tx('Main', 'Principal')}">
      <a href="${home}"${cur('')}>${tx('Home', 'Inicio')}</a>
      <details class="drop${here('treatments/')}"><summary>${tx('Treatments', 'Tratamientos')}</summary><div>${treatments}</div></details>
      ${links}
      <details class="drop end${here('locations/')}"><summary>${tx('Locations', 'Oficinas')}</summary><div>${branches}</div></details>
    </nav>
    <a class="lang" href="${other}" hreflang="${L ? 'en' : 'es'}" lang="${L ? 'en' : 'es'}">${L ? 'English' : 'Español'}</a>
    <a class="btn btn-sun desk-book" href="#book">${tx('Book', 'Pedir cita')}</a>
    <details class="burger"><summary aria-label="${tx('Menu', 'Menú')}"><i></i></summary>
      <nav aria-label="${tx('Menu', 'Menú')}"><a href="${home}">${tx('Home', 'Inicio')}</a>${links}<p>${tx('Locations', 'Oficinas')}</p>${branches}<p>${tx('Treatments', 'Tratamientos')}</p>${treatments}</nav>
    </details>
  </div>
</header>`;
}

function footer(branch) {
  return `<footer class="foot">
  <div class="wrap foot-grid">
    <div><svg class="grin" viewBox="0 0 104 30" aria-hidden="true" focusable="false"><path d="M6 6c20 24 72 24 92 0"/></svg><p class="foot-brand">Happy Smiles Dental</p><p>${tx('Your smile is our goal.', 'Tu sonrisa es nuestra meta.')}</p>
      <p><a href="mailto:${BRAND.email}">${BRAND.email}</a></p>
      <p><a href="${BRAND.instagram}" target="_blank" rel="noopener">Instagram</a> <a href="${BRAND.facebook}" target="_blank" rel="noopener">Facebook</a></p></div>
    ${(branch ? [branch] : OFFICES).map((o) => `<div data-office="${o.id}" data-city="${cityName(o)}"><p><strong><a href="${url(`locations/${o.id}/`)}">${cityName(o)}</a></strong></p><p>${o.street}<br>${o.locality}, CA ${o.zip}</p><p>${tel(o, 'footer', '', o.phone)}</p></div>`).join('')}
    ${branch ? `<div><p><a href="${url('')}#locations">${tx('See other locations', 'Ver otras oficinas')}</a></p></div>` : ''}
  </div>
  <div class="wrap legal">
    <p>© 2026 Happy Smiles. ${t(BRAND.verse)}</p>
    ${PROD ? '' : `<p>${tx('Design proposal by VILLEDA. This is not the official website.', 'Propuesta de diseño de VILLEDA. No es el sitio oficial.')}</p>`}
    <p><a href="${url('privacy/')}">${tx('Privacy policy', 'Política de privacidad')}</a> <a href="${url('terms/')}">${tx('Terms and conditions', 'Términos y condiciones')}</a>${PROD ? '' : ` <a href="/aviso-demo">${tx('Demo notice', 'Aviso de demo')}</a>`}</p>
  </div>
</footer>`;
}

const officeLd = (o) => ({
  '@type': 'Dentist', '@id': `${ORIGIN}${url(`locations/${o.id}/`)}#office`, name: `Happy Smiles ${o.city}`,
  logo: ORIGIN + asset('logo.png'), ...(o.photos.length ? { image: o.photos.map((p) => fullPhoto(p.src)) } : {}), knowsLanguage: ['en', 'es'],
  url: ORIGIN + url(`locations/${o.id}/`), telephone: o.tel, email: BRAND.email,
  address: { '@type': 'PostalAddress', streetAddress: o.street, addressLocality: o.locality, addressRegion: 'CA', postalCode: o.zip, addressCountry: 'US' },
  geo: { '@type': 'GeoCoordinates', latitude: o.lat, longitude: o.lng },
  openingHoursSpecification: o.hours.map((h) => ({ '@type': 'OpeningHoursSpecification', dayOfWeek: h.d.map((d) => ({ Mo: 'Monday', Tu: 'Tuesday', We: 'Wednesday', Th: 'Thursday', Fr: 'Friday', Sa: 'Saturday', Su: 'Sunday' })[d]), opens: h.o, closes: h.c })),
  sameAs: [BRAND.instagram, BRAND.facebook],
});
const faqLd = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: t(q), acceptedAnswer: { '@type': 'Answer', text: t(a) } })) });
const crumbsLd = (crumbs) => ({ '@type': 'BreadcrumbList', itemListElement: crumbs.map(([name, page], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + url(page) })) });
const faqHtml = (items) => items.map(([q, a]) => `<details class="qa"><summary>${t(q)}</summary><p>${t(a)}</p></details>`).join('');
const crumbsHtml = (crumbs) => `<nav class="crumbs" aria-label="${tx('Breadcrumb', 'Ruta')}"><ol>${crumbs.map(([n, p], i) => `<li>${i < crumbs.length - 1 ? `<a href="${url(p)}">${n}</a>` : `<span aria-current="page">${n}</span>`}</li>`).join('')}</ol></nav>`;

const tagScript = () => BRAND.googleTag ? `<script>(function(){var ID=${JSON.stringify(BRAND.googleTag)};if(!/(^|\\.)happysmilesla\\.com$/.test(location.hostname))return;window.dataLayer=window.dataLayer||[];var s=document.createElement('script');s.async=true;if(ID.indexOf('GTM-')===0){dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});s.src='https://www.googletagmanager.com/gtm.js?id='+ID}else{window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ID);s.src='https://www.googletagmanager.com/gtag/js?id='+ID}document.head.appendChild(s)})();</script>` : '';

// La primera vez, un navegador en español ve la versión en español; el botón de idioma manda después.
const autoLang = (es) => `<script>(function(){var s;try{s=localStorage.getItem('hs-lang')}catch(e){}var n=(navigator.languages&&navigator.languages[0])||navigator.language||'';if(s==='es'||(!s&&/^es\\b/i.test(n)&&document.referrer.indexOf(location.origin+${JSON.stringify(BASE)})!==0))location.replace(${JSON.stringify(es)}+location.search+location.hash)})()</script>\n`;

function shell(page, { title, desc, body, ld = [], branch, ogImage = PHOTOS.hero.src, noindex = false }) {
  const lang = LANGS[L];
  // La demo se comparte con su propia tarjeta (dice que es propuesta); la versión final usa la foto de cada página.
  const share = PROD ? fullPhoto(ogImage) : ORIGIN + asset(`og-${lang}.jpg`);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
${PROD && !noindex ? '' : '<meta name="robots" content="noindex,nofollow">\n'}<meta name="theme-color" content="#0b2a8c">
${noindex ? '' : `<link rel="canonical" href="${ORIGIN + url(page)}">
<link rel="alternate" hreflang="en" href="${ORIGIN + url(page, 'en')}">
<link rel="alternate" hreflang="es" href="${ORIGIN + url(page, 'es')}">
<link rel="alternate" hreflang="x-default" href="${ORIGIN + url(page, 'en')}">
`}<meta property="og:type" content="website">
<meta property="og:site_name" content="Happy Smiles">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${ORIGIN + url(page)}">
<meta property="og:image" content="${share}">
${PROD ? '' : `<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${tx('Happy Smiles design proposal by VILLEDA', 'Propuesta de diseño de Happy Smiles por VILLEDA')}">
`}<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${share}">
<meta property="og:locale" content="${L ? 'es_US' : 'en_US'}">
<link rel="icon" href="${asset('favicon.svg')}" type="image/svg+xml">
<link rel="preload" href="${asset('manrope.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${asset('inter.woff2')}" as="font" type="font/woff2" crossorigin>
<style>${CSS}</style>
<script>document.documentElement.classList.add('js');try{if(performance.getEntriesByType('navigation')[0].type==='back_forward')document.documentElement.classList.add('still')}catch(e){}</script>
${lang === 'en' && !noindex && !branch ? autoLang(url(page, 'es')) : ''}
${tagScript()}<script src="${asset('site.js')}" defer></script>
${ld.length ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': ld }).replace(/</g, '\\u003c')}</script>\n` : ''}</head>
<body${branch ? ` data-office="${branch.id}"` : ''}>
<a class="skip" href="#main">${tx('Skip to content', 'Saltar al contenido')}</a>
${PROD ? '' : `<p class="banner">${tx('Redesign proposal by VILLEDA. This is not the official website.', 'Propuesta de rediseño de VILLEDA. No es el sitio oficial.')} <button type="button" class="replay">${tx('Replay animations', 'Repetir animaciones')}</button></p>`}
${header(page, noindex)}
<main id="main">
${body}
</main>
${footer(branch)}
<aside class="cookies" hidden aria-label="Cookies"><p>${tx('This website uses cookies in your browser, for example for the Google maps.', 'Este sitio usa cookies en tu navegador, por ejemplo para los mapas de Google.')} <a href="${url('privacy/')}">${tx('Privacy policy', 'Política de privacidad')}</a></p><button type="button" class="btn btn-royal">${tx('Got it', 'Entendido')}</button></aside>
<div class="mobile-bar" data-verb="${tx('Call', 'Llamar a')}">${tel(branch || MAIN, 'floating', 'btn btn-line', `${icon('phone')}<span>${branch ? `${tx('Call', 'Llamar a')} ${cityName(branch)}` : tx('Call', 'Llamar')}</span>`)}<a class="btn btn-royal" href="#book">${tx('Book a visit', 'Pedir cita')}</a></div>
</body>
</html>
`;
}

// ---------- Páginas ----------
function home() {
  const directory = [
    [tx('Founder and cosmetic dentistry', 'Fundadora y odontología cosmética'), ['rachel-dardon']],
    [tx('Orthodontics', 'Ortodoncia'), ['ellen-lee', 'methab-warya']],
    [tx('Children’s dentistry', 'Dentista para niños'), ['lilian-yousefian']],
    [tx('Implants and surgery', 'Implantes y cirugía'), ['alan-lavian']],
    [tx('Root canals', 'Tratamiento de canal'), ['craig-nakamatsu']],
    [tx('General and family dentistry', 'Odontología general y familiar'), ['zena-saklawi', 'alan-toscano', 'chris-cheong', 'keane-young', 'melika-haghighi', 'victoria-chiu']],
  ];
  const nameOf = (id) => DOCTORS.find((d) => d.id === id).name;
  const [feature1, feature2, ...rest] = TREATMENTS;
  const faqItems = FAQ.flatMap(([, items]) => items);
  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <p class="kicker">${tx('Family dentistry in Los Angeles, Lynwood and Whittier', 'Dentista familiar en Los Ángeles, Lynwood y Whittier')}</p>
      ${h1(tx('A healthier smile starts with feeling comfortable.', 'Una sonrisa saludable comienza con confianza.'))}
      <p class="lead">${tx('Personalized dental care for every member of your family, in English and Spanish.', 'Atención dental personalizada para toda tu familia, en inglés y español.')}</p>
      <p class="actions"><a class="btn btn-sun" href="#book">${tx('Request an appointment', 'Solicitar una cita')}</a>${tel(MAIN, 'hero', 'btn btn-ghost', `${icon('phone')}<span>${tx('Call', 'Llamar')} ${MAIN.phone}</span>`)}</p>
    </div>
    <div class="shot">${pic(PHOTOS.hero, { eager: true })}</div>
  </div>
  ${smile()}
</section>

<section class="ratings" aria-label="${tx('Google ratings', 'Calificaciones en Google')}">
  <div class="wrap ratings-grid">
    ${OFFICES.map((o) => `<a href="${url(`locations/${o.id}/`)}"><strong>${o.rating}</strong><span>${icon('star', 'ic star')}${cityName(o)}<small>${tx(`<b data-count>${o.reviews}</b> Google reviews`, `<b data-count>${o.reviews}</b> reseñas en Google`)}</small></span></a>`).join('')}
  </div>
  <p class="wrap fine">${tx('Ratings as shown on Google Maps in December 2026.', 'Calificaciones de Google Maps en diciembre de 2026.')}</p>
</section>

<section class="needs" aria-labelledby="needs-title">
  <div class="wrap">
    <h2 id="needs-title">${tx('How can we help you today?', '¿Cómo podemos ayudarte hoy?')}</h2>
    <div class="chips">${NEEDS.map((n, i) => `<a class="chip" href="${n.href ?? (TREATMENTS.some((x) => x.slug === n.service) ? url(`treatments/${n.service}/`) : '#book')}" data-need="${i}">${t(n.t)}</a>`).join('')}</div>
    ${NEEDS.map((n, i) => `<div class="need" id="need-${i}" hidden><p>${t(n.d)}</p><p class="actions">${n.service ? `<a class="btn btn-royal" href="#book" data-service="${n.service}">${tx('Request a visit', 'Pedir cita')}</a>` : `<a class="btn btn-royal" href="#financing">${tx('See payment options', 'Ver opciones de pago')}</a>`}${TREATMENTS.some((x) => x.slug === n.service) ? `<a class="btn btn-line" href="${url(`treatments/${n.service}/`)}">${t(TREATMENTS.find((x) => x.slug === n.service).name)}</a>` : ''}${n.also ? `<a class="btn btn-line" href="${url(`treatments/${n.also}/`)}">${t(TREATMENTS.find((x) => x.slug === n.also).name)}</a>` : ''}</p></div>`).join('')}
    <ul class="benefits">${BENEFITS.map(([h, s]) => `<li><strong>${t(h)}</strong><span>${t(s)}</span></li>`).join('')}</ul>
    <p class="fine">${tx('Offers as published by Happy Smiles. Terms are confirmed at the office.', 'Promociones publicadas por Happy Smiles. Las condiciones se confirman en la oficina.')}</p>
  </div>
</section>

<section class="treatments" id="treatments" aria-labelledby="tr-title">
  <div class="wrap">
    <h2 id="tr-title">${tx('Treatments', 'Tratamientos')}</h2>
    <div class="features">${[feature1, feature2].map((x, i) => `<a class="feature f${i}" href="${url(`treatments/${x.slug}/`)}">${icon(x.icon, 'ic big')}<h3>${t(x.name)}</h3><p>${t(x.line)}</p><span class="more">${tx('Learn more', 'Saber más')}</span></a>`).join('')}</div>
    <ul class="index">${rest.map((x) => `<li><a href="${url(`treatments/${x.slug}/`)}">${icon(x.icon)}<span><strong>${t(x.name)}</strong><small>${t(x.line)}</small></span></a></li>`).join('')}</ul>
  </div>
</section>

<section class="visit" id="visit" aria-labelledby="visit-title">
  <div class="wrap split">
    <div class="side">
      <h2 id="visit-title">${tx('Your first visit, made simple', 'Tu primera visita, sin complicaciones')}</h2>
      <div class="shot plain">${pic(PHOTOS.visit)}</div>
    </div>
    <ol class="steps">${VISIT.map(([h, p]) => `<li><h3>${t(h)}</h3><p>${t(p)}</p></li>`).join('')}</ol>
  </div>
</section>

<section class="about" aria-labelledby="about-title">
  <div class="wrap split">
    <figure class="founders"><div class="mask">${pic(PHOTOS.founders)}</div><figcaption>${tx('The founders of Happy Smiles Dental', 'Los fundadores de Happy Smiles Dental')}</figcaption></figure>
    <div>
      <h2 id="about-title">${tx('Twelve dentists, one front door', 'Doce dentistas en un mismo equipo')}</h2>
      <blockquote><p>${tx('“Every smile tells a story, and our mission is to make yours one you are proud to share.”', '“Cada sonrisa cuenta una historia, y nuestra misión es que la tuya sea una que compartas con orgullo.”')}</p><footer>Dr. Rachel Juarez Dardon</footer></blockquote>
      <dl class="directory">${directory.map(([k, ids]) => `<div><dt>${k}</dt><dd>${ids.map((id) => `<a href="${url('team/')}#${id}">${nameOf(id)}</a>`).join(', ')}</dd></div>`).join('')}</dl>
      <p class="actions"><a class="btn btn-royal" href="${url('team/')}">${tx('Meet the whole team', 'Conoce a todo el equipo')}</a></p>
    </div>
  </div>
</section>

<section class="financing" id="financing" aria-labelledby="fin-title">
  <div class="wrap split">
    <p class="zero" aria-hidden="true">0%</p>
    <div>
      <h2 id="fin-title">${tx('Interest-free financing for up to 24 months', 'Financiamiento sin intereses hasta 24 meses')}</h2>
      <p>${tx('Spread the cost of your treatment. No insurance? You are welcome too: costs are explained before anything starts.', 'Reparte el costo de tu tratamiento. ¿Sin seguro dental? También te atendemos: antes de empezar te explican los costos.')}</p>
      <p class="actions"><a class="btn btn-sun" href="#book">${tx('Ask about your options', 'Pregunta por tus opciones')}</a></p>
      <p class="fine">${tx('Subject to approval. Terms are confirmed at the office.', 'Sujeto a aprobación. Las condiciones se confirman en la oficina.')}</p>
    </div>
  </div>
</section>

<section class="social" aria-labelledby="social-title">
  <div class="wrap">
    <h2 id="social-title">${tx('See the team at work', 'Mira al equipo en acción')}</h2>
    <p>${tx('Videos and news are on our social pages.', 'Los videos y novedades están en nuestras redes.')}</p>
    <p class="actions"><a class="btn btn-royal" href="${BRAND.instagram}" target="_blank" rel="noopener">${tx('Watch on Instagram', 'Ver en Instagram')}</a><a class="btn btn-line" href="${BRAND.facebook}" target="_blank" rel="noopener">${tx('Follow on Facebook', 'Seguir en Facebook')}</a></p>
    ${clips()}
  </div>
</section>

<section class="locations" id="locations" aria-labelledby="loc-title">
  <div class="wrap">
    <h2 id="loc-title">${tx('Three offices near you', 'Tres oficinas cerca de ti')}</h2>
    <div class="places">${OFFICES.map((o) => mapCard(o)).join('')}</div>
    <p class="fine">${tx('Hours as listed on Google. They may change on holidays, so call before you go.', 'Horarios según Google. Pueden cambiar en días festivos; llama antes de ir.')}</p>
  </div>
</section>

<section class="faq" id="faq" aria-labelledby="faq-title">
  <div class="wrap narrow">
    <h2 id="faq-title">${tx('Questions people ask', 'Preguntas frecuentes')}</h2>
    ${FAQ.map(([cat, items]) => `<h3>${t(cat)}</h3>${faqHtml(items)}`).join('')}
  </div>
</section>
${booking()}`;
  return shell('', {
    title: tx('Happy Smiles | Family dentist in LA, Lynwood & Whittier', 'Happy Smiles | Dentista en Los Ángeles, Lynwood y Whittier'),
    desc: tx('Family dental care in English and Spanish. Braces, implants, whitening and more. 0% financing up to 24 months. Three offices.', 'Atención dental familiar en inglés y español. Frenos, implantes, blanqueamiento y más. Financiamiento 0% hasta 24 meses. Tres oficinas.'),
    body, ld: [...OFFICES.map(officeLd), faqLd(faqItems)],
  });
}

function team() {
  const [founder, ...others] = DOCTORS;
  const person = (p, id) => `<li${id ? ` id="${id}"` : ''}>${pic({ src: p.photo, w: 349, h: 431 }, { alt: `${p.name}, ${t(p.role)}` })}<h3>${p.name}</h3><p>${t(p.role)}</p></li>`;
  const crumbs = [[tx('Home', 'Inicio'), ''], [tx('Our team', 'Equipo'), 'team/']];
  const body = `
<section class="page-head"><div class="wrap">${crumbsHtml(crumbs)}${h1(tx('The people who take care of you', 'Las personas que te atienden'))}<p class="lead">${tx('Twelve dentists and the team behind the front desk and the chair.', 'Doce dentistas y el equipo de la recepción y el consultorio.')}</p></div>${smile()}</section>
<section class="founder" id="${founder.id}"><div class="wrap split">
  <div class="portrait">${pic({ src: founder.photo, w: 349, h: 431 }, { alt: `${founder.name}, ${t(founder.role)}` })}</div>
  <div><h2>${founder.name}</h2><p class="role">${t(founder.role)}</p><p>${tx('Dedicated to personalized, compassionate care.', 'Dedicada a una atención personalizada y con compasión.')}</p><blockquote><p>${tx('“Every smile tells a story, and our mission is to make yours one you are proud to share.”', '“Cada sonrisa cuenta una historia, y nuestra misión es que la tuya sea una que compartas con orgullo.”')}</p></blockquote></div>
</div></section>
<section class="roster"><div class="wrap"><h2>${tx('Dentists', 'Dentistas')}</h2><ul class="people">${others.map((d) => person(d, d.id)).join('')}</ul></div></section>
<section class="roster staff"><div class="wrap"><h2>${tx('Support team', 'Equipo de apoyo')}</h2><ul class="people">${STAFF.map((s) => person(s)).join('')}</ul></div></section>
${booking()}`;
  return shell('team/', {
    title: tx('Our team | Happy Smiles dentists', 'Equipo | Dentistas de Happy Smiles'),
    desc: tx('Meet the orthodontists, implant dentist, endodontist, children’s dentist and general dentists of Happy Smiles.', 'Conoce a los ortodoncistas, implantólogo, endodoncista, dentista para niños y dentistas generales de Happy Smiles.'),
    body, ld: [crumbsLd(crumbs)], ogImage: founder.photo,
  });
}

function treatment(x) {
  const page = `treatments/${x.slug}/`;
  const crumbs = [[tx('Home', 'Inicio'), ''], [t(x.name), page]];
  const team_ = x.team.map((id) => DOCTORS.find((d) => d.id === id));
  const related = TREATMENTS.filter((y) => y !== x).sort((a, b) => (a.team.some((i) => x.team.includes(i)) ? -1 : 0) - (b.team.some((i) => x.team.includes(i)) ? -1 : 0)).slice(0, 3);
  const body = `
<section class="page-head t-head"><div class="wrap hero-grid">
  <div>${crumbsHtml(crumbs)}${h1(t(x.name))}<p class="lead">${t(x.line)}</p>
    <p class="actions"><a class="btn btn-sun" href="#book">${tx('Request an appointment', 'Solicitar una cita')}</a>${tel(MAIN, 'hero', 'btn btn-ghost', `${icon('phone')}<span>${tx('Call', 'Llamar')} ${MAIN.phone}</span>`)}</p></div>
  <div class="shot">${pic(x.image, { eager: true })}</div>
</div>${smile()}</section>
<section class="detail"><div class="wrap two">
  <div><h2>${tx('What it is', 'En qué consiste')}</h2><p>${t(x.what)}</p>
    <h2>${tx('What you get', 'Beneficios')}</h2><ul class="checks">${x.benefits.map((b) => `<li>${t(b)}</li>`).join('')}</ul></div>
  <div><h2>${tx('How it usually goes', 'Cómo suele ser')}</h2><ol class="steps">${x.steps.map((s) => `<li><h3>${t(s)}</h3></li>`).join('')}</ol></div>
</div></section>
<section class="detail alt"><div class="wrap two">
  <div><h2>${tx('What to expect', 'Qué esperar')}</h2><p>${t(x.expect)}</p>
    <h2>${tx('Who treats you', 'Quién te atiende')}</h2>
    ${team_.length ? `<ul class="who">${team_.map((d) => `<li><a href="${url('team/')}#${d.id}">${d.name}</a><span>${t(d.role)}</span></li>`).join('')}</ul>` : `<p>${tx('Your office assigns the dentist for this treatment.', 'Tu oficina asigna al dentista para este tratamiento.')} <a href="${url('team/')}">${tx('See the team', 'Ver el equipo')}</a></p>`}
    <h2>${tx('Paying for it', 'Cómo pagarlo')}</h2><p>${tx('Free first consultation, 0% interest for up to 24 months, and patients without insurance are welcome. Terms are confirmed at the office.', 'Primera consulta gratis, 0% de interés hasta 24 meses y atención sin seguro dental. Las condiciones se confirman en la oficina.')}</p></div>
  <div><h2>${tx('Questions', 'Preguntas')}</h2>${faqHtml(x.faq)}
    <p class="fine">${tx('General information. Your dentist confirms what applies to you.', 'Información general. Tu dentista confirma lo que aplica en tu caso.')}</p>
    <h2>${tx('Related treatments', 'Otros tratamientos')}</h2><ul class="related">${related.map((y) => `<li><a href="${url(`treatments/${y.slug}/`)}">${t(y.name)}</a></li>`).join('')}</ul></div>
</div></section>
${booking({ service: x.slug })}`;
  return shell(page, {
    title: `${t(x.name)} | Happy Smiles`,
    desc: `${t(x.line)} ${tx('Happy Smiles in Los Angeles, Lynwood and Whittier.', 'Happy Smiles en Los Ángeles, Lynwood y Whittier.')}`,
    body, ld: [{ '@type': 'MedicalProcedure', name: t(x.name), description: t(x.what) }, faqLd(x.faq), crumbsLd(crumbs)], ogImage: x.image.src,
  });
}

function location(o) {
  const page = `locations/${o.id}/`;
  const crumbs = [[tx('Home', 'Inicio'), ''], [t(o.name), page]];
  const body = `
<section class="page-head"><div class="wrap">${crumbsHtml(crumbs)}${h1(tx(`Dentist in ${o.city}`, `Dentista en ${cityName(o)}`))}<p class="lead">${o.street}. ${t(o.place)}.</p>
<p class="actions"><a class="btn btn-sun" href="#book">${tx('Request an appointment', 'Solicitar una cita')}</a>${tel(o, 'hero', 'btn btn-ghost', `${icon('phone')}<span>${tx('Call', 'Llamar')} ${o.phone}</span>`)}</p></div>${smile()}</section>
<section class="office"><div class="wrap office-grid">
  ${mapCard(o, { heading: 'h2', link: false })}
  <div>
    ${o.photos.length ? `<h2>${tx('Inside the office', 'Por dentro')}</h2><div class="gallery">${o.photos.map((p) => pic(p, { sizes: '(min-width:900px) 340px, 45vw' })).join('')}</div>` : ''}
    <h2>${tx('Treatments', 'Tratamientos')}</h2>
    <ul class="index">${TREATMENTS.map((x) => `<li><a href="${url(`treatments/${x.slug}/`)}">${icon(x.icon)}<span><strong>${t(x.name)}</strong></span></a></li>`).join('')}</ul>
    <p class="fine">${tx('Ask this office which treatments and dentists are available on your day.', 'Pregunta en esta oficina qué tratamientos y dentistas hay el día que vayas.')}</p>
    <h2>${tx('Good to know', 'Antes de ir')}</h2>
    <ul class="checks"><li>${tx('Wheelchair-accessible entrance, as listed on Google', 'Entrada accesible para silla de ruedas, según Google')}</li><li>${tx('English and Spanish', 'Inglés y español')}</li><li>${tx('Holiday hours can differ, so call first', 'En festivos el horario puede cambiar; llama antes')}</li></ul>
  </div>
</div></section>
${booking({ only: o })}`;
  return shell(page, {
    title: tx(`Dentist in ${o.city} | Happy Smiles`, `Dentista en ${cityName(o)} | Happy Smiles`),
    desc: tx(`Happy Smiles at ${o.street}, ${o.locality}. Rated ${o.rating} on Google. Call ${o.phone}.`, `Happy Smiles en ${o.street}, ${o.locality}. Calificación ${o.rating} en Google. Llama al ${o.phone}.`),
    body, branch: o, ld: [officeLd(o), crumbsLd(crumbs)],
  });
}

const clips = () => (CLIPS.length ? `<ul class="clips">${CLIPS.map((v) => `<li><figure><video controls preload="none" playsinline width="1280" height="720" data-poster="${v.poster}" src="${v.src}"></video><figcaption>${t(v.title)}</figcaption></figure></li>`).join('')}</ul>` : '');

function legal(page, title, lead, desc, sections) {
  const crumbs = [[tx('Home', 'Inicio'), ''], [title, page]];
  const body = `
<section class="page-head"><div class="wrap">${crumbsHtml(crumbs)}${h1(title)}<p class="lead">${lead}</p></div>${smile()}</section>
<section><div class="wrap narrow policy">
<p class="fine">${tx('Last updated December 27, 2026.', 'Última actualización: 27 de diciembre de 2026.')}${PROD ? '' : ` ${tx('Draft for Happy Smiles to review with its lawyer before it goes on the official website.', 'Borrador para que Happy Smiles lo revise con su abogado antes de publicarlo en su sitio oficial.')}`}</p>
${sections.map(([h, ps]) => `<h2>${t(h)}</h2>${ps.map((p) => `<p>${t(p)}</p>`).join('')}`).join('\n')}
</div></section>
${booking()}`;
  return shell(page, { title: `${title} | Happy Smiles`, desc, body, ld: [crumbsLd(crumbs)] });
}
const privacy = () => legal('privacy/', tx('Privacy policy', 'Política de privacidad'),
  tx('What this website collects, why, and your choices.', 'Qué datos usa este sitio, para qué y qué puedes decidir.'),
  tx('How the Happy Smiles website handles your information and cookies.', 'Cómo trata el sitio de Happy Smiles tus datos y las cookies.'),
  PRIVACY({ demo: !PROD, form: !PROD, check: !PROD && Boolean(BRAND.turnstile), analytics: Boolean(BRAND.googleTag), office: MAIN, email: BRAND.email }));
const terms = () => legal('terms/', tx('Terms and conditions', 'Términos y condiciones'),
  tx('The rules for using this website.', 'Las reglas para usar este sitio.'),
  tx('Terms and conditions for using the Happy Smiles dental website.', 'Términos y condiciones para usar el sitio dental de Happy Smiles.'),
  TERMS({ demo: !PROD, office: MAIN, email: BRAND.email }));

function notFound() {
  const body = `
<section class="page-head"><div class="wrap">${h1(tx('We could not find that page', 'No encontramos esa página'))}<p class="lead">${tx('It may have moved. Start from the home page or call us.', 'Puede que haya cambiado de lugar. Entra al inicio o llámanos.')}</p><p class="actions"><a class="btn btn-sun" href="${url('')}">${tx('Go to the home page', 'Ir al inicio')}</a></p></div>${smile()}</section>
${booking()}`;
  return shell('', { title: tx('Page not found | Happy Smiles', 'Página no encontrada | Happy Smiles'), desc: tx('This page does not exist.', 'Esta página no existe.'), body, noindex: true });
}

// ---------- Escritura ----------
// Cada sucursal tiene sus propios datos: si falta uno, se detiene en vez de tomar el de otra oficina.
for (const o of OFFICES) {
  for (const k of ['id', 'city', 'name', 'gname', 'street', 'locality', 'zip', 'place', 'phone', 'tel', 'rating', 'reviews', 'hours', 'hoursText', 'lat', 'lng', 'cid', 'photos']) {
    if (o[k] === undefined || o[k] === '') throw new Error(`FALTA ${k} en la sucursal ${o.id}`);
  }
}
// Direcciones del sitio actual (WordPress) hacia las nuevas, para no perder visitas de Google.
const REDIRECTS = [['/en', '/'], ['/en/*', '/']];
const PAGES = [['', home], ['team/', team],
  ...TREATMENTS.map((x) => [`treatments/${x.slug}/`, () => treatment(x)]),
  ...OFFICES.map((o) => [`locations/${o.id}/`, () => location(o)]),
  ['privacy/', privacy], ['terms/', terms]];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
fs.cpSync(path.join(HERE, 'assets'), path.join(OUT, 'assets'), { recursive: true });
fs.copyFileSync(path.join(HERE, 'site.js'), path.join(OUT, 'assets', 'site.js'));
for (L = 0; L < 2; L++) {
  for (const [page, render] of PAGES) {
    const dir = path.join(OUT, L ? 'es' : '', page);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), render());
  }
  if (PROD) fs.writeFileSync(path.join(OUT, L ? 'es' : '', '404.html'), notFound());
}

// Cada foto debe salir una sola vez en todo el sitio (por idioma).
for (const lang of LANGS) {
  const dup = used[lang].filter((src, i) => used[lang].indexOf(src) !== i);
  if (dup.length) throw new Error(`Fotos repetidas (${lang}): ${[...new Set(dup)].join(', ')}`);
}

if (PROD) {
  const locs = PAGES.flatMap(([p]) => LANGS.map((l) => `<url><loc>${ORIGIN + url(p, l)}</loc></url>`)).join('\n');
  fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${locs}\n</urlset>\n`);
  fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${ORIGIN}/sitemap.xml\n`);
  // Cloudflare Pages: seguridad y caché. Los archivos de assets/ llevan versión en su dirección, por eso se guardan un año.
  fs.writeFileSync(path.join(OUT, '_headers'), `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
  Strict-Transport-Security: max-age=31536000
  Content-Security-Policy: frame-ancestors 'none'; base-uri 'self'; object-src 'none'; upgrade-insecure-requests

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`);
  fs.writeFileSync(path.join(OUT, '_redirects'), REDIRECTS.map(([from, to]) => `${from} ${to} 301`).join('\n') + '\n');
}
console.log(`${PAGES.length * 2} páginas, ${used.en.length} fotos sin repetir -> ${path.relative(ROOT, OUT)}`);
