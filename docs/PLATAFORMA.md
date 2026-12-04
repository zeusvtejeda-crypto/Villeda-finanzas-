# Plataforma VILLEDA: arquitectura, despliegue y respaldo

Un solo dominio, dos experiencias:

```
villeda.com.mx/          PÚBLICO   sitio estático generado desde contenido/*.json (indexable)
villeda.com.mx/admin     PRIVADO   administrador de contenido (Decap CMS) → commits a main → Cloudflare reconstruye
villeda.com.mx/app       PRIVADO   sistema empresarial: /app/finanzas (PWA existente), /app/crm, módulos futuros
villeda.com.mx/api/*     Functions formulario de contacto (KV)
```

Requisitos obligatorios: `ANEXO-SEGURIDAD-SEO-LEGAL.md`.

## 1. Decisiones

| Tema | Decisión | Por qué |
|---|---|---|
| Repositorio | **Ampliar éste** (monorepo). La app de finanzas sigue en la raíz, sin tocarse; el build la copia a `/app/finanzas/`. | Conserva historia, pruebas y la app intacta. Renombrarlo (p. ej. `villeda`) es opcional y no rompe nada salvo `sitio/admin/config.yml → repo`. |
| Hosting | **Cloudflare Pages** + Pages Functions + KV + Access (Zero Trust). | Lo eligió el dueño; el DNS de sus otros dominios ya está en Cloudflare; Access da MFA sin programar login. |
| Sitio público | Generador propio sin dependencias (`sitio/build.mjs`): HTML estático. | Máxima velocidad (Core Web Vitals), indexación sin JavaScript, nada que actualizar. |
| Administrador | **Decap CMS** 3.19.0 (versión fija + SRI) con backend GitHub. | El contenido queda versionado en git (se puede revertir); sin base de datos que operar. |
| Puerta 1 | **Cloudflare Access** delante de `/app*` y `/admin*`, con proveedor que exija 2FA. | MFA real hoy, sin código propio de contraseñas. |
| Puerta 2 | Middleware en servidor (`servidor/acceso.mjs`): verifica la firma del JWT de Access + rol por correo. Falla cerrado. | Aunque Access se configure mal, el servidor niega. |
| Datos del CRM futuro | Supabase/PostgreSQL con **RLS por organización** (fase 3). | Lo exige el anexo para separar clientes. |

Repositorio **público**: no subir aquí nombres de clientes sin autorización ni datos personales. Los contactos
del formulario van a KV (nunca al repo); las finanzas siguen cifradas en cada dispositivo.

## 2. Estructura

```
contenido/            sitio.json, paginas/, servicios/, proyectos/, clientes/, demos/, medios/   ← lo edita /admin
sitio/build.mjs       generador (producción | --preview | --serve)
sitio/plantillas.mjs  HTML, SEO, JSON-LD, legales, páginas /app
sitio/estaticos/      CSS, JS, favicon, og.png
sitio/admin/          Decap CMS (index.html, config.yml)
sitio/cloudflare/     _headers, _redirects, _routes.json
servidor/             acceso.mjs (doble puerta), contactos.mjs, decap-oauth.mjs
functions/            rutas de Pages Functions (delgadas; la lógica está en servidor/)
index.html, js/, css/ app de finanzas (sin cambios) → /app/finanzas/
tests/                calc, store, smoke (finanzas) + sitio.test.mjs + servidor.test.mjs
```

Comandos:

```bash
npm test                 # 4 suites, sin red
npm run preview          # http://localhost:8080 con borradores y las mismas cabeceras CSP de producción
node sitio/build.mjs     # dist/ de producción
```

## 3. Estado real (diciembre 2026)

| Pieza | Estado |
|---|---|
| Sitio público: inicio animado, servicios, portafolio, clientes, resultados, demos, nosotros, contacto, legales, 404 | ✅ Construido y probado localmente. **No publicado.** |
| SEO técnico: títulos/descripciones únicos, canonical, OG/Twitter, JSON-LD (Organization, WebSite, Service, CreativeWork, BreadcrumbList, ContactPage), sitemap automático, robots | ✅ Probado (184 comprobaciones) |
| Borradores y autorizaciones: nada se publica sin `estado: publicado`; clientes/proyectos además requieren `autorizacion_publicacion` | ✅ |
| Contenido real | ⚠️ Servicios en **borrador** (inferidos de tus proyectos; confírmalos). Sin clientes/proyectos reales. Faltan datos del responsable legal y correo. |
| Formulario con consentimiento, anti-bots, anti-CSRF, límite por IP | ✅ Código y pruebas; requiere KV en Cloudflare |
| `/app/finanzas` | ✅ Copia exacta, probada bajo la CSP de producción |
| `/app` hub + CRM v0 (bandeja de contactos) | ✅ Código; requiere Access + KV |
| Ventas, proyectos, cotizaciones, estadísticas, configuración | ⏳ Páginas "en construcción" |
| Doble puerta | ✅ Código y 43 pruebas. ⏳ Falta configurar Access y variables. **No es seguro en producción hasta probarlo en el dominio real (§5, paso 9).** |
| RLS / base de datos por organización | ⏳ Fase 3 |
| Revisión jurídica de aviso, términos y cookies | ⏳ Pendiente (abogado) |

