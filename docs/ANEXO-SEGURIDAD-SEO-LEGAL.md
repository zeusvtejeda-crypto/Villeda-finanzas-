# Anexo obligatorio del prompt maestro de VILLEDA — Seguridad, SEO, acceso público y cumplimiento legal

**Estado:** requisito obligatorio (diciembre 2026). Se suma a los módulos ya definidos; **no elimina ni
sustituye** ninguno. La §9 dice cómo aplica a este repositorio (la parte privada de finanzas).

**Idea central:** Google y cualquier visitante pueden ver el portafolio; nadie sin autorización puede entrar
al CRM, las finanzas ni los datos de clientes. Visibilidad pública ≠ acceso a información confidencial.

```
villeda.com          → ACCESO PÚBLICO: portafolio, servicios, clientes, catálogos y demos indexables.
villeda.com/app      → ACCESO PRIVADO
                         Puerta 1: inicio de sesión + MFA.
                         Puerta 2: permisos en el servidor + protección de la base de datos (RLS).
```

---

## 1. Sistema de doble puerta de seguridad

Dos barreras independientes protegen `/app` y todos los datos empresariales.

**Puerta 1 — autenticación reforzada**
- Credenciales seguras.
- MFA, preferentemente app autenticadora (TOTP) o passkeys (WebAuthn).
- Sesiones en cookies `HttpOnly`, `Secure` y `SameSite`.
- Límite de intentos y protección contra fuerza bruta.
- Recuperación segura de cuentas.
- Cierre y revocación de sesiones.

**Puerta 2 — autorización y protección de datos**
- Validar cada solicitud en el servidor.
- Permisos por rol y por organización.
- Row Level Security en PostgreSQL/Supabase.
- Comprobar la propiedad de cada recurso.
- Separar información pública y privada.
- Proteger endpoints y archivos.
- Registrar acciones administrativas (bitácora).
- Nunca exponer claves secretas al navegador.

La autenticación **no sustituye** a la autorización: un usuario con sesión iniciada tampoco accede a lo que
no le corresponde. Las operaciones sensibles (cambio de cuentas bancarias, permisos, eliminación de
registros) exigen una verificación adicional (re-autenticación o segundo factor en el momento).

## 2. Seguridad del sitio y de la infraestructura

- HTTPS obligatorio (con HSTS).
- Cabeceras de seguridad, incluida Content Security Policy.
- Protección CSRF donde corresponda.
- Validación y sanitización de entradas; consultas parametrizadas.
- Protección contra XSS e inyección SQL.
- Dependencias actualizadas.
- Copias de seguridad cifradas y procedimiento de restauración probado.
- Monitoreo de errores y de actividad sospechosa.
- Anti-bots y limitación de solicitudes (rate limiting).

Aplicar OWASP ASVS. Hacer pruebas de seguridad antes del despliegue. **No afirmar que el sitio es imposible
de hackear.**

## 3. SEO técnico (posicionamiento en Google)

Todas las páginas públicas preparadas para indexación:
- Metatítulo y metadescripción únicos por página.
- URLs descriptivas y etiqueta `canonical`.
- Open Graph y Twitter Cards.
- JSON-LD (Schema.org): `Organization`, `WebSite`, `Service`, `BreadcrumbList` y otros aplicables, **sin
  inventar información**.
- Jerarquía H1 → H2 → H3; texto alternativo en imágenes.
- Contenido en HTML accesible para buscadores; renderizado del lado del servidor (SSR/SSG) para lo público.
- Optimización móvil y Core Web Vitals.
- Enlaces internos reales.
- `sitemap.xml` y `robots.txt`.
- Google Search Console; analítica sólo con consentimiento cuando corresponda.

Prohibido: palabras clave ocultas, textos engañosos o técnicas contrarias a las políticas de buscadores.
**El SEO no garantiza posiciones concretas**; sólo facilita que los buscadores descubran e indexen.

## 4. Rutas públicas e indexación

Accesibles sin inicio de sesión:

| Ruta | Contenido |
|---|---|
| `/` | Inicio |
| `/nosotros` | Empresa |
| `/servicios` | Servicios (y `/servicios/<servicio>`) |
| `/portafolio` | Proyectos |
| `/clientes` | Clientes autorizados (y `/clientes/<nombre>`, p. ej. `/clientes/isoval`) |
| `/demo` | Demostraciones con datos simulados |
| `/resultados` | Casos y resultados autorizados |
| `/contacto` | Contacto (formulario con consentimiento) |
| `/aviso-de-privacidad`, `/terminos`, `/cookies` | Documentos legales |

- Proyectos y micrositios autorizados también son públicos.
- Rutas limpias: minúsculas, guiones, sin parámetros para contenido indexable.
- `sitemap.xml` generado automáticamente sólo con páginas **publicadas y autorizadas**; borradores, privadas
  o sin autorización nunca entran.

`robots.txt` de referencia:

```
User-agent: *
Allow: /
Disallow: /app/
Disallow: /api/

Sitemap: https://villeda.com/sitemap.xml
```

## 5. Protección de rutas privadas

Protegidas: `/app`, `/app/finanzas` (hoy: esta PWA, datos sólo en el dispositivo), `/app/ingresos`, `/app/egresos`, `/app/clientes`, `/app/crm`,
`/app/ventas`, `/app/configuracion` y **todas sus APIs**.

