/**
 * Pruebas de la doble puerta (JWT de Cloudflare Access + roles), formulario de contacto y OAuth del admin.
 * node tests/servidor.test.mjs   (Node ≥ 20; usa WebCrypto, sin red)
 */
import { autorizar, middlewareZona, verificarJwt, _limpiarCacheLlaves } from '../servidor/acceso.mjs';
import { recibirContacto, listarContactos } from '../servidor/contactos.mjs';
import { verificar } from '../servidor/verificar.mjs';
import { completarOAuth, iniciarOAuth, paginaResultado } from '../servidor/decap-oauth.mjs';

let n = 0, fallas = 0;
const ok = (c, m) => { n++; if (!c) { fallas++; console.error('✗ ' + m); } };
const EQUIPO = 'villeda', AUD = 'aud-123';
const ENV = { ACCESS_EQUIPO: EQUIPO, ACCESS_AUD: AUD, VILLEDA_USUARIOS: JSON.stringify({ 'Dueno@Villeda.com': 'dueno', 'editor@villeda.com': 'editor' }) };

// ---------------------------------------------------------------- llaves y JWT de prueba
const b64u = (buf) => Buffer.from(buf).toString('base64url');
async function par() {
  const k = await crypto.subtle.generateKey({ name: 'RSASSA-PKCS1-v1_5', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['sign', 'verify']);
  return { privada: k.privateKey, jwk: await crypto.subtle.exportKey('jwk', k.publicKey) };
}
const buena = await par(), ajena = await par();
const AHORA = Date.UTC(2026, 11, 4, 12) / 1000;
async function jwt(payload, { llave = buena.privada, kid = 'k1', alg = 'RS256' } = {}) {
  const h = b64u(JSON.stringify({ alg, kid, typ: 'JWT' }));
  const p = b64u(JSON.stringify({ iss: `https://${EQUIPO}.cloudflareaccess.com`, aud: [AUD], email: 'dueno@villeda.com', iat: AHORA, exp: AHORA + 3600, ...payload }));
  const s = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', llave, new TextEncoder().encode(`${h}.${p}`));
  return `${h}.${p}.${b64u(s)}`;
}
let llamadasCerts = 0;
const fetchFn = async (url) => { llamadasCerts++; ok(url === `https://${EQUIPO}.cloudflareaccess.com/cdn-cgi/access/certs`, 'URL de llaves correcta'); return new Response(JSON.stringify({ keys: [{ ...buena.jwk, kid: 'k1' }] })); };
const op = { fetchFn, ahora: AHORA * 1000 };
const req = (ruta, token, extra = {}) => new Request('https://villeda.com' + ruta, { headers: { ...(token ? { 'Cf-Access-Jwt-Assertion': token } : {}), ...extra } });

// ---------------------------------------------------------------- autorización
_limpiarCacheLlaves();
let r = await autorizar(req('/app/', await jwt({})), ENV, 'app', op);
ok(r.ok && r.usuario.rol === 'dueno' && r.usuario.email === 'dueno@villeda.com', 'dueño válido entra a /app (correo sin distinguir mayúsculas)');
await autorizar(req('/app/', await jwt({})), ENV, 'app', op);
ok(llamadasCerts === 1, 'llaves de Access en caché');
ok((await autorizar(req('/admin/', await jwt({ email: 'editor@villeda.com' })), ENV, 'admin', op)).ok, 'editor entra a /admin');
ok((await autorizar(req('/app/', await jwt({ email: 'editor@villeda.com' })), ENV, 'app', op)).status === 403, 'editor NO entra a /app (403)');
ok((await autorizar(req('/app/', await jwt({ email: 'intruso@gmail.com' })), ENV, 'app', op)).status === 403, 'correo sin rol: 403');
ok((await autorizar(req('/app/'), ENV, 'app', op)).status === 401, 'sin token: 401');
ok((await autorizar(req('/app/', await jwt({ aud: ['otra'] })), ENV, 'app', op)).status === 401, 'audiencia ajena: 401');
ok((await autorizar(req('/app/', await jwt({ iss: 'https://otro.cloudflareaccess.com' })), ENV, 'app', op)).status === 401, 'emisor ajeno: 401');
ok((await autorizar(req('/app/', await jwt({ exp: AHORA - 120 })), ENV, 'app', op)).status === 401, 'sesión vencida: 401');
ok((await autorizar(req('/app/', await jwt({ nbf: AHORA + 600 })), ENV, 'app', op)).status === 401, 'token aún no válido: 401');
ok((await autorizar(req('/app/', await jwt({}, { llave: ajena.privada })), ENV, 'app', op)).status === 401, 'firma con otra llave: 401');
ok((await autorizar(req('/app/', await jwt({}, { kid: 'desconocida' })), ENV, 'app', op)).status === 401, 'kid desconocido: 401');
ok((await autorizar(req('/app/', await jwt({}, { alg: 'none' })), ENV, 'app', op)).status === 401, 'alg none: 401');
const t = await jwt({}); const [h, , s] = t.split('.');
const alterado = `${h}.${b64u(JSON.stringify({ iss: `https://${EQUIPO}.cloudflareaccess.com`, aud: [AUD], email: 'dueno@villeda.com', exp: AHORA + 99999 }))}.${s}`;
ok((await autorizar(req('/app/', alterado), ENV, 'app', op)).status === 401, 'payload alterado: 401');
ok((await autorizar(req('/app/', 'basura'), ENV, 'app', op)).status === 401, 'token mal formado: 401');
ok((await autorizar(req('/app/', await jwt({}), { Cookie: '' }), { ...ENV, ACCESS_AUD: '' }, 'app', op)).status === 503, 'sin configuración: falla cerrado (503)');
ok((await autorizar(req('/app/', await jwt({})), { ...ENV, VILLEDA_USUARIOS: '{malo' }, 'app', op)).status === 503, 'usuarios JSON inválido: 503');
ok((await autorizar(new Request('https://villeda.com/app/', { headers: { Cookie: 'a=1; CF_Authorization=' + (await jwt({})) } }), ENV, 'app', op)).ok, 'acepta la cookie CF_Authorization');
ok((await autorizar(req('/app/'), { VILLEDA_MODO: 'desarrollo' }, 'app', op)).status === 503, 'modo desarrollo NO abre en dominio real');
ok((await autorizar(new Request('http://localhost:8788/app/'), { VILLEDA_MODO: 'desarrollo' }, 'app', op)).ok, 'modo desarrollo sólo en localhost');
ok(await verificarJwt(await jwt({ aud: AUD }), { equipo: EQUIPO, audiencias: [AUD], fetchFn, ahora: AHORA * 1000 }).then(() => true), 'aud como texto simple');

// ---------------------------------------------------------------- middleware (sin red: entorno inválido → no llama a next)
let siguiente = 0;
const mw = middlewareZona('app');
const ctxMw = (url, env) => ({ request: new Request(url), env, data: {}, next: async () => { siguiente++; return new Response('ok', { headers: { 'Content-Type': 'text/html' } }); } });
let res = await mw(ctxMw('https://villeda.com/app/finanzas/', {}));
ok(res.status === 503 && siguiente === 0, 'middleware: niega y nunca sirve la app sin configuración');
ok(res.headers.get('X-Robots-Tag') === 'noindex, nofollow' && res.headers.get('Cache-Control') === 'private, no-store', 'respuesta denegada: noindex y sin caché');
res = await mw(ctxMw('http://localhost/app/finanzas/', { VILLEDA_MODO: 'desarrollo' }));
ok(res.status === 200 && siguiente === 1 && /default-src 'self'/.test(res.headers.get('Content-Security-Policy')), 'middleware: con permiso sirve y añade CSP');
res = await mw(ctxMw('http://localhost/app/ingresos', { VILLEDA_MODO: 'desarrollo' }));
ok(res.status === 302 && res.headers.get('Location').endsWith('/app/finanzas/'), 'alias /app/ingresos → /app/finanzas/');

// ---------------------------------------------------------------- formulario de contacto
function kv() {
  const m = new Map();
  return { m, get: async (k) => m.get(k) ?? null, put: async (k, v) => { m.set(k, v); }, list: async ({ prefix }) => ({ keys: [...m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }) };
}
const form = (campos, headers = {}) => {
  const fd = new FormData(); Object.entries(campos).forEach(([k, v]) => fd.append(k, v));
  return new Request('https://villeda.com/api/contacto', { method: 'POST', body: fd, headers: { Accept: 'application/json', Origin: 'https://villeda.com', 'CF-Connecting-IP': '1.2.3.4', ...headers } });
};
const valido = { nombre: 'Ana López', email: 'ana@ejemplo.mx', telefono: '+52 33 1111 2222', servicio: 'sitios-web', mensaje: 'Quiero un sitio web', consentimiento: 'si' };
let K = kv(), E = { CONTACTOS: K };
res = await recibirContacto(form(valido), E, { ahora: AHORA * 1000, uuid: () => 'u1' });
const guardado = JSON.parse(K.m.get(`contacto:${new Date(AHORA * 1000).toISOString()}:u1`) || 'null');
ok(res.status === 200 && guardado?.email === 'ana@ejemplo.mx' && guardado.consentimiento.aviso_privacidad === true && guardado.comercial === false, 'contacto válido: se guarda con evidencia de consentimiento');
ok(!JSON.stringify(guardado).includes('1.2.3.4'), 'contacto: no guarda la IP en el registro');
res = await recibirContacto(form({ ...valido, consentimiento: '' }), E);
ok(res.status === 400 && (await res.json()).campos.includes('consentimiento'), 'sin consentimiento: 400');
res = await recibirContacto(form({ ...valido, email: 'no-es-correo' }), E);
ok(res.status === 400, 'correo inválido: 400');
K = kv(); E = { CONTACTOS: K };
res = await recibirContacto(form({ ...valido, sitio_web: 'http://spam' }), E);
ok(res.status === 200 && K.m.size === 0, 'bot (trampa llena): responde OK pero no guarda');
res = await recibirContacto(form(valido, { Origin: 'https://malicioso.com' }), E);
ok(res.status === 403, 'origen ajeno (CSRF): 403');
ok((await recibirContacto(form(valido), {})).status === 503, 'sin KV: 503');
K = kv(); E = { CONTACTOS: K };
const estados = []; for (let i = 0; i < 6; i++) estados.push((await recibirContacto(form(valido), E, { ahora: AHORA * 1000, uuid: () => 'x' + i })).status);
ok(estados.slice(0, 5).every((s) => s === 200) && estados[5] === 429, 'límite: 5 envíos por hora por IP');
res = await recibirContacto(form(valido, { Accept: 'text/html' }), { CONTACTOS: kv() });
ok(res.status === 303 && res.headers.get('Location') === '/contacto/gracias', 'sin JavaScript: redirige a /contacto/gracias');
const lista = await listarContactos(E);
ok(lista.status === 200 && lista.json.contactos.length === 5, 'CRM: lista los contactos guardados');
ok((await listarContactos({})).status === 503, 'CRM sin KV: 503');

// ---------------------------------------------------------------- OAuth del admin
ok(iniciarOAuth(new Request('https://villeda.com/admin/auth'), {}).status === 503, 'OAuth sin client id: 503');
res = iniciarOAuth(new Request('https://villeda.com/admin/auth'), { GITHUB_CLIENT_ID: 'cid' });
const loc = new URL(res.headers.get('Location')); const estado = loc.searchParams.get('state');
ok(loc.host === 'github.com' && loc.searchParams.get('redirect_uri') === 'https://villeda.com/admin/callback' && /HttpOnly; Secure; SameSite=Lax/.test(res.headers.get('Set-Cookie')), 'OAuth: redirige a GitHub con estado en cookie segura');
res = await completarOAuth(new Request('https://villeda.com/admin/callback?code=c&state=otro', { headers: { Cookie: 'decap_estado=' + estado } }), {}, async () => { throw new Error('no debe llamar'); });
ok(res.status === 400, 'OAuth: estado distinto → 400 sin pedir token');
res = await completarOAuth(new Request(`https://villeda.com/admin/callback?code=c&state=${estado}`, { headers: { Cookie: 'decap_estado=' + estado } }), { GITHUB_CLIENT_ID: 'cid', GITHUB_CLIENT_SECRET: 's' }, async () => new Response(JSON.stringify({ access_token: 'tok_123' })));
const cuerpo = await res.text();
ok(res.status === 200 && cuerpo.includes('tok_123') && res.headers.get('Cache-Control') === 'no-store', 'OAuth: entrega token sin caché');
ok(!/postMessage\([^)]*,\s*['"]\*['"]\)/.test(cuerpo) && cuerpo.includes('e.origin!==o'), 'OAuth: token sólo a la ventana del mismo origen');
ok(!paginaResultado('success', { token: '</script><script>alert(1)' }).includes('</script><script>alert'), 'OAuth: token escapado en el script');

// ---------------------------------------------------------------- Verificación Turnstile del formulario
const pide = (token, origen = 'https://villeda.com.mx') => new Request('https://villeda.com.mx/api/verificar', { method: 'POST', headers: { Origin: origen, 'Content-Type': 'application/json', 'CF-Connecting-IP': '1.2.3.4' }, body: JSON.stringify({ token }) });
const responde = (success) => async () => new Response(JSON.stringify({ success }));
let enviado;
res = await verificar(pide('XXXX.DUMMY.TOKEN.XXXX'), {}, { pedir: async (u, o) => { enviado = [u, o.body.get('secret'), o.body.get('remoteip')]; return responde(true)(); } });
ok(res.status === 200 && (await res.json()).ok === true && enviado[0].endsWith('/siteverify') && enviado[1].startsWith('1x000') && enviado[2] === '1.2.3.4', 'Turnstile demo: código de prueba aprobado con la llave de prueba');
ok((await verificar(pide('codigo-real'), {}, { pedir: responde(true) })).status === 503, 'Turnstile sin llave secreta: un código real se rechaza');
res = await verificar(pide('codigo-real'), { TURNSTILE_SECRET: 's3' }, { pedir: responde(false) });
ok(res.status === 200 && (await res.json()).ok === false, 'Turnstile: Cloudflare dice que no, ok false');
ok((await verificar(pide('t', 'https://otro.com'), {})).status === 403, 'Turnstile: origen ajeno 403');
ok((await verificar(pide(''), {})).status === 400, 'Turnstile: sin código 400');
ok((await verificar(pide('t'), { TURNSTILE_SECRET: 's3' }, { pedir: async () => { throw new Error('caído'); } })).status === 502, 'Turnstile: si Cloudflare no responde, no aprueba');

console.log(fallas ? `FALLAN ${fallas} de ${n} pruebas` : `OK ${n} pruebas`);
process.exit(fallas ? 1 : 0);
