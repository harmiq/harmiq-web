#!/usr/bin/env node
// Añade un fallback gráfico (placeholder de Harmiq) a la foto principal
// (.artist-img) de las fichas de artista que aún no lo tienen, para que
// ninguna ficha muestre imagen rota si la foto externa/local falla
// (URLs i.scdn.co muertas, /assets/img/<slug>.webp inexistentes, etc.).
//
// - Idempotente: una segunda pasada no cambia ningún archivo.
// - No toca canonical, robots/noindex, sitemap ni contenido editorial:
//   solo inserta el atributo onerror en la etiqueta <img class="artist-img">.
// - Las fichas que ya usan el placeholder (con script de Wikipedia) no se tocan.
//
// Uso: node scripts/fix-artist-photo-fallback.mjs [--dry-run]
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const artistasDir = join(root, 'artistas');
const dryRun = process.argv.includes('--dry-run');
const PLACEHOLDER = '/assets/img/vocal_placeholder.svg';

const imgRe = /<img\b[^>]*class="artist-img"[^>]*>/i;
const srcRe = /src="([^"]*)"/;
const altRe = /alt="([^"]*)"/;

let total = 0;
const counts = { placeholder: 0, con_onerror: 0, corregidas: 0, sin_img: 0 };
const byKind = {};

for (const slug of readdirSync(artistasDir).sort()) {
  const file = join(artistasDir, slug, 'index.html');
  if (!existsSync(file)) continue;
  total++;
  const html = readFileSync(file, 'utf8');
  // Foto principal: .artist-img; en 4 fichas enriquecidas es el primer <img> sin esa clase.
  const m = html.match(imgRe) || html.match(/<img\b[^>]*>/i);
  if (!m) { counts.sin_img++; continue; }
  const tag = m[0];
  const src = (tag.match(srcRe) || [])[1] || '';
  if (src.includes('vocal_placeholder')) { counts.placeholder++; continue; }
  if (tag.includes('onerror')) { counts.con_onerror++; continue; }

  const kind = src.includes('i.scdn.co') ? 'scdn'
    : src.includes('mzstatic') ? 'mzstatic'
    : src.includes('wikimedia') ? 'wikimedia'
    : src.startsWith('/assets/img/') ? 'local'
    : 'otra';
  byKind[kind] = (byKind[kind] || 0) + 1;

  const alt = (tag.match(altRe) || [])[1] || slug;
  const safeAlt = alt.replace(/'/g, '’').replace(/"/g, '');
  const onerror = ` onerror="this.onerror=null;this.src='${PLACEHOLDER}';this.alt='Marcador gráfico de Harmiq para el perfil de ${safeAlt}'"`;
  const newTag = tag.replace(/\s*\/?>$/, `${onerror}>`);
  if (!dryRun) writeFileSync(file, html.replace(tag, newTag));
  counts.corregidas++;
}

console.log(JSON.stringify({ total, ...counts, byKind, dryRun }, null, 2));