## 4. Dominio: villeda.com.mx

`villeda.com` tiene dueño desde 1999 (consulta RDAP, 4-dic-2026). El dueño registró **villeda.com.mx** en
Cloudflare Registrar el 4-dic-2026, así que el DNS queda en la misma cuenta. Para cambiarlo, edita
`contenido/sitio.json → url` y `sitio/admin/config.yml → site_url/display_url`.
Correo de contacto y de privacidad: `contenido/sitio.json`. Opcional: crear `contacto@villeda.com.mx` con
Cloudflare Email Routing (gratis), reenviando al correo actual.

## 5. Plan de despliegue (no ejecutado; requiere tu aprobación)

1. **Respaldo primero** (§6). No borrar la versión de GitHub Pages.
2. Comprar el dominio elegido (Cloudflare Registrar lo deja ya en tu cuenta).
3. Cloudflare → Workers & Pages → Create → Pages → conectar `zeusvtejeda-crypto/Villeda-finanzas-`.
   Rama de producción `main`; build `node sitio/build.mjs`; salida `dist`; variable `NODE_VERSION=22`.
4. Fusionar la rama de trabajo a `main` (pull request). Revisar la vista previa `*.pages.dev`.
5. KV: crear namespace `villeda-contactos` y enlazarlo como `CONTACTOS` (Settings → Bindings).
6. Zero Trust → Access → Applications → Self-hosted: rutas `villeda.com.mx/app*` y `villeda.com.mx/admin*`
   (y las de `*.pages.dev`). Política: Allow, correos del equipo. Proveedor: Google o GitHub con 2FA
   obligatorio en esas cuentas, o MFA propio de Access **[por confirmar disponibilidad en tu plan]**.
   Copiar el **AUD tag**.
7. Variables (Settings → Variables and secrets):
   `ACCESS_EQUIPO`, `ACCESS_AUD`, `VILLEDA_USUARIOS={"tu@correo":"dueno"}`;
   GitHub → Settings → Developer settings → OAuth App (callback `https://villeda.com.mx/admin/callback`) →
   `GITHUB_CLIENT_ID` y `GITHUB_CLIENT_SECRET` (secreto).
8. Custom domains → agregar el dominio y `www` (redirigir `www` → raíz).
9. Verificación (anexo §8): `/app` sin sesión → 401/403; con sesión → entra; correo sin rol → 403;
   formulario guarda y aparece en `/app/crm`; `robots.txt`, `sitemap.xml`; Rich Results Test.
10. Google Search Console: verificar dominio (registro TXT en Cloudflare), enviar `sitemap.xml`.

Reversión: Cloudflare Pages guarda cada despliegue; "Rollback" vuelve al anterior en un clic.
El contenido se revierte con `git revert`.

## 6. Respaldo y migración de tus datos de finanzas

Hoy la app está publicada en `https://zeusvtejeda-crypto.github.io/Villeda-finanzas-/` (rama `gh-pages`).
Los datos viven **cifrados en cada navegador**, ligados a esa dirección: no se mueven solos al dominio nuevo.

1. En **cada** dispositivo donde la uses: Ajustes → Respaldos → **Exportar respaldo cifrado**. Guarda el
   archivo `.vf.json` en iCloud Drive/Archivos y anota que tu contraseña sigue siendo la misma.
2. No borres el icono viejo ni la rama `gh-pages` hasta terminar.
3. Abre `https://villeda.com.mx/app/finanzas/` (pasarás por el inicio de sesión de Access), crea la bóveda e
   **importa** el respaldo. En iPhone/iPad instala el icono nuevo desde Safari e importa ahí.
4. Compara saldos con la versión vieja. Cuando coincidan en todos los dispositivos, puedes retirar
   GitHub Pages (decisión tuya; no lo haré sin pedírtelo).

Respaldo del resto: el contenido público está en git (historial completo); los contactos en KV se
exportan desde `/app/crm` (pendiente: botón CSV) o con `wrangler kv key list`.

## 7. Siguientes fases

| Fase | Entrega |
|---|---|
| 1 (esta) | Sitio público + admin + `/app` con doble puerta (Access + servidor) + CRM v0 |
| 2 | Contenido real y autorizaciones; publicar; Search Console; analítica sin cookies (Cloudflare Web Analytics) |
| 3 | Supabase con RLS por organización; CRM completo (prospectos → oportunidades → clientes), cotizaciones, ventas, proyectos; verificación extra en operaciones sensibles; bitácora |
| 4 | Estadísticas; paneles privados por cliente; demos públicas aisladas (p. ej. `/demo/finanzas` con datos simulados) |
| 5 | Pruebas de seguridad (OWASP ASVS nivel 2), revisión jurídica, restauración de respaldos probada |
