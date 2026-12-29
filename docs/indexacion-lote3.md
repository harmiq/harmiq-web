# Indexación lote 3 y sitemap curado (2026-12-29)

Cierre de la política de indexación aprobada por David: solo quedan
indexables las 195 fichas de la lista blanca
(`data/indexable-artists.json`) más hubs, herramientas, recursos y páginas
de confianza. El resto sigue accesible desde el buscador interno y el
analizador, con `noindex,follow`.

## Lotes

| Lote | Fichas | Estado |
| --- | ---: | --- |
| Lista blanca indexable | 195 | intacta, sin noindex |
| Lote 1: derivadas/sin resolver (PR #8) | 2.743 | fusionado |
| Lote 2: directorio sin fila en Rendimiento (PR #13) | 8.225 | fusionado 2026-12-29 |
| Lote 3: directorio con fila en Rendimiento, fuera de lista blanca | 769 | este PR |
| **Total** | **11.932** | **noindex tras lote 3: 11.737** |

El lote 3 son fichas de directorio con impresiones en Search Console
(2026-03-19 a 2026-12-27) pero sin clics ni umbral de 20 impresiones:
`node scripts/apply-indexation.mjs --batch directory-performance`.

## Sitemap curado

`sitemap.xml` pasa de 49 a **227 URL**:

- 33 URL no-artista ya presentes y verificadas el 2026-12-29 (existen,
  canonical = URL del sitemap, sin noindex): home, directorio, tipos de
  voz y 6 hubs, home-studio, recursos y guías DAW, sobre, metodología,
  contacto, privacidad, cookies y términos.
- 194 URL de artista: las 195 fichas de la lista blanca menos
  `pablo-albor-n`, que redirige 301 a `pablo-alboran` (ya en la lista);
  el sitemap lleva solo la canónica, sin duplicados ni redirecciones.

El workflow one-shot verifica antes de commitear que cada URL del sitemap
existe, su canonical coincide y no lleva noindex tras aplicar el lote 3,
y que ninguna URL del sitemap es objetivo del lote.

## Aplicación

Igual que el lote 2: workflow one-shot de GitHub Actions
(`indexation-lote3.yml`, autoborrado en el commit del bot) porque la app
de Muse no tiene permiso `workflows` y subir 769 fichas por la API
exigiría muchas operaciones. David sube ese único archivo a la rama y el
bot aplica, verifica conteos exactos (objetivos 769, noindex total
11.737, lista blanca 195 sin noindex, idempotencia) y commitea solo la
inserción de la meta robots.

Sin tocar Worker, AdSense ni servicios de pago. AdSense sigue sin
re-solicitarse hasta que el índice se estabilice en Search Console.
