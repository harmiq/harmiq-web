# Indexación — lote 1 (derivadas y sin resolver)

Fecha: 2026-12-29. Corpus recomendado de **194 artistas** aprobado por David.

## Qué hace este lote

- `data/indexable-artists.json`: lista blanca de 194 fichas (editorial nivel 1/2
  más fichas con ≥20 impresiones o ≥1 clic en Search Console, datos
  2026-03-19 → 2026-12-27). Conserva los 146 clics de artista observados.
- `scripts/apply-indexation.mjs`: aplica la política por lotes de forma
  idempotente (`--dry-run` por defecto, `--apply`, `--check`), con tests en
  `scripts/apply-indexation.test.mjs` (`node --test scripts/apply-indexation.test.mjs`).
- **2.743 fichas** derivadas/compuestas (2.707) y sin resolver (36) fuera de la
  lista blanca reciben `<meta name="robots" content="noindex,follow">`.

## Excepciones respetadas

Cuatro derivadas están en la lista blanca por demanda y **no** reciben
`noindex` en este lote; se revisarán/consolidarán en el lote 4:
`joey-montana-sebastian-yatra` (21 impresiones), `pablo-albor-n`
(12 impresiones, 1 clic), `sebastian-yatra-myke-towers` (3, 1) y
`j-alvarez-sak-luke-dj-valdi` (1, 1).

## Qué no cambia

- Las fichas siguen accesibles desde el buscador interno y el analizador;
  `noindex` solo pide a los buscadores que no las muestren.
- Sin cambios de contenido editorial, canonical, `sitemap.xml` (ninguna URL
  del lote está en el sitemap; se regenerará en lotes posteriores) ni
  `robots.txt` (Google debe rastrear las fichas para ver la directiva).
- Sin Worker/Functions ni servicios de pago: meta robots estática en HTML.
- Beyoncé (editorial nivel 3, fuera de lista blanca) no entra en este lote;
  queda para enriquecer a nivel 2 o pasar a `noindex` en un lote posterior.

## Verificación

- Clasificación replicada: 11.932 fichas físicas = 9.168 directorio +
  16 editorial nivel 1/2 + 1 nivel 3 + 2.711 derivadas + 36 sin resolver.
- Antes: 0 fichas con meta robots. Después: 2.743 con exactamente una
  `noindex,follow`; ninguna de las 194 de la lista blanca tocada.
- Diff por ficha: solo la inserción de la meta; canonical intacta.
- Segunda ejecución del script: 0 cambios (idempotente).

## Reversión y seguimiento

Revertir el PR restaura el estado anterior. Tras fusionar, esperar 2–4
semanas y comprobar en Search Console que estas URL pasan a «Excluida por
noindex» sin caída de clics en home, hubs y lista blanca antes del lote 2
(directorio sin demanda). No re-solicitar AdSense todavía.
