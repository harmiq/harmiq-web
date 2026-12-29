import { test } from 'node:test';
import assert from 'node:assert/strict';
import { withNoindex, withoutNoindex, countRobotsMeta, hasNoindex, canonicalOf, classifySlug } from './apply-indexation.mjs';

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
