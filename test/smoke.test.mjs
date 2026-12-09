import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

test('קוד העורך נמצא בשורש הריפו ולא בתוך ZIP', () => {
  for (const p of ['index.html', 'js/main.js', 'js/importer.js', 'vendor/three/three.module.js'])
    assert.ok(existsSync(p), `חסר ${p}`);
  assert.ok(!readFileSync('.github/workflows/pages.yml', 'utf8').includes('REMOVED'));
});

test('הפונקציות הטהורות של importer.js נטענות ב-Node', async () => {
  const { toPlan, detectWalls, WALL_LAYER_RE } = await import('../js/importer.js');
  assert.equal(typeof toPlan, 'function');
  assert.equal(typeof detectWalls, 'function');
  assert.ok(WALL_LAYER_RE.test('A-WALL'));
});
