# Auditoría funcional de Harmiq — 29 de diciembre de 2026

Método: lectura de producción (harmiq.app) página a página, inspección del código en `main` (app.js, modul-catala-v3.js, consent.js, karaoke-eventos.html, modul-catala.html, _headers/_redirects), sintaxis JS con `node --check` y comprobación de enlaces internos contra el árbol del repo. Sin subir audio, sin micrófono, sin reactivar el Worker de karaoke y sin costes. Límite: sin navegador interactivo en esta auditoría, la consola JS y el render móvil/escritorio se verifican por código y por el preview del PR, no con clics reales.

## Probado y correcto

- Home/analizador: hero, módulos, perfiles más consultados, Ko-fi; el analizador carga por app.js (DB de vectores + catala_data.json con degradación si falta).
- Directorio `/artistas/`: 9.185 registros, buscador sobre `/artistas/index.json`, perfiles destacados y hubs enlazados.
- Fichas whitelist muestra (Bad Bunny, Coldplay): imagen con referrerpolicy, placeholder SVG existente en `assets/img/vocal_placeholder.svg`, enlaces a hub/metodología/analizador, FAQ.
- Hubs de tipo de voz (mezzosoprano/contralto muestra): contenido editorial, FAQ, fuentes, fichas editoriales enlazadas.
- Home Studio y Recursos: packs con divulgación de afiliación, enlaces Amazon/DAW, CTA al analizador.
- Confianza/consentimiento: `/cookies/` coherente con el banner (GA solo con permiso, AdSense desactivado, embeds tras clic).
- Enlaces internos: 0 rotos en las 14 páginas muestreadas (home, directorio, 2 hubs, home-studio, recursos, sobre, contacto, cookies, metodología, karaoke, mòdul català, 2 fichas); el único falso positivo es una plantilla JS del directorio.
- Sintaxis JS correcta: app.js, modul-catala-v3.js, modul-catala.js, config.js, assets/js/consent.js.

## Fallos encontrados y arreglados en este PR

1. **YouTube no reproducía en la pestaña de karaoke (causa raíz: CSP).** `karaoke-eventos.html` y la playlist de comunidad en app.js incrustan `https://www.youtube-nocookie.com/embed/...` tras clic, pero el `frame-src` de `_headers` solo permitía `www.youtube.com`: el navegador bloqueaba el iframe y el clic dejaba un hueco negro. No era el Worker (el karaoke online no lo usa), ni los IDs, ni el consentimiento. Arreglo: añadir `https://www.youtube-nocookie.com` a `frame-src`. El enlace «Ver en YouTube» ya existía como degradación elegante y se mantiene.
2. **Geolocalización de karaoke por ciudad bloqueada por partida doble.** `geoLocate()` llama a Nominatim, ausente de `connect-src`, y `Permissions-Policy: geolocation=()` impedía pedir la ubicación. Arreglo: `geolocation=(self)` (solo tras clic del usuario) y `https://nominatim.openstreetmap.org` en `connect-src`.
3. **Mòdul Català: embeds de YouTube de carga directa y doble banner de cookies.** Los dos vídeos de canales de karaoke se incrustaban con `youtube.com/embed` al cargar la página, contra la política de embeds tras clic declarada en `/cookies/`, y la página mostraba su propio `cookie-bar` antiguo además del banner único de consentimiento. Arreglo: miniatura con clic para cargar vía `youtube-nocookie` (mismo patrón que karaoke) y retirada del `cookie-bar` duplicado.
4. **Mòdul Català en navegación SPA: inicialización frágil.** app.js llama a `window.initModulCatala` al navegar a `/modul-catala`, pero esa función no existía (solo `mcInit`, invocada por un script inline de la página). Arreglo: exponer `window.initModulCatala = mcInit` en modul-catala-v3.js.
5. Accesibilidad menor: `title` en el iframe de karaoke al reproducir.

## Observado, sin tocar (decisión de David)

