/** Verificación de Cloudflare Turnstile del formulario de citas (POST /api/verificar). Solo recibe el código de la verificación; no guarda nada. */
const PRUEBA = { secreta: '1x0000000000000000000000000000000AA', token: 'XXXX.DUMMY.TOKEN.XXXX' };
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function verificar(request, env, { pedir = fetch } = {}) {
  const origen = request.headers.get('Origin');
  if (!origen || new URL(origen).host !== new URL(request.url).host) return json(403, { ok: false });
  let token;
  try { ({ token } = await request.json()); } catch { return json(400, { ok: false }); }
  if (typeof token !== 'string' || !token || token.length > 2048) return json(400, { ok: false });
  // Sin TURNSTILE_SECRET en Cloudflare solo vale el código de prueba (demo); uno real se rechaza.
  if (!env.TURNSTILE_SECRET && token !== PRUEBA.token) return json(503, { ok: false });
  const body = new FormData();
  body.set('secret', env.TURNSTILE_SECRET || PRUEBA.secreta);
  body.set('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.set('remoteip', ip);
  try {
    const r = await pedir('https://challenges.cloudflare.com/turnstile/v0/siteverify', { method: 'POST', body });
    return json(200, { ok: (await r.json()).success === true });
  } catch {
    return json(502, { ok: false });
  }
}
