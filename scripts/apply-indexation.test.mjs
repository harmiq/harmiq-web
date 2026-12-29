import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withNoindex, withoutNoindex, countRobotsMeta, hasNoindex, canonicalOf, classifySlug, isBatchTarget } from './apply-indexation.mjs';

const FICHA = '<!DOCTYPE html>\n<html lang="es"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>X</title><link rel="canonical" href="https://harmiq.app/artistas/x/"></head><body><h1>X</h1></body></html>';

test('inserta una sola meta robots noindex,follow', () => {
  const out = withNoindex(FICHA);
  assert.equal(countRobotsMeta(out), 1);
  assert.ok(hasNoindex(out));
  assert.ok(out.includes('<meta name="robots" content="noindex,follow">'));
});

test('es idempotente', () => {
  assert.equal(withNoindex(withNoindex(FICHA)), withNoindex(FICHA));
});

test('normaliza una meta robots previa sin duplicar', () => {
  const prev = FICHA.replace('<title>', '<meta name="robots" content="index,follow"><title>');
  const out = withNoindex(prev);
  assert.equal(countRobotsMeta(out), 1);
  assert.ok(hasNoindex(out));
});

test('no altera canonical ni contenido', () => {
  const out = withNoindex(FICHA);
  assert.equal(canonicalOf(out), 'https://harmiq.app/artistas/x/');
  assert.equal(withoutNoindex(out), FICHA);
});

test('clasifica derivada, directorio, editorial y sin resolver', () => {
  const ctx = {
    directory: new Set(['bad-bunny', 'ozuna']),
    editorial: { 'bad-bunny': { level: 1 } },
    html: '<html><head><title>Ozuna; Danny Ocean</title></head></html>',
  };
  assert.equal(classifySlug('bad-bunny', ctx), 'editorial-L1');
  assert.equal(classifySlug('ozuna', ctx), 'directory');
  assert.equal(classifySlug('ozuna-danny-ocean', ctx), 'derived');
  assert.equal(classifySlug('artista-desconocido', { ...ctx, html: '<title>Artista Desconocido</title>' }), 'unresolved');
});


test('lote 2: solo directorio sin fila en Rendimiento y fuera de lista blanca', () => {
  const ctx = {
    keep: new Set(['beyonce', 'bad-bunny', 'editorial-sin-demanda']),
    performance: new Set(['bad-bunny', 'directorio-con-impresiones', 'derivada-con-demanda']),
  };
  const lote2 = (cls, slug) => isBatchTarget('directory-no-performance', cls, slug, ctx);
  assert.equal(lote2('directory', 'directorio-sin-demanda'), true);
  // Lote 3: directorio con impresiones pero sin clics/umbral, no tocar.
  assert.equal(lote2('directory', 'directorio-con-impresiones'), false);
  // Lista blanca intacta, incluida Beyoncé y editoriales sin demanda.
  assert.equal(lote2('editorial-L2', 'beyonce'), false);
  assert.equal(lote2('directory', 'editorial-sin-demanda'), false);
  // Derivadas/sin resolver ya fueron el lote 1; editoriales nunca.
  assert.equal(lote2('derived', 'derivada-sin-demanda'), false);
  assert.equal(lote2('unresolved', 'sin-resolver'), false);
  assert.equal(lote2('editorial-L2', 'otra-editorial'), false);
});

test('lote 1 sigue siendo derivadas/sin resolver fuera de lista blanca', () => {
  const ctx = { keep: new Set(['derivada-en-lista-blanca']), performance: new Set() };
  const lote1 = (cls, slug) => isBatchTarget('derived-unresolved', cls, slug, ctx);
  assert.equal(lote1('derived', 'derivada-x'), true);
  assert.equal(lote1('unresolved', 'sin-resolver'), true);
  assert.equal(lote1('derived', 'derivada-en-lista-blanca'), false);
  assert.equal(lote1('directory', 'directorio-sin-demanda'), false);
});

test('lote 3: solo directorio con fila en Rendimiento y fuera de lista blanca', () => {
  const ctx = {
    keep: new Set(['beyonce', 'directorio-con-clics']),
    performance: new Set(['directorio-con-impresiones', 'directorio-con-clics', 'derivada-con-demanda']),
  };
  const lote3 = (cls, slug) => isBatchTarget('directory-performance', cls, slug, ctx);
  assert.equal(lote3('directory', 'directorio-con-impresiones'), true);
  assert.equal(lote3('directory', 'directorio-sin-demanda'), false);
  assert.equal(lote3('directory', 'directorio-con-clics'), false);
  assert.equal(lote3('editorial-L2', 'beyonce'), false);
  assert.equal(lote3('derived', 'derivada-con-demanda'), false);
  assert.equal(lote3('unresolved', 'sin-resolver'), false);
});