- Disqus/comunidad: `/comunidad` redirige a `/` y el código de carga de Disqus queda inalcanzable; no se amplía la CSP para una función muerta. Si se reactiva la comunidad, habrá que permitir `harmiq.disqus.com` en script-src/frame-src.
- El Worker `harmiq-karaoke-api` sigue desconectado y ninguna función auditada lo necesita: karaoke online = embeds de YouTube + enlaces; eventos = enlaces a Maps/Google/Eventbrite.
- `modul-catala.js` (v1) ya no se carga desde ninguna página auditada; queda como código muerto candidato a retirar en limpieza futura.
- Imágenes de artistas del mòdul català dependen del backend HF (`/artist-image`) con fallback a iniciales si falla: degradación correcta.

## Verificación pendiente tras fusionar

En producción: abrir `/karaoke-eventos`, pulsar una miniatura y comprobar que el vídeo reproduce dentro de la página; probar «localizar ciudad»; abrir `/modul-catala` desde la home (SPA) y en directo, comprobar tarjetas, buscador y clic en los dos vídeos de karaoke; confirmar que solo aparece un banner de consentimiento.

## Corrección posterior: clic en miniaturas de karaoke (verificación interactiva)

La verificación interactiva en producción tras fusionar el PR #25 confirmó que el
Mòdul Català reproduce YouTube tras rechazar cookies con un solo banner, pero en
`/karaoke-eventos` el clic en las miniaturas no creaba el iframe.

Causa raíz: el `onclick` inline se generaba dentro de un template literal con
comillas simples escapadas (`\'`). En un template literal `\'` se evalúa como `'`,
así que el handler generado quedaba con la cadena `innerHTML` cerrada antes de la
URL del embed (`'<iframe src='https://...'`), un `SyntaxError` al pulsar: el clic
no hacía nada. No era la CSP (ya arreglada en el PR #25), ni el consentimiento,
ni el Worker desconectado.

Arreglo: miniaturas con `data-embed-src` y `addEventListener` (clic y Enter/Espacio,
`role="button"`), creando el iframe de `youtube-nocookie` por DOM solo tras el clic.
Se mantiene el click-to-load, funciona con las cookies rechazadas y el enlace
externo «Ver en YouTube» queda intacto.

## Auditoría de IDs de las tarjetas de karaoke (verificación interactiva)

Tras el PR #26 el reproductor ya cargaba, pero la tarjeta «Flowers» reproducía
«Happy» de Pharrell Williams. Auditoría de las 6 tarjetas contra el título real
de cada ID vía oEmbed de YouTube (2026-12-29):

| Tarjeta | ID anterior → vídeo real | Arreglo |
|---|---|---|
| Karaoke: Flowers | `ZbZSe6N_BXs` → Pharrell Williams – Happy (Official Video) | `G7KNmW9a75Y` Miley Cyrus – Flowers (Official Video); tarjeta renombrada «Flowers (vídeo oficial)» porque el karaoke al piano localizado (`V1j6BqlAwKA`) no permite embed (oEmbed 401) |
| Karaoke en Català | `5oTfrFin0WQ` → Buhos – Actitud (Karaoke en català) ✓ | Sin cambio de ID; descripción precisa la canción |
| Karaoke: Shallow | `bo_efYhYU2A` → vídeo oficial, no karaoke | `smu-0V7E7wI` Shallow – Lady Gaga, Bradley Cooper (Karaoke) |
| Karaoke: Someone Like You | `lp-EO5I60KA` → Ed Sheeran – Thinking Out Loud | `8RygjKl4oDk` Adele – Someone Like You Karaoke feat. YOU (letra, sin voz) |
| Karaoke: Bohemian Rhapsody | `RBumgq5yVrA` → Passenger – Let Her Go | `tetgyyPOO8s` Bohemian Rhapsody by Queen (Karaoke Version) |
| Éxitos de Oro | playlist `PLOwMvBWGjS52zQ_6rSH0sGupma2-Txj0f` → «Karaokes Rosalía»; miniatura `yOAgv7vU-6Q` borrada (404) | Tarjeta renombrada «Karaokes de Rosalía»; miniatura `aAqlY_ds514` Malamente – Rosalía – Karaoke con coros (primer vídeo de la lista según oEmbed) |

Miniatura y enlace externo «Ver en YouTube» se derivan del mismo ID/lista, así
que quedan corregidos con el cambio de ID. Todos los IDs nuevos responden en
oEmbed (embebibles).
