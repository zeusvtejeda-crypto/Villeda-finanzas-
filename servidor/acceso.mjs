/**
 * Doble puerta de VILLEDA para /app y /admin (Cloudflare Pages Functions; WebCrypto estándar).
 *
 * Puerta 1 (identidad + MFA): Cloudflare Access delante de villeda.com.mx/app* y /admin*. Access autentica
 *   (proveedor con segundo factor obligatorio) y entrega un JWT firmado (cabecera Cf-Access-Jwt-Assertion).
 * Puerta 2 (autorización en servidor): este módulo VERIFICA la firma RS256 del JWT con las llaves públicas
 *   del equipo, su audiencia, emisor y vigencia, y exige que el correo tenga un ROL permitido para la zona.
 *   Si falta configuración, NIEGA (falla cerrado). La base de datos con RLS llega con el CRM (docs/PLATAFORMA.md).
 *
 * Variables de entorno (Cloudflare Pages → Settings → Variables; nunca en el repositorio):
 *   ACCESS_EQUIPO      nombre del equipo Zero Trust (xxx en xxx.cloudflareaccess.com)
 *   ACCESS_AUD         "Application Audience (AUD) tag" de la aplicación de Access (varios separados por coma)
 *   VILLEDA_USUARIOS   JSON {"correo@dominio.com":"dueno"|"admin"|"editor"}
 */

export const ROLES_ZONA = {
  app: ['dueno', 'admin'],
  admin: ['dueno', 'admin', 'editor'],
};

/** Rutas cortas del anexo de seguridad que apuntan a módulos existentes. */
export const ALIAS_APP = {
  '/app/ingresos': '/app/finanzas/',
  '/app/egresos': '/app/finanzas/',
  '/app/clientes': '/app/crm/',
};

const CSP = {
  app: "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https:; worker-src 'self'; manifest-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
  admin: "default-src 'self'; script-src 'self' 'unsafe-eval' https://unpkg.com; style-src 'self' 'unsafe-inline' https://unpkg.com; img-src 'self' data: blob: https:; connect-src 'self' https://api.github.com https://raw.githubusercontent.com https://unpkg.com; frame-src 'self' blob:; form-action 'self' https://github.com; frame-ancestors 'none'; base-uri 'self'; object-src 'none'",
};

export function cabecerasZona(zona) {
  return {
    'Content-Security-Policy': CSP[zona],
    'X-Robots-Tag': 'noindex, nofollow',
    'Cache-Control': 'private, no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
  };
}

export function aplicarCabeceras(respuesta, zona) {
  const r = new Response(respuesta.body, respuesta);
  for (const [k, v] of Object.entries(cabecerasZona(zona))) {
    // Una respuesta que ya trae su propia CSP (p. ej. el callback OAuth) la conserva.
    if (k === 'Content-Security-Policy' && r.headers.has(k)) continue;
    r.headers.set(k, v);
  }
  return r;
}

// ---------------------------------------------------------------- JWT RS256
const b64url = (s) => {
  const b = s.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (s.length % 4)) % 4);
  return Uint8Array.from(atob(b), (c) => c.charCodeAt(0));
};
const jsonB64 = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));

