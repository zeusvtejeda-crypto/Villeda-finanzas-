import { listarContactos } from '../../../servidor/contactos.mjs';
// Protegido por functions/app/_middleware.js (Access + rol). Nunca exponer fuera de /app.
export async function onRequestGet({ env }) {
  const r = await listarContactos(env);
  return new Response(JSON.stringify(r.json), { status: r.status, headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}
