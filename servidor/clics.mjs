/** Conteo anónimo de clics en "Llamar" de las demos (POST/GET /api/clic). Usa el KV CONTACTOS. No guarda datos personales. */
const BOTONES = ['header', 'hero', 'floating', 'form', 'footer', 'other'];
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function registrarClic(request, env, { ahora = Date.now(), uuid = () => crypto.randomUUID() } = {}) {
  const origen = request.headers.get('Origin');
  if (!origen || new URL(origen).host !== new URL(request.url).host) return json(403, { error: 'Origen no permitido.' });
  if (!env.CONTACTOS) return json(503, { error: 'No disponible.' });
  let d;
  try { d = await request.json(); } catch { return json(400, { error: 'Solicitud inválida.' }); }
  if (!BOTONES.includes(d?.source) || !['es', 'en'].includes(d.lang) || !['mobile', 'desktop'].includes(d.device)) return json(400, { error: 'Solicitud inválida.' });
  const ip = request.headers.get('CF-Connecting-IP') || 'desconocida';
  const claveRl = `rlc:${ip}:${Math.floor(ahora / 3600000)}`;
  const usados = Number(await env.CONTACTOS.get(claveRl)) || 0;
  if (usados >= 20) return json(429, { error: 'Demasiados envíos.' });
  await env.CONTACTOS.put(claveRl, String(usados + 1), { expirationTtl: 3600 });
  // Los datos van en el nombre de la clave para poder sumar sin leer cada registro.
  await env.CONTACTOS.put(`clic:happysmiles:${new Date(ahora).toISOString()}|${d.source}|${d.device}|${d.lang}|${uuid()}`, '1', { expirationTtl: 365 * 86400 });
  return json(200, { ok: true });
}

export async function resumenClics(env) {
  if (!env.CONTACTOS) return json(503, { error: 'No disponible.' });
  const r = { total: 0, boton: {}, dispositivo: {}, idioma: {}, dia: {} };
  let cursor;
  do {
    const pagina = await env.CONTACTOS.list({ prefix: 'clic:happysmiles:', cursor });
    for (const { name } of pagina.keys) {
      const [fecha, boton, disp, idioma] = name.slice('clic:happysmiles:'.length).split('|');
      r.total++;
      for (const [g, k] of [['boton', boton], ['dispositivo', disp], ['idioma', idioma], ['dia', fecha.slice(0, 10)]]) r[g][k] = (r[g][k] || 0) + 1;
    }
    cursor = pagina.list_complete === false ? pagina.cursor : undefined;
  } while (cursor);
  return json(200, r);
}
