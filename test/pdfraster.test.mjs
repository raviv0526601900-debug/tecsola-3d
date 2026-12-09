import { test } from 'node:test';
import assert from 'node:assert/strict';
import { binarize, detectLines } from '../js/pdfraster.js';

// עוזר: בד לבן עם מסגרת שחורה מלאה בעובי t
function frame(w, h, t) {
  const g = new Uint8Array(w * h).fill(255);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (y < t || y >= h - t || x < t || x >= w - t) g[y * w + x] = 0;
    }
  }
  return g;
}

test('binarize הופך דיו שחור ל-1 ורקע לבן ל-0', () => {
  const bin = binarize(frame(200, 160, 8), 200, 160);
  assert.equal(bin[0 * 200 + 0], 1);
  assert.equal(bin[80 * 200 + 100], 0);
});

test('detectLines מחזיר את שני קצוות כל דופן של מסגרת', () => {
  const { segs, skewed } = detectLines(binarize(frame(400, 300, 10), 400, 300), 400, 300);
  assert.equal(skewed, false);
  // ארבע דפנות × שני קצוות
  assert.ok(segs.length >= 8, `התקבלו ${segs.length} קטעים`);
  for (const s of segs) assert.equal(s[0], 'סריקה');
});

test('detectLines → detectWalls מחזיר עובי קיר נכון', async () => {
  const { detectWalls } = await import('../js/importer.js');
  const { segs } = detectLines(binarize(frame(400, 300, 10), 400, 300), 400, 300);
  // 1 פיקסל = 1 ס"מ בבדיקה: קיר בעובי 10
  const walls = detectWalls(segs.map((s) => [s[0], s[1], s[2], s[3], s[4]]), { single: false });
  assert.ok(walls.length >= 4);
  for (const w of walls) assert.ok(Math.abs(w.t - 10) <= 2, `עובי ${w.t}`);
});

test('detectLines מדווח skewed על רעש מפוזר', () => {
  const noise = new Uint8Array(200 * 200);
  for (let i = 0; i < noise.length; i += 7) noise[i] = 1;
  const { segs, skewed } = detectLines(noise, 200, 200);
  assert.equal(skewed, true);
  assert.equal(segs.length, 0);
});

test('detectLines מסנן קווים קצרים מ-minLen', () => {
  // ריבוע 10×10 → אין קטעים
  const bin = new Uint8Array(100 * 100);
  for (let y = 20; y < 30; y++) for (let x = 20; x < 30; x++) bin[y * 100 + x] = 1;
  assert.deepEqual(detectLines(bin, 100, 100).segs, []);
});

test('detectLines מגשר על פער של פיקסל-שניים בתוך קו', () => {
  // קו בעובי פיקסל עם חור של 2 פיקסלים → קטע אחד
  const bin = new Uint8Array(200 * 100);
  for (let x = 10; x < 160; x++) bin[50 * 200 + x] = 1;
  bin[50 * 200 + 80] = 0;
  bin[50 * 200 + 81] = 0;
  const { segs } = detectLines(bin, 200, 100);
  assert.equal(segs.length, 1);
  assert.deepEqual(segs[0], ['סריקה', 10, 50, 159, 50]);
});

test('detectLines מזהה קיר שמצויר כשני קווים דקים', () => {
  // המקרה האמיתי: שני קווי מתאר בעובי פיקסל במרחק 12 → שני קטעים שמרכיבים קיר
  const bin = new Uint8Array(300 * 200);
  for (const y of [50, 62]) for (let x = 20; x < 220; x++) bin[y * 300 + x] = 1;
  const { segs, skewed } = detectLines(bin, 300, 200);
  assert.equal(skewed, false);
  assert.equal(segs.length, 2);
  assert.equal(Math.abs(segs[0][2] - segs[1][2]), 12);
});
