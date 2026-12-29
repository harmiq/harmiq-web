# Indexación — lote 2 (directorio sin fila en Rendimiento)

Fecha: 2026-12-29. Corpus recomendado aprobado por David; lista blanca de
**195 artistas** tras el PR #12 (Beyoncé enriquecida a nivel 2 y añadida).
Plan completo y lotes anteriores: `docs/indexacion-lote1.md` (lote 1,
PR #8) y el plan de indexación del 2026-12-29.

## Qué hace este lote

- `data/search-console-performance-artists.json`: las **970 fichas** con
  fila en el informe Rendimiento de Search Console (top 1.000 páginas,
  datos 2026-03-19 → 2026-12-27), con impresiones/clics agregados por URL.
- `scripts/apply-indexation.mjs` gana el lote
  `directory-no-performance`: fichas de **directorio sin fila en
  Rendimiento y fuera de la lista blanca** reciben
  `<meta name="robots" content="noindex,follow">`. Son **8.225 fichas**.
- Tests en `scripts/apply-indexation.test.mjs` (7/7), incluidos los
  límites del lote: lista blanca, lote 3 y derivadas quedan fuera.

## Partición exacta del corpus (11.932 fichas)

| Grupo | Fichas | Estado tras este PR |
|---|---:|---|
| Lista blanca (195, incl. Beyoncé) | 195 | Indexable, sin tocar |
| Lote 1: derivadas/sin resolver (PR #8) | 2.743 | `noindex,follow` (ya en producción) |
| **Lote 2: directorio sin fila en Rendimiento** | **8.225** | **`noindex,follow` (este PR)** |
| Lote 3: directorio con fila, fuera de lista blanca | 769 | Sin tocar todavía |
| **Total** | **11.932** | 10.968 con `noindex` |

Las 769 del lote 3 suman 3.762 impresiones y 0 clics en el periodo; se
tratarán en su propio lote tras enriquecer la lista blanca y con línea
base de 28 días. Ninguna URL del lote 2 está en `sitemap.xml` (49 URL),
así que el sitemap no cambia. Tampoco cambian `robots.txt` (Google debe
rastrear las fichas para ver la directiva), contenido, canonical, Worker
ni AdSense. Las fichas siguen accesibles desde el buscador interno y el
analizador; `noindex` solo pide a los buscadores que no las muestren.

## Cómo se aplicó sin subir 8.225 archivos desde fuera

La API de subida limita cada operación a 2.000 archivos / 16 MiB; el
lote 1 (2.743 fichas) ya necesitó 7 commits, y este lote habría exigido
unas 21 operaciones. En su lugar, un workflow one-shot de GitHub Actions
(`.github/workflows/indexation-lote2.yml`, solo en esta rama, repo
público sin coste de minutos) ejecutó el script sobre el checkout
completo, verificó conteos exactos y que el diff es solo la inserción de
la meta robots, commiteó con `GITHUB_TOKEN` y se borró a sí mismo en ese
mismo commit: no queda ningún workflow con permiso de escritura en el
repo. El commit inicial de la rama (script, datos, tests, este doc y el
workflow) es el que dispara el run; el commit del bot solo toca fichas.

## Verificación

- Dry-run previo: 11.932 físicas, 9.168 directorio, lista blanca 195,
  Rendimiento 970, objetivos 8.225, `noindex` previo 2.743 (lote 1),
  lote 3 protegido 769 con 0 `noindex`, sin problemas.
- Tras aplicar: segunda pasada con 0 cambios (idempotente), total
  `noindex` 10.968 = 8.225 directorio + 2.707 derivadas + 36 sin
  resolver; ninguna ficha de la lista blanca con `noindex`; canonical
  intacta en todas (comprobado por el script y por el diff línea a
  línea en el workflow).
- Ejemplos con `noindex`: `/artistas/0to8/`, `/artistas/zz-top/`.
  Ejemplos intactos: `/artistas/beyonce/`, `/artistas/bad-bunny/`
  (lista blanca) y las 769 del lote 3.

## Reversión y seguimiento

Revertir el PR restaura el estado anterior. Tras fusionar: comprobar en
Search Console que estas URL pasan a «Excluida por noindex» sin caída de
clics en home, hubs y lista blanca; Google puede tardar semanas en
recrawlear fichas sin demanda, así que no hay fecha exacta. Quedan
964 fichas indexables de artista (195 lista blanca + 769 lote 3) hasta
decidir el lote 3. No re-solicitar AdSense todavía.

**No fusionar sin decisión de David.**
