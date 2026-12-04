/**
 * Formulario de contacto (POST /api/contacto) y bandeja del CRM (GET /app/api/contactos).
 * Almacenamiento: Cloudflare KV con binding CONTACTOS. Consentimiento obligatorio (LFPDPPP), trampa anti-bots,
 * verificación de origen (CSRF) y límite de envíos por IP. La IP sólo se usa como contador temporal (1 h).
 */
const EMAIL = /^[^\s@<>]{1,64}@[^\s@<>]{1,190}\.[a-z]{2,}$/i;
const LIMITE_POR_HORA = 5;

export function validarContacto(f) {
  const v = (k) => String(f.get(k) ?? '').trim();
  const datos = { nombre: v('nombre'), email: v('email').toLowerCase(), telefono: v('telefono'), servicio: v('servicio'), mensaje: v('mensaje'), comercial: v('comercial') === 'si' };
  const errores = [];
  if (datos.nombre.length < 2 || datos.nombre.length > 120) errores.push('nombre');
  if (!EMAIL.test(datos.email) || datos.email.length > 160) errores.push('email');
  if (datos.telefono && !/^[0-9+()\-\s]{7,30}$/.test(datos.telefono)) errores.push('telefono');
  if (datos.servicio && !/^[a-z0-9-]{1,60}$/.test(datos.servicio)) errores.push('servicio');
  if (datos.mensaje.length < 5 || datos.mensaje.length > 3000) errores.push('mensaje');
  if (v('consentimiento') !== 'si') errores.push('consentimiento');
  return { datos, errores, esBot: v('sitio_web') !== '' };
}

const quiereJson = (req) => (req.headers.get('Accept') || '').includes('application/json');
function responder(req, status, json, destino) {
  if (quiereJson(req)) return new Response(JSON.stringify(json), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
  return new Response(null, { status: 303, headers: { Location: destino } });
}

export async function recibirContacto(request, env, { ahora = Date.now(), uuid = () => crypto.randomUUID() } = {}) {
  const url = new URL(request.url);
  const origen = request.headers.get('Origin');
  if (origen && new URL(origen).host !== url.host) return responder(request, 403, { error: 'Origen no permitido.' }, '/contacto?error=1');
  if (!env.CONTACTOS) return responder(request, 503, { error: 'El formulario no está disponible por ahora. Escríbenos por correo.' }, '/contacto?error=1');
  let form;
  try { form = await request.formData(); } catch { return responder(request, 400, { error: 'Solicitud inválida.' }, '/contacto?error=1'); }
  const { datos, errores, esBot } = validarContacto(form);
  if (esBot) return responder(request, 200, { ok: true }, '/contacto/gracias'); // no se guarda
  if (errores.length) return responder(request, 400, { error: errores.includes('consentimiento') ? 'Debes aceptar el aviso de privacidad.' : 'Revisa: ' + errores.join(', ') + '.', campos: errores }, '/contacto?error=1');

  const ip = request.headers.get('CF-Connecting-IP') || 'desconocida';
  const claveRl = `rl:${ip}:${Math.floor(ahora / 3600000)}`;
  const usados = Number(await env.CONTACTOS.get(claveRl)) || 0;
  if (usados >= LIMITE_POR_HORA) return responder(request, 429, { error: 'Demasiados envíos. Inténtalo en una hora.' }, '/contacto?error=1');
  await env.CONTACTOS.put(claveRl, String(usados + 1), { expirationTtl: 3600 });

  const fecha = new Date(ahora).toISOString();
  const dias = Number(env.CONTACTOS_DIAS) || 730; // conservación (ajustar con asesoría legal)
  const registro = { ...datos, fecha, consentimiento: { aviso_privacidad: true, fecha } };
  await env.CONTACTOS.put(`contacto:${fecha}:${uuid()}`, JSON.stringify(registro), { expirationTtl: dias * 86400 });
  return responder(request, 200, { ok: true }, '/contacto/gracias');
}

export async function listarContactos(env, limite = 200) {
  if (!env.CONTACTOS) return { status: 503, json: { error: 'KV CONTACTOS no configurado' } };
  const { keys } = await env.CONTACTOS.list({ prefix: 'contacto:', limit: 1000 });
  const ultimos = keys.map((k) => k.name).sort().reverse().slice(0, limite);
  const contactos = (await Promise.all(ultimos.map((k) => env.CONTACTOS.get(k)))).filter(Boolean).map((s) => JSON.parse(s));
  return { status: 200, json: { contactos } };
}
