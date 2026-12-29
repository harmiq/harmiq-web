# Último lote de la lista blanca (31 fichas directory restantes)

Fecha: 29 de diciembre de 2026. Cierre del enriquecimiento de la lista blanca indexable tras los PR #6–#23.

Las 31 fichas `directory` que quedaban no eran solistas: eran bandas, dúos, DJs/productores, un compositor, una actriz y tres identidades dudosas. En vez de forzar una clasificación de persona sobre un grupo, este lote enriquece **20 fichas como perfil vocal del grupo**, centrado en la voz principal identificable (respuesta corta orientativa, rasgos, dos canciones con foco de escucha, FAQ visible + FAQPage, fuentes, Ko-fi discreto, sin rango exacto inventado):

Amaral (Eva Amaral, mezzosoprano), Bandalos Chinos (Goyo Degano, tenor), Buffalo Springfield (Stephen Stills, barítono, con Neil Young de contraste), Caifanes (Saúl Hernández, tenor), Chuy Lizárraga y su Banda Tierra Sinaloense (tenor), Coldplay (Chris Martin, barítono), Crystal Castles (Alice Glass, soprano), Estopa (David y José Muñoz, tenor), Juan Luis Guerra 440 (barítono ligero), Latin Mafia (Milton y Emilio de la Rosa, tenor), Maldita Nerea (Jorge Ruiz, tenor), Natos y Waor (barítono), Rata Blanca (Adrián Barilari, tenor), Sabaton (Joakim Brodén, barítono), Slaughter to Prevail (Alex Terrible, barítono grave con cautela gutural), Suicide Commando (Johan Van Roy, barítono con cautela por procesado), The Cheetah Girls (mezzosoprano, armonías), The Neighbourhood (Jesse Rutherford, tenor), Vetusta Morla (Pucho, tenor), Zezé Di Camargo & Luciano (primera voz tenor, segunda grave).

Etiquetas del directorio corregidas: Amaral tenor→mezzosoprano, Slaughter to Prevail tenor→barítono, Suicide Commando tenor→barítono, The Cheetah Girls tenor→mezzosoprano, Vetusta Morla barítono→tenor, Zezé Di Camargo & Luciano barítono→tenor (primera voz).

## Exclusiones documentadas (11, sin tocar)

- Identidad dudosa, no verificable: `marry` (96 imp., 3 clics), `carola`, `mimikry`.
- DJ/productores sin voz principal cantada identificable: `dj-isaac`, `james-hype`, `me7k`, `miguel-bastida`, `nico-moreno`, `romanceplanet`.
- Compositor, no voz solista principal: `hiroyuki-sawano`.
- Actriz sin carrera musical principal: `emma-watson`.

Estas 11 siguen en la lista blanca como `directory`; decisión pendiente para la revisión del 19 de enero de 2027: identificarlas, sacarlas de la lista blanca con `noindex,follow` o consolidarlas. Las 4 fichas `derived` compuestas tampoco se tocan en este lote.

## Conteos tras este lote

(ver conteos finales tras la limpieza de derived más abajo). Worker de karaoke desconectado sin tocar, AdSense sin volver a solicitar, sin servicios de pago.

## Limpieza de las 4 fichas `derived` (ampliación autorizada por David)

Las 4 excepciones derivadas que quedaban en la lista blanca salen de ella en este mismo PR. Motivo AdSense: son páginas compuestas o duplicadas sin identidad editorial propia, exactamente el tipo de pantalla generada/similar que motivó la denegación; mantenerlas indexables y en el sitemap contradice el corpus curado.

- `joey-montana-sebastian-yatra`, `sebastian-yatra-myke-towers`, `j-alvarez-sak-luke-dj-valdi`: compuestas de varios artistas, sin voz principal única. Se les añade `<meta name="robots" content="noindex,follow">`, se retiran sus 3 URL del sitemap y siguen accesibles desde búsqueda interna/analizador.
- `pablo-albor-n`: slug duplicado que ya redirige 301 a `/artistas/pablo-alboran/` (verificado en `_redirects`) y no estaba en el sitemap; solo se retira su entrada de la lista blanca.

Conteos finales tras la ampliación: lista blanca **201** (188 editorial-L2, 2 editorial-L1, 11 directory excluidas documentadas, 0 derived), sitemap **234 URL** (237 − 3 compuestas), `noindex` **11.730/11.932** (11.727 + 3 compuestas).