const cacheLlaves = new Map(); // equipo → { llaves, vence }
async function llavesEquipo(equipo, fetchFn) {
  const c = cacheLlaves.get(equipo);
  if (c && c.vence > Date.now()) return c.llaves;
  const r = await fetchFn(`https://${equipo}.cloudflareaccess.com/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('No se pudieron obtener las llaves de Access');
  const { keys = [] } = await r.json();
  cacheLlaves.set(equipo, { llaves: keys, vence: Date.now() + 60 * 60 * 1000 });
  return keys;
}
export const _limpiarCacheLlaves = () => cacheLlaves.clear();

/** Verifica un JWT de Cloudflare Access. Lanza Error si no es válido; devuelve el payload si lo es. */
export async function verificarJwt(token, { equipo, audiencias, fetchFn = fetch, ahora = Date.now() }) {
  const partes = String(token || '').split('.');
  if (partes.length !== 3) throw new Error('JWT mal formado');
  const [h, p, firma] = partes;
  const cab = jsonB64(h);
  if (cab.alg !== 'RS256') throw new Error('Algoritmo no permitido');
  const jwk = (await llavesEquipo(equipo, fetchFn)).find((k) => k.kid === cab.kid);
  if (!jwk) throw new Error('Llave desconocida');
  const llave = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e, alg: 'RS256', ext: true }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', llave, b64url(firma), new TextEncoder().encode(`${h}.${p}`));
  if (!ok) throw new Error('Firma inválida');
  const d = jsonB64(p);
  const seg = Math.floor(ahora / 1000);
  if (d.iss !== `https://${equipo}.cloudflareaccess.com`) throw new Error('Emisor inválido');
  const aud = Array.isArray(d.aud) ? d.aud : [d.aud];
  if (!aud.some((a) => audiencias.includes(a))) throw new Error('Audiencia inválida');
  if (typeof d.exp !== 'number' || d.exp < seg - 30) throw new Error('Sesión vencida');
  if (typeof d.nbf === 'number' && d.nbf > seg + 30) throw new Error('Sesión aún no válida');
  return d;
}

const leerCookie = (req, nombre) => {
  const m = (req.headers.get('Cookie') || '').match(new RegExp('(?:^|;\\s*)' + nombre + '=([^;]+)'));
  return m ? m[1] : '';
};

/**
 * ¿Puede esta solicitud entrar a la zona? → { ok, status, motivo, usuario? }
 * opciones.fetchFn y opciones.ahora existen para pruebas.
 */
export async function autorizar(request, env, zona, opciones = {}) {
  const roles = ROLES_ZONA[zona];
  if (!roles) return { ok: false, status: 500, motivo: 'Zona desconocida' };
  const url = new URL(request.url);
  if (env.VILLEDA_MODO === 'desarrollo' && ['localhost', '127.0.0.1'].includes(url.hostname)) {
    return { ok: true, status: 200, usuario: { email: 'dev@localhost', rol: 'dueno' } };
  }
  let usuarios;
  try { usuarios = JSON.parse(env.VILLEDA_USUARIOS || 'null'); } catch { usuarios = null; }
  const audiencias = String(env.ACCESS_AUD || '').split(',').map((s) => s.trim()).filter(Boolean);
  if (!env.ACCESS_EQUIPO || !audiencias.length || !usuarios || typeof usuarios !== 'object') {
    return { ok: false, status: 503, motivo: 'Acceso no configurado (ACCESS_EQUIPO, ACCESS_AUD, VILLEDA_USUARIOS)' };
  }
  const token = request.headers.get('Cf-Access-Jwt-Assertion') || leerCookie(request, 'CF_Authorization');
  if (!token) return { ok: false, status: 401, motivo: 'Inicia sesión' };
  let datos;
  try {
    datos = await verificarJwt(token, { equipo: env.ACCESS_EQUIPO, audiencias, fetchFn: opciones.fetchFn, ahora: opciones.ahora });
  } catch (e) {
    return { ok: false, status: 401, motivo: e.message };
  }
  const email = String(datos.email || '').toLowerCase();
  const tabla = Object.fromEntries(Object.entries(usuarios).map(([k, v]) => [k.toLowerCase(), v]));
  const rol = tabla[email];
  if (!rol || !roles.includes(rol)) return { ok: false, status: 403, motivo: 'Sin permiso para esta sección' };
  return { ok: true, status: 200, usuario: { email, rol } };
}

export function respuestaDenegada(r) {
  const titulo = { 401: 'Inicia sesión', 403: 'Acceso denegado', 503: 'Acceso no disponible' }[r.status] || 'Acceso denegado';
  const html = `<!DOCTYPE html><html lang="es-MX"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${titulo} — VILLEDA</title></head><body style="font-family:system-ui;background:#FFFFFF;color:#111111;display:grid;place-items:center;min-height:100vh;margin:0"><main style="text-align:center;padding:24px"><h1>${titulo}</h1><p>Esta sección es privada.</p><p><a style="color:#7A5A1E" href="/">Volver a villeda.com.mx</a></p></main></body></html>`;
  return new Response(html, { status: r.status, headers: { 'Content-Type': 'text/html; charset=utf-8', ...cabecerasZona('app') } });
}

/** Middleware común para Pages Functions. */
export function middlewareZona(zona) {
  return async (ctx) => {
    const r = await autorizar(ctx.request, ctx.env, zona);
    if (!r.ok) return respuestaDenegada(r);
    const url = new URL(ctx.request.url);
    const destino = ALIAS_APP[url.pathname.replace(/\/$/, '')];
    if (zona === 'app' && destino) return Response.redirect(new URL(destino, url).toString(), 302);
    ctx.data.usuario = r.usuario;
    return aplicarCabeceras(await ctx.next(), zona);
  };
}
