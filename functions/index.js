// Visitas a "/" desde EUA con navegador en inglés van a /customer. "?lang=es" lo evita.
export const onRequestGet = ({ request, next }) => {
  const url = new URL(request.url);
  const idioma = (request.headers.get('Accept-Language') || '').trim().toLowerCase();
  if (request.cf?.country === 'US' && /^en\b/.test(idioma) && url.searchParams.get('lang') !== 'es') {
    return new Response(null, { status: 302, headers: { Location: '/customer/', 'Cache-Control': 'private, no-store' } });
  }
  return next();
};
