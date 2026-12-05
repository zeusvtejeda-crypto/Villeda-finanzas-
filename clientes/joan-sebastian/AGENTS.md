# AGENTS.md — Joan Sebastián | Bienes Raíces

Sitio inmobiliario (Next.js 15 App Router, TypeScript, Tailwind 3, Framer Motion, Lucide). Estándar VILLEDA Inc. Premium Business. Español (es-MX). Sin emojis, sin fotos de IA/ajenas, sin inventar datos.

## Comandos
- `npm install` · `npm run dev` (http://localhost:3000) · `npm run build` (debe pasar antes de entregar)
- Despliegue: Vercel, carpeta `clientes/joan-sebastian` (proyecto `joan-sebastian`).
- TypeScript debe ser v5 (no 7).

## Dónde editar
- `src/data/properties.ts` — catálogo (fuente única). Campos en `src/lib/types.ts`. Para fotos: guardar en `public/propiedades/<slug>/1.jpg…` y agregar rutas a `fotos`. Quitar de `pendientes` lo ya confirmado.
- `src/lib/site.ts` — contacto/empresa (env `NEXT_PUBLIC_WHATSAPP`, `_PHONE`, `_EMAIL`, `_SITE_URL`). WhatsApp actual 5213112568847.
- `src/components/Motion.tsx` — animaciones globales (Intro, ScrollProgress, HeroTitle, HeroBg, nav oculta al scroll). `Reveal.tsx` — variantes up/left/right/scale/mask. `app/template.tsx` — transición de página.
- `src/app/page.tsx` home · `components/Catalog.tsx` filtros/orden/búsqueda · `app/propiedades/[slug]` ficha + metadatos + OG.
- `src/lib/store.ts` favoritos, comparador y cola de solicitudes (localStorage) = base del futuro CRM (tipos Prospecto/Visita/Comision en `types.ts`).

## Reglas
- Solicitudes de visita = "Pendiente de confirmación", nunca "cita confirmada".
- Torre Nervo y Torre Nervo 133 siguen separadas hasta confirmar.
- Nunca exponer panel admin sin autenticación (no existe aún; CRM = etapa 2).
- Respetar `prefers-reduced-motion` (MotionConfig ya lo hace).
- Paleta: obsidian #0b0b0c, ivory #f6f2ea, champagne #c9b08a, stone #8d8a84. Serif editorial para títulos.
