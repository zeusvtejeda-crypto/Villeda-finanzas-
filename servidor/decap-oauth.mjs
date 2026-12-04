/**
 * OAuth de GitHub para el administrador Decap CMS (/admin). Vive bajo /admin, así que también pasa por
 * la doble puerta (Access + rol). GitHub aplica su propio permiso: sólo quien tiene escritura en el repo
 * puede guardar cambios. Variables: GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET (secreto), GITHUB_SCOPE (opcional).
 */
const sinCache = { 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Robots-Tag': 'noindex, nofollow' };

export function iniciarOAuth(request, env) {
  if (!env.GITHUB_CLIENT_ID) return new Response('Falta GITHUB_CLIENT_ID', { status: 503, headers: sinCache });
  const url = new URL(request.url);
  const estado = crypto.randomUUID();
  const gh = new URL('https://github.com/login/oauth/authorize');
  gh.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  gh.searchParams.set('redirect_uri', `${url.origin}/admin/callback`);
  gh.searchParams.set('scope', env.GITHUB_SCOPE || 'public_repo');
  gh.searchParams.set('state', estado);
  return new Response(null, { status: 302, headers: { ...sinCache, Location: gh.toString(), 'Set-Cookie': `decap_estado=${estado}; Path=/admin; HttpOnly; Secure; SameSite=Lax; Max-Age=600` } });
}

export function paginaResultado(estado, contenido) {
  const msg = JSON.stringify(`authorization:github:${estado}:${JSON.stringify(contenido)}`).replace(/</g, '\\u003c');
  // Sólo entrega el token a una ventana del MISMO origen (nunca a "*").
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="robots" content="noindex"></head><body><p>Autenticando…</p><script>
(function(){var o=location.origin;function r(e){if(e.origin!==o)return;window.opener.postMessage(${msg},o);window.removeEventListener('message',r);}
window.addEventListener('message',r,false);if(window.opener)window.opener.postMessage('authorizing:github',o);})();
</script></body></html>`;
}

export async function completarOAuth(request, env, fetchFn = fetch) {
  const url = new URL(request.url);
  const estado = url.searchParams.get('state');
  const cookie = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)decap_estado=([^;]+)/);
  const html = (s, c, status = 200) => new Response(paginaResultado(s, c), { status, headers: { ...sinCache, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'", 'Set-Cookie': 'decap_estado=; Path=/admin; Max-Age=0; HttpOnly; Secure; SameSite=Lax' } });
  if (!estado || !cookie || cookie[1] !== estado) return html('error', { message: 'Estado OAuth inválido' }, 400);
  const r = await fetchFn('https://github.com/login/oauth/access_token', {
    method: 'POST', headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code: url.searchParams.get('code'), redirect_uri: `${url.origin}/admin/callback` }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.access_token) return html('error', { message: j.error_description || 'No se obtuvo token' }, 401);
  return html('success', { token: j.access_token, provider: 'github' });
}
