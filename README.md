# Harmiq web

Sitio estático de Harmiq: analizador vocal orientativo, directorio de artistas, guías de tipos de voz, Home Studio y recursos para músicos.

## Seguridad operativa

- Producción está online: no tocar `main` directamente. Todo cambio debe ir en rama, PR y preview antes de fusionar.
- El Worker de karaoke (`karaoke-worker.js` / `wrangler.toml`) está desconectado por costes y no debe reactivarse sin revisión de seguridad, límites de gasto y autorización expresa.
- No añadir anuncios a fichas finas ni solicitar AdSense hasta completar la limpieza editorial, consentimiento europeo y revisión de indexación.
- No borrar `node_modules` ni hacer `noindex` masivo en PRs pequeños: requieren plan y medición aparte.

## Contenido

- La base de datos de artistas puede ser amplia para el producto, pero solo deben indexarse hubs y perfiles con valor editorial específico, fuentes y revisión.
- Las clasificaciones vocales son orientativas y no sustituyen una evaluación profesional.
- Páginas de confianza: `/sobre/`, `/metodologia/`, `/contacto/`, `/politica-privacidad/`, `/cookies/` y `/terminos/`.

## Verificación antes de fusionar

- Revisar diff completo y preview en móvil/escritorio.
- Comprobar analizador, enlaces internos del núcleo, canonicals, sitemap y placeholder de artista.
- Confirmar buzón de contacto, retención del backend de audio y estado real del Worker en Cloudflare.
