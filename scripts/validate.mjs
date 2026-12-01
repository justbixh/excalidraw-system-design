// Checks dist/system-design.excalidrawlib is a well-formed library and matches the generator.
// Run: npm run validate   (exits non-zero on the first problem)
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { OUT, build, serialize } from './generate.mjs';

const raw = readFileSync(OUT, 'utf8');
assert.equal(raw, serialize(build()), 'dist file is stale: run `npm run build` and commit the result');

const lib = JSON.parse(raw);
assert.equal(lib.type, 'excalidrawlib');
assert.equal(lib.version, 2);
assert.ok(Array.isArray(lib.libraryItems) && lib.libraryItems.length > 0, 'libraryItems must be a non-empty array');
assert.equal(lib.files, undefined, 'no embedded files/images allowed');

const SHAPES = new Set(['rectangle', 'ellipse', 'diamond', 'line', 'arrow', 'text']);
const finite = (v) => typeof v === 'number' && Number.isFinite(v);
const ids = new Set();
const names = new Set();
let count = 0;

for (const item of lib.libraryItems) {
  const where = `item "${item.name}"`;
  assert.ok(typeof item.name === 'string' && item.name.trim(), `${where}: missing name`);
  assert.ok(!names.has(item.name), `${where}: duplicate name`);
  assert.ok(item.name.includes(' | '), `${where}: no search keywords, add its name to scripts/keywords.mjs (Excalidraw search only matches the item name)`);
  names.add(item.name);
  assert.ok(typeof item.id === 'string' && !ids.has(item.id), `${where}: missing or duplicate id`);
  ids.add(item.id);
  assert.ok(['published', 'unpublished'].includes(item.status), `${where}: bad status`);
  assert.ok(finite(item.created), `${where}: bad created`);
  assert.ok(Array.isArray(item.elements) && item.elements.length > 0, `${where}: no elements`);

  // The outermost group (last in groupIds) must be shared by every element.
  const group = item.elements[0].groupIds?.at(-1);
  assert.ok(group, `${where}: elements must be grouped`);
  // Ids only need to be unique within an item; Excalidraw assigns fresh ids when an icon is placed.
  const elementIds = new Set();

  for (const el of item.elements) {
    const at = `${where} element ${el.id} (${el.type})`;
    assert.ok(SHAPES.has(el.type), `${at}: type not allowed (primitives only, no images or frames)`);
    assert.ok(typeof el.id === 'string' && !elementIds.has(el.id), `${at}: missing or duplicate id`);
    elementIds.add(el.id);
    count++;
    assert.ok(el.groupIds.includes(group), `${at}: not in the item's group, would not drag as one unit`);
    for (const k of ['x', 'y', 'width', 'height', 'angle', 'strokeWidth', 'roughness', 'opacity', 'seed', 'versionNonce', 'version']) {
      assert.ok(finite(el[k]), `${at}: ${k} must be a finite number`);
    }
    assert.ok(el.width >= 0 && el.height >= 0, `${at}: negative size`);
    assert.ok(el.strokeWidth >= 2, `${at}: strokeWidth below 2 looks faint next to the outlines`);
    for (const k of ['strokeColor', 'backgroundColor', 'fillStyle', 'strokeStyle']) {
      assert.equal(typeof el[k], 'string', `${at}: ${k} must be a string`);
    }
    assert.equal(el.isDeleted, false, `${at}: deleted element`);
    assert.equal(el.link, null, `${at}: links not allowed`);

    if (el.type === 'line' || el.type === 'arrow') {
      assert.ok(Array.isArray(el.points) && el.points.length >= 2, `${at}: needs >= 2 points`);
      assert.deepEqual(el.points[0], [0, 0], `${at}: first point must be [0,0]`);
      assert.ok(el.points.every((p) => p.length === 2 && p.every(finite)), `${at}: bad point`);
    }
    if (el.type === 'text') {
      assert.ok(typeof el.text === 'string' && el.text.length > 0, `${at}: empty text`);
      assert.ok(finite(el.fontSize) && el.fontSize > 0 && finite(el.fontFamily), `${at}: bad font`);
    }
  }
}

console.log(`OK: ${lib.libraryItems.length} icons, ${count} elements`);
