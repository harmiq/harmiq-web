# Consentimiento europeo en Harmiq

Estado tras el PR2: banner propio con denegado por defecto. **No es una CMP
certificada por Google y no genera cadena TCF**, así que no basta por sí solo
para servir anuncios personalizados en el EEE, Reino Unido o Suiza.

## Qué hace el código

- `assets/js/consent.js` fija Consent Mode v2 en denegado
  (`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`)
  antes de cargar ninguna etiqueta de Google.
- Google Analytics solo se inyecta si la persona acepta **Analítica**.
- AdSense no se carga: `ADS_ENABLED = false` mientras el sitio no esté
  aprobado. Aceptar «Publicidad» guarda la preferencia, pero no activa
  anuncios.
- Aceptar, Rechazar y Configurar tienen la misma prominencia. La elección se
  guarda versionada (`harmiq_consent_v2`, con fecha) durante un año y puede
  cambiarse o retirarse desde «Preferencias de cookies» en el pie.
- Al rechazar o retirar se actualiza Consent Mode y se intentan borrar las
  cookies propias conocidas de Google (`_ga*`, `_gid`, `_gat*`, `_gcl_*`).
- La geolocalización por IP (ipapi.co / ip-api.com) y los comentarios de
  Disqus quedan condicionados; los embeds de YouTube/Spotify se cargan solo
  tras pulsar para cargarlos. El backend de Hugging Face solo se contacta al
  analizar audio, no al abrir la home.
- Las fichas de artistas (`/artistas/<slug>/`) no cargan GA ni AdSense; por
  eso no se editaron miles de fichas. El módulo se integra en la home,
  hubs, recursos, tipos de voz y páginas de confianza.

## Pendiente antes de monetizar con AdSense

1. Resolver la causa del rechazo (páginas similares/poco contenido) y la
   indexación. No volver a solicitar revisión todavía.
2. En la cuenta de AdSense de David: **Privacy & messaging → European
   regulations → Create/Manage → Create message**, seleccionar `harmiq.app`,
   idioma español, opción de tres botones si está disponible
   (Consent / Manage options / Do not consent), URL de privacidad
   `https://harmiq.app/politica-privacidad/` y guardar como borrador hasta
   que el sitio esté aprobado. No hacen falta credenciales en el repo.
3. Comprobar que el mensaje de Google y este banner no se duplican: cuando la
   CMP certificada esté publicada, decidir si sustituye al banner propio para
   publicidad y mantener este módulo solo para analítica/terceros, o migrar
   todo a la CMP.
4. Solo entonces poner `ADS_ENABLED = true`, revisar que no haya anuncios en
   páginas finas y probar aceptar/rechazar/retirar en producción.

## Fuentes oficiales consultadas (29-12-2026)

- Google, Consent Mode: https://developers.google.com/tag-platform/security/guides/consent/
- Google, conceptos y modo básico/avanzado: https://developers.google.com/tag-platform/security/concepts/consent-mode
- Google, CMP certificada para anuncios personalizados en EEE/UK/Suiza: https://support.google.com/admob/answer/13554116?hl=en-GB
- Google AdSense, crear mensaje de normativa europea: https://support.google.com/adsense/answer/10960768
- AEPD, Guía sobre el uso de las cookies (mayo 2024): https://www.aepd.es/guias/guia-cookies.pdf

Esto es una implementación técnica prudente, no asesoramiento jurídico ni
garantía de cumplimiento total.
