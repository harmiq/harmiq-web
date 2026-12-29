#!/usr/bin/env node
// Aplica la política de indexación de Harmiq por lotes, de forma idempotente.
//
// Fuentes de verdad:
// - data/indexable-artists.json: lista blanca de artistas indexables aprobada
//   por David el 2026-12-29 (194 en el lote 1; 195 desde el PR #12, que añade
//   Beyoncé enriquecida a nivel 2): editorial nivel 1/2 + fichas con
//   >=20 impresiones o >=1 clic en Search Console, periodo 2026-03-19 a
//   2026-12-27.
// - data/search-console-performance-artists.json: 970 fichas con fila en el
//   informe Rendimiento (top 1.000 páginas) del mismo periodo.
//
// Uso:
//   node scripts/apply-indexation.mjs --batch derived-unresolved           (dry-run)
//   node scripts/apply-indexation.mjs --batch directory-no-performance --apply
//   node scripts/apply-indexation.mjs --batch directory-no-performance --check
//
// Lotes:
// - "derived-unresolved" (lote 1, PR #8): derivadas/compuestas y sin resolver
//   fuera de la lista blanca (2.743 fichas).
// - "directory-no-performance" (lote 2, PR #13): fichas de directorio SIN
//   fila en Rendimiento y fuera de la lista blanca (8.225 fichas).
// - "directory-performance" (lote 3): fichas de directorio CON fila en
//   Rendimiento pero fuera de la lista blanca (769 fichas con impresiones
//   sin clics ni umbral). Tras el lote 3 solo quedan indexables las 195
//   fichas de la lista blanca; total noindex 11.737 de 11.932.
//
// En ambos casos se inserta <meta name="robots" content="noindex,follow">.
// Las fichas siguen accesibles desde el buscador interno y el analizador;
// no se toca contenido, canonical, sitemap ni robots.txt. Google debe poder
// rastrearlas para ver la directiva, por eso no se bloquean en robots.txt.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROBOTS_META = '<meta name="robots" content="noindex,follow">';
const ROBOTS_RE = /<meta\s+[^>]*name=["']robots["'][^>]*>/gi;

export function countRobotsMeta(html) {
  return (html.match(ROBOTS_RE) || []).length;
}

export function hasNoindex(html) {
  const tags = html.match(ROBOTS_RE) || [];
  return tags.some((t) => /noindex/i.test(t));
}

// Inserta o normaliza la meta robots. Idempotente: aplicarlo dos veces
// produce exactamente el mismo HTML y una sola meta robots.
export function withNoindex(html) {
  const without = html.replace(ROBOTS_RE, '');
  const charset = without.match(/<meta\s+charset=["'][^"']*["']\s*\/?>/i);
  if (charset) {
    const at = charset.index + charset[0].length;
    return without.slice(0, at) + ROBOTS_META + without.slice(at);
  }
  const head = without.match(/<head[^>]*>/i);
  if (head) {
    const at = head.index + head[0].length;
    return without.slice(0, at) + ROBOTS_META + without.slice(at);
  }
  throw new Error('Sin <head> donde insertar la meta robots');
}

export function withoutNoindex(html) {
  return html.replace(ROBOTS_RE, '');
}

export function canonicalOf(html) {
  const m = html.match(/<link\s+[^>]*rel=["']canonical["'][^>]*>/i);
  if (!m) return null;
  const href = m[0].match(/href=["']([^"']*)["']/i);
  return href ? href[1] : null;
}

const LEGACY_MARKERS = ['Perfil Vocal V5', 'Bio-Hacking Vocal', 'Vocal Bio-Hacking Kit', 'Perfil Biomecánico'];
const GENERIC_MARKERS = ['Análisis vocal avanzado en desarrollo.', 'Top Hit 1', 'Top Hit 2', 'Artista Especial', 'artista-especial-'];
const SEPARATORS = ['-x-', '-feat-', '-ft-', '-with-'];

// Misma clasificación estructural usada en la auditoría de corpus
// (docs/artist-corpus-audit-2026-09-23.md): directorio exacto, editorial,
// derivada/compuesta o sin resolver.
export function classifySlug(slug, { directory, editorial, html }) {
  if (editorial[slug]) return 'editorial-L' + editorial[slug].level;
  if (directory.has(slug)) return 'directory';
  const titleMatch = html.match(/<title[^>]*>(.*?)<\/title>/is);
  const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '') : '';
  const generic = GENERIC_MARKERS.filter((x) => html.includes(x));
  const legacy = LEGACY_MARKERS.filter((x) => html.includes(x));
  const parts = slug.split('-');
  const hasPrefix = parts.some((_, i) => i > 0 && directory.has(parts.slice(0, i).join('-')));
  const derived = hasPrefix || SEPARATORS.some((x) => slug.includes(x)) || title.includes(';');
  if (generic.length) {
    if (generic.includes('Análisis vocal avanzado en desarrollo.')) return 'generic-unfinished';
    if (title.includes(';')) return 'generic-multientity';
    return 'generic-other';
  }
  if (legacy.length && derived) return 'legacy-derived';
  if (legacy.length) return 'legacy';
  if (derived) return 'derived';
  return 'unresolved';
}

export const BATCHES = ['derived-unresolved', 'directory-no-performance', 'directory-performance'];

// Objetivo de un lote: nunca una ficha de la lista blanca. En el lote 2,
// además, nunca una ficha con fila en Rendimiento (esas 769 de directorio
// fuera de la lista blanca son el lote 3) ni una derivada/sin resolver
// (ya tratadas en el lote 1) ni una editorial.
export function isBatchTarget(batch, cls, slug, { keep, performance }) {
  if (keep.has(slug)) return false;
  if (batch === 'derived-unresolved') return cls === 'derived' || cls === 'unresolved';
  if (batch === 'directory-no-performance') return cls === 'directory' && !performance.has(slug);
  if (batch === 'directory-performance') return cls === 'directory' && performance.has(slug);
  return false;
}

function main() {
  const args = process.argv.slice(2);
  const batch = args[args.indexOf('--batch') + 1];
  const apply = args.includes('--apply');
  const check = args.includes('--check');
  const rootArg = args.indexOf('--root');
  const root = rootArg >= 0 ? args[rootArg + 1] : join(dirname(fileURLToPath(import.meta.url)), '..');
  if (!BATCHES.includes(batch)) {
    console.error('Lote no soportado todavía:', batch);
    process.exit(2);
  }
  const wlArg = args.indexOf('--whitelist');
  const whitelist = JSON.parse(readFileSync(wlArg >= 0 ? args[wlArg + 1] : join(root, 'data/indexable-artists.json'), 'utf8'));
  const keep = new Set(whitelist.artists.map((a) => a.slug));
  let performance = new Set();
  if (batch.startsWith('directory-')) {
    const perfArg = args.indexOf('--performance');
    const perfData = JSON.parse(readFileSync(
      perfArg >= 0 ? args[perfArg + 1] : join(root, 'data/search-console-performance-artists.json'), 'utf8'));
    performance = new Set(perfData.artists.map((a) => a.slug));
  }
  const directory = new Set(JSON.parse(readFileSync(join(root, 'artistas/index.json'), 'utf8')).map((x) => x.s));
  const editorial = JSON.parse(readFileSync(join(root, 'artistas/editorial-profiles.json'), 'utf8')).artists;
  const slugs = readdirSync(join(root, 'artistas'), { withFileTypes: true })
    .filter((d) => d.isDirectory() && existsSync(join(root, 'artistas', d.name, 'index.html')))
    .map((d) => d.name)
    .sort();

  const counts = {};
  const classBySlug = new Map();
  const noindexByClassBefore = {};
  let noindexBefore = 0;
  let protectedDirectoryWithPerformance = 0;
  let protectedDirectoryWithPerformanceNoindex = 0;
  let targets = 0, alreadyOk = 0, wouldChange = 0, changed = 0;
  const problems = [];
  const examples = [];
  for (const slug of slugs) {
    const path = join(root, 'artistas', slug, 'index.html');
    const html = readFileSync(path, 'utf8');
    const cls = classifySlug(slug, { directory, editorial, html });
    counts[cls] = (counts[cls] || 0) + 1;
    classBySlug.set(slug, cls);
    if (hasNoindex(html)) {
      noindexBefore++;
      noindexByClassBefore[cls] = (noindexByClassBefore[cls] || 0) + 1;
    }
    if (cls === 'directory' && performance.has(slug) && !keep.has(slug)) {
      protectedDirectoryWithPerformance++;
      if (hasNoindex(html)) protectedDirectoryWithPerformanceNoindex++;
    }
    if (keep.has(slug)) {
      if (hasNoindex(html)) problems.push(`lista blanca con noindex: ${slug}`);
      continue;
    }
    if (!isBatchTarget(batch, cls, slug, { keep, performance })) continue;
    targets++;
    if (countRobotsMeta(html) > 1) problems.push(`meta robots duplicada: ${slug}`);
    const next = withNoindex(html);
    if (canonicalOf(next) !== canonicalOf(html)) problems.push(`canonical alterada: ${slug}`);
    if (next === html) { alreadyOk++; continue; }
    if (examples.length < 5) examples.push(slug);
    if (apply) { writeFileSync(path, next); changed++; } else { wouldChange++; }
  }
  // Ninguna URL del sitemap puede ser objetivo del lote.
  const sitemapPath = join(root, 'sitemap.xml');
  if (existsSync(sitemapPath)) {
    const sitemap = readFileSync(sitemapPath, 'utf8');
    for (const slug of slugs) {
      if (isBatchTarget(batch, classBySlug.get(slug), slug, { keep, performance })
          && sitemap.includes(`/artistas/${slug}/`)) {
        problems.push(`objetivo del lote en sitemap: ${slug}`);
      }
    }
  }
  console.log(JSON.stringify({
    batch, mode: apply ? 'apply' : check ? 'check' : 'dry-run',
    physical: slugs.length, counts, whitelist: keep.size,
    performance: performance.size,
    targets, alreadyOk, wouldChange, changed, examples,
    noindexBefore, noindexByClassBefore,
    protectedDirectoryWithPerformance,
    protectedDirectoryWithPerformanceNoindex,
    problems,
  }, null, 1));
  if (problems.length) process.exit(1);
  if (check && wouldChange > 0) process.exit(1);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
