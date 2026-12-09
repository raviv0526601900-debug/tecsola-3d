import { test } from 'node:test';
import assert from 'node:assert/strict';
import { finalizeResult, pdfErrorMessage, MAX_SEGS } from '../js/pdfimport.js';

// מלבן כפול: קיר בעובי t סביב חלל w×h — שני קצוות לכל דופן
function doubleRect(w, h, t) {
  const segs = [];
  const push = (x1, y1, x2, y2) => segs.push(['קו', x1, y1, x2, y2]);
  for (const o of [0, t]) {
    push(o, o, w - o, o);
    push(w - o, o, w - o, h - o);
    push(w - o, h - o, o, h - o);
    push(o, h - o, o, o);
  }
  return segs;
}

test('finalizeResult מחזיר בדיוק את השדות ש-readCad מחזיר', () => {
  const r = finalizeResult([['קו', 0, 0, 100, 0]], { unit: 1.764, source: 'scaleText', label: '1:50', mode: 'vector', version: 'PDF 1.7' });
  for (const k of ['raw', 'unit', 'guessed', 'bounds', 'layers', 'version'])
    assert.ok(k in r, `חסר ${k}`);
  assert.ok(r.layers instanceof Map);
  assert.equal(r.guessed, false);
  assert.deepEqual(r.bounds, { minX: 0, minY: 0, maxX: 100, maxY: 0 });
  assert.equal(r.scaleSource, 'scaleText');
  assert.equal(r.mode, 'vector');
});

test('finalizeResult מסמן guessed כשהמקור ניחוש', () => {
  assert.equal(finalizeResult([['קו', 0, 0, 100, 0]], { unit: 1, source: 'guess' }).guessed, true);
});

test('finalizeResult זורק הודעה בעברית כשאין קווים', () => {
  assert.throws(() => finalizeResult([], { unit: 1, source: 'guess' }), /לא נמצאו קווים/);
});

test('finalizeResult חותך בתקרת הקטעים ומדווח', () => {
  const many = Array.from({ length: MAX_SEGS + 10000 }, (_, i) => ['קו', i, 0, i + 1, 0]);
  const r = finalizeResult(many, { unit: 1, source: 'guess' });
  assert.equal(r.raw.length, MAX_SEGS);
  assert.match(r.warn, /קווים/);
});

test('finalizeResult סופר שכבות', () => {
  const r = finalizeResult([['a', 0, 0, 9, 0], ['a', 0, 1, 9, 1], ['b', 0, 2, 9, 2]], { unit: 1, source: 'manual' });
  assert.equal(r.layers.get('a'), 2);
  assert.equal(r.layers.get('b'), 1);
});

test('שגיאות pdf.js מתורגמות לעברית', () => {
  assert.match(pdfErrorMessage({ name: 'PasswordException' }), /מוגן בסיסמה/);
  assert.match(pdfErrorMessage(new Error('boom')), /לא הצלחתי לקרוא/);
});

test('תוצאת readPdf עוברת ב-toPlan ואז ב-detectWalls', async () => {
  const { toPlan, detectWalls } = await import('../js/importer.js');
  const res = finalizeResult(doubleRect(400, 300, 12), { unit: 1, source: 'manual' });
  const walls = detectWalls(toPlan(res, res.unit), { single: false });
  assert.ok(walls.length >= 4, `התקבלו ${walls.length} קירות`);
  for (const w of walls) assert.ok(Math.abs(w.t - 12) <= 2, `עובי ${w.t}`);
});
