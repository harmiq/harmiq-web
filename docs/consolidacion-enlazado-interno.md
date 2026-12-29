# Consolidación: enlazado interno curado (2026-12-29)

Enlazado estático (HTML, sin JS) desde home, los 6 hubs de tipo de voz y el
directorio hacia fichas editoriales de la lista blanca
(`data/indexable-artists.json`), por tipo de voz y demanda en Search Console.
No se enlaza ninguna ficha `noindex` ni ninguna derivada compuesta, y no se
tocan las miles de fichas del corpus.

## Qué se añadió

- **Home**: sección «Perfiles vocales más consultados» (8 fichas de mayor
  demanda) y mosaico corregido: Rosalía (`noindex`, fuera de la lista blanca)
  se sustituye por Olivia Rodrigo.
- **Hubs soprano / mezzosoprano / tenor / barítono**: 8 fichas editoriales
  del propio tipo en cada uno. En mezzosoprano se sustituye el enlace a
  Amy Winehouse (`noindex`) por Doja Cat; en barítono, David Bowie
  (`noindex`) por Mick Jagger.
- **Hubs contralto / bajo**: Harmiq aún no tiene fichas editoriales revisadas
  de contralto ni de bajo en el corpus indexable. En lugar de atribuir una
  clasificación no verificada a fichas de directorio, se enlazan perfiles
  editoriales vecinos (mezzosoprano / barítono) identificados como tales.
  Pendiente editorial: enriquecer al menos 2–3 contraltos y bajos reales
  antes de enlazarlos como ejemplos del tipo.
- **Directorio**: sección estática «Perfiles editoriales destacados»
  (12 fichas) y enlaces a las 6 guías de tipo de voz, visibles sin JS.
  El buscador interno sigue pudiendo llegar a todo el corpus accesible,
  incluidas fichas `noindex`, como hasta ahora.

Todos los destinos se verificaron contra `main`: existen, no llevan
`noindex`, su canonical coincide con la URL enlazada y no hay duplicados
dentro de cada página.

## Las 4 excepciones derivadas de la lista blanca

No se enlaza ninguna desde la consolidación. Propuesta, sin borrar ni
redirigir nada en este PR:

1. **`pablo-albor-n`** (12 impresiones / 1 clic): ya redirige 301 a
   `/artistas/pablo-alboran/`, que también está en la lista blanca y es su
   canonical. Es un duplicado de slug, no una ficha compuesta. En el próximo
   mantenimiento de la lista blanca puede retirarse esta entrada (195 → 194)
   sin tocar la redirección ni la ficha destino.
2. **`joey-montana-sebastian-yatra`** (21 impresiones / 0 clics): compuesta
   con demanda pero sin clics. Las fichas individuales de Joey Montana y
   Sebastian Yatra no están en la lista blanca. Mantener indexable sin
   enlazado interno y reevaluar el 2027-01-19: si sigue sin clics, pasar a
   `noindex,follow`; si gana demanda, enriquecer primero las fichas
   individuales y decidir entonces (una redirección a un solo artista
   perdería la mitad de la intención).
3. **`sebastian-yatra-myke-towers`** (3 impresiones / 1 clic) y
   **`j-alvarez-sak-luke-dj-valdi`** (1 impresión / 1 clic): clics reales
   pero volumen mínimo. Mantener sin enlazado interno y reevaluar el
   2027-01-19 con datos nuevos antes de consolidar o pasar a `noindex`.

## Fuera de alcance

Sin cambios en el Worker de karaoke (desconectado), AdSense (desactivado
hasta aprobación y CMP certificado), sitemap, lista blanca ni fichas.