- Autenticación + autorización obligatorias en cada ruta y cada API (middleware en servidor, no sólo en el
  cliente).
- `noindex` en páginas privadas (meta y cabecera `X-Robots-Tag: noindex`).
- **`robots.txt` y `noindex` NO son seguridad**: sólo piden a los buscadores que no indexen. Además, si una
  ruta está en `Disallow`, Google no la rastrea y no ve su `noindex`; la URL podría listarse sin contenido si
  alguien la enlaza. Lo que protege es la doble puerta.
- Los datos financieros nunca se incluyen en el HTML público ni se envían al navegador de visitantes no
  autorizados.

## 6. Cumplimiento legal en México

Diseñar considerando:
- Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) y normativa
  aplicable.
- Ley Federal de Protección al Consumidor, si hay ventas a consumidores.
- Derechos de autor y propiedad intelectual.
- Obligaciones fiscales y de facturación (CFDI).
- Publicidad, comunicaciones comerciales y consentimiento.

Incorporar:
- **Aviso de privacidad** visible (enlace en el pie de todas las páginas y junto a cada formulario).
- **Consentimiento** explícito en formularios (casilla no premarcada + enlace al aviso).
- Términos y condiciones.
- Política de cookies y controles de consentimiento cuando procedan (analítica no esencial sólo tras aceptar).
- Mecanismo para ejercer derechos ARCO y contacto del responsable.
- Autorizaciones por escrito para publicar fotografías, marcas, testimonios y estadísticas de clientes.
- Controles de conservación y eliminación de información.

**No afirmar cumplimiento total** sin revisión jurídica y técnica de la implementación final.

## 7. Separación de experiencias

| Experiencia | Acceso | Datos |
|---|---|---|
| Sitio público | Visitantes, prospectos y buscadores | Sólo contenido publicado y autorizado |
| Sistema privado (`/app`) | Usuarios autorizados | Producción, con doble puerta |
| Demostraciones (`/demo`) | Público | **Simulados**, aislados de producción |
| Catálogos | Público si el cliente lo autoriza | Sólo lo autorizado |
| Paneles de clientes | Privado | Separados por organización (RLS) |

## 8. Verificación antes del lanzamiento

1. Las páginas públicas funcionan sin iniciar sesión.
2. `robots.txt` y `sitemap.xml` se generan correctamente.
3. Metadatos y datos estructurados validados (Rich Results Test).
4. Google puede rastrear las páginas autorizadas (inspección de URL en Search Console).
5. Las rutas privadas y sus APIs rechazan accesos no autorizados (401/403, sin datos en la respuesta).
6. MFA y permisos por rol probados.
7. Sin fuga de datos entre clientes (pruebas de RLS con dos organizaciones).
8. Avisos legales y autorizaciones revisados.
9. Pruebas de rendimiento y de seguridad.
10. Dominio verificado en Search Console y solicitud de indexación.

**Objetivo final:** ecosistema VILLEDA visible públicamente, preparado para buscadores y protegido con
múltiples controles, sin comprometer información empresarial ni privacidad de clientes.

---

## 9. Cómo aplica a este repositorio (VILLEDA Finanzas)

Este repositorio es **sólo la parte privada** (finanzas). El sitio público, el CRM y el portafolio viven
fuera de él. Nada de este anexo abre ni expone la app financiera.

| Requisito | Estado en v1.0 | Dónde se resuelve |
|---|---|---|
| Fuera de buscadores | ✅ `<meta name="robots" content="noindex, nofollow">` en `index.html` | — |
| Datos fuera del servidor | ✅ Cifrado local AES-GCM 256, clave PBKDF2-SHA256 (310 000 it.); el servidor sólo sirve el programa | — |
| Puerta 1 (login + MFA) | ⚠️ Sólo contraseña local; sin cuentas ni MFA | Fase 2: passkeys + TOTP |
| Puerta 2 (servidor + RLS) | ➖ No aplica: no hay servidor ni base de datos | Fase 2 (si se elige Supabase: RLS por organización) |
| Revocar sesiones / bitácora | ➖ No aplica | Fase 2 |
| Cabeceras (CSP, HSTS, `X-Robots-Tag`) | ⚠️ Depende del hosting | Al publicar (`_headers` de Cloudflare Pages o equivalente) |
| Aviso de privacidad | ⚠️ Sólo nota en README §13 | Fase 2 (cuando haya servidor y datos de terceros) |
| Ruta de publicación | ✅ `/app/finanzas/` (antes `/villeda-finanzas/`, redirección 301) | README §5 (migración) y §12 (robots, `_redirects`, `_headers`) |

**Reglas para quien trabaje aquí:**
- No enlazar la app desde el sitio público ni incluirla en `sitemap.xml`.
- No mover datos financieros a páginas públicas, demos ni micrositios. Las demos usan sólo datos ficticios
  (como `VF.seed`).
- Al publicar con backend, la ruta privada debe exigir sesión **en el servidor** antes de entregar cualquier
  dato; `noindex` y `robots.txt` no cuentan como protección.

**Pendientes de verificación:** costos y planes vigentes de Supabase/hosting; requisitos actuales de la
LFPDPPP y su reglamento (hubo reforma en 2025 **[por confirmar]** alcance y autoridad competente);
comportamiento de passkeys en PWA iOS.
