# Fotos de fichas: fallback para que ninguna se vea rota

Fecha: 2026-12-30. Estado: PR abierto, sin fusionar.

## Recuento real (11.932 fichas en `artistas/*/index.html`)

| Foto principal | Fichas | Estado |
| --- | ---: | --- |
| Placeholder de Harmiq (`vocal_placeholder.webp` → 302 a `.svg`) + script Wikipedia | 11.067 | OK, sin imagen rota |
| Local `/assets/img/<slug>.webp` inexistente en el repo | 746 | Rota |
| Local existente (`amy_winehouse.png`) | 1 | OK |
| `i.scdn.co` (Spotify) sin fallback | 45 | Muertas (404 muestreado: Sinatra, Elvis, Madonna, Michael Jackson) |
| `is1-ssl.mzstatic.com` (Apple) sin fallback | 58 | Sin red de seguridad |
| Wikimedia sin fallback | 12 | Sin red de seguridad |
| `i.scdn.co` con fallback (Frank Sinatra, PR #29) | 1 | OK |
| Sin `<img>` principal (Rosalía, `pablo-albor-n`) | 2 | Sin imagen que romper |

Total corregido en este PR: **862 fichas** (747 locales + 58 mzstatic + 45 scdn + 12 wikimedia).

## Rutas evaluadas

1. **Asset común**: no existe. Cada ficha lleva CSS inline y solo carga Google Fonts;
   no hay JS/CSS compartido donde un único fallback cubra todas.
2. **Middleware/Function de Cloudflare Pages en `/artistas/*`**: descartado.
   Las Pages Functions se facturan como Workers: 100.000 peticiones/día gratis
   compartidas por cuenta y, a partir de ahí, plan Workers Paid (mínimo 5 USD/mes).
   Añade runtime y riesgo de cargo/avería al superar el límite; David no quiere gastos.
3. **Regeneración con script idempotente** (elegida):
   `scripts/fix-artist-photo-fallback.mjs` inserta `onerror` → placeholder gráfico
   de Harmiq en la foto principal de las 862 fichas sin fallback.
   Segunda pasada verificada: 0 cambios. No toca canonical, `noindex`, sitemap
   ni contenido editorial. Las fotos que aún cargan (mzstatic/Wikimedia) se
   conservan; el placeholder solo aparece si la foto falla.
   No se añade búsqueda en Wikipedia a estas fichas: el nombre puede ser
   ambiguo y arriesgaría foto de otra persona; el placeholder es seguro.

## Lotes

Un solo PR: 862 fichas + script + este documento (< 2.000 archivos del push).
No quedan lotes restantes para este arreglo.
