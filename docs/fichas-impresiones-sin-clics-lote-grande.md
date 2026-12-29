# Fichas con impresiones sin clics, lote grande (2026-12-29)

Todas las fichas de la lista blanca individuales aptas con ≥20 impresiones y 0 clics en Search Console (export 16 meses, 2026-03-19 a 2026-12-27) que aún no estaban enriquecidas, en un solo PR a petición de David para minimizar tarjetas de permiso y dejar el corpus preparado para el recrawl de Google. Estándar de los PR #9–#12: respuesta orientativa, rasgos únicos, dos canciones con foco de escucha, FAQ visible con schema coincidente, fuentes, Ko-fi discreto en footer, sin rango exacto inventado.

## Fichas enriquecidas a nivel editorial 2 (46)

- Frank Ocean (49 impresiones, 0 clics) → tenor ligero con falsete expresivo
- Fiona Apple (46 impresiones, 0 clics) → contralto oscura y percusiva
- Bryan Adams (42 impresiones, 0 clics) → tenor rockero rasposo
- Shania Twain (40 impresiones, 0 clics) → mezzosoprano country-pop cálida
- Maluma (38 impresiones, 0 clics) → tenor ligero urbano
- Lil Peep (38 impresiones, 0 clics) → barítono juvenil emo-trap
- Alejandro Sanz (38 impresiones, 0 clics) → tenor ligero rasposo y flamenco-pop
- Alberto Vázquez (38 impresiones, 0 clics) → tenor ligero de balada y rock and roll
- Valentín Elizalde (36 impresiones, 0 clics) → barítono de banda y norteño
- Halsey (36 impresiones, 0 clics) → mezzosoprano pop alternativa
- Bebe Rexha (36 impresiones, 0 clics) → mezzosoprano pop potente
- Manoella Torres (35 impresiones, 0 clics) → mezzosoprano dramática de balada
- Paul Anka (34 impresiones, 0 clics) → barítono ligero
- Marta Sánchez (33 impresiones, 0 clics) → mezzosoprano lírica pop
- Lupillo Rivera (33 impresiones, 0 clics) → tenor ligero regional
- Bruce Springsteen (33 impresiones, 0 clics) → barítono áspero de rock
- Donna Summer (31 impresiones, 0 clics) → mezzosoprano disco-soul
- Sophie Ellis-Bextor (30 impresiones, 0 clics) → mezzosoprano ligera pop
- Erykah Badu (30 impresiones, 0 clics) → contralto neo-soul
- Jason Derulo (29 impresiones, 0 clics) → tenor ligero pop-R&B
- Ed Maverick (29 impresiones, 0 clics) → barítono ligero indie
- DannyLux (29 impresiones, 0 clics) → tenor ligero sierreño
- Nicky Jam (28 impresiones, 0 clics) → tenor ligero urbano
- Katy Perry (28 impresiones, 0 clics) → mezzosoprano pop
- Cardi B (28 impresiones, 0 clics) → mezzosoprano orientativa de rap y pop urbano
- Conan Gray (27 impresiones, 0 clics) → tenor ligero de pop indie
- Don Omar (26 impresiones, 0 clics) → tenor orientativo de reguetón y pop latino
- Floor Jansen (25 impresiones, 0 clics) → soprano lírica/dramática de metal sinfónico
- Ava Max (25 impresiones, 0 clics) → mezzosoprano pop orientativa
- Sara Bareilles (24 impresiones, 0 clics) → mezzosoprano pop y teatral
- Nessa Barrett (24 impresiones, 0 clics) → mezzosoprano orientativa de pop alternativo
- Mitski (24 impresiones, 0 clics) → mezzosoprano indie orientativa
- Megan Thee Stallion (23 impresiones, 0 clics) → contralto orientativa de rap
- Kanye West (23 impresiones, 0 clics) → barítono orientativo de rap, a menudo procesado
- James Blunt (23 impresiones, 0 clics) → tenor ligero pop
- Hikaru Utada (23 impresiones, 0 clics) → mezzosoprano orientativa de J-pop y R&B
- Frankie Ruiz (23 impresiones, 0 clics) → tenor ligero y juvenil de salsa romántica
- Diego Torres (23 impresiones, 0 clics) → tenor pop cálido y ligero
- Shawn Mendes (22 impresiones, 0 clics) → tenor pop ligero con falsete frecuente
- Ana Gabriel (22 impresiones, 0 clics) → contralto o mezzosoprano grave con mucho peso
- Alessia Cara (22 impresiones, 0 clics) → mezzosoprano grave de pop y R&B
- Alan Jackson (21 impresiones, 0 clics) → barítono country tradicional
- Rauw Alejandro (20 impresiones, 0 clics) → tenor ligero urbano muy apoyado en la producción
- Marilyn Manson (20 impresiones, 0 clics) → barítono teatral de rock industrial
- j-hope (20 impresiones, 0 clics) → barítono ligero de rap melódico
- Álvaro Soler (20 impresiones, 0 clics) → tenor pop ligero y claro

## Exclusiones documentadas

Bandas (Coldplay, Chuy Lizárraga y su Banda Tierra Sinaloense, Sabaton), actriz sin carrera musical principal verificable (Emma Watson) y la excepción derivada compuesta `joey-montana-sebastian-yatra`. Bad Bunny, Adele, Doja Cat, Avril Lavigne y Edwin Luna ya eran editoriales.

## Corrección de clase en la lista blanca

Las 20 fichas top-demanda de los PR #10–#11 ya estaban enriquecidas editorialmente pero seguían con clase `directory` en `data/indexable-artists.json`; se corrige solo su clase a `editorial-L2`, sin tocar su contenido.

## Conteos

- Lista blanca indexable: 205 fichas (sin cambio).
- Editorial-L2: 102 → 168 (46 nuevas + 20 correcciones de clase); editorial-L1: 2.
- Quedan 31 fichas `directory` y 4 `derived` en la lista blanca, todas con <20 impresiones o sin demanda suficiente.
- Sitemap curado: 237 URL (sin cambio).
- Fichas con `noindex,follow`: 11.727 de 11.932 (sin cambio).
