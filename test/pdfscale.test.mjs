import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PT_TO_CM, scaleFromText, scaleFromDimensions, sanityCheck, pickScale } from '../js/pdfscale.js';

test('scaleFromText קורא 1:50 ומחזיר ס"מ לנקודה', () => {
  const r = scaleFromText([{ str: 'קנה מידה 1:50', x: 0, y: 0 }]);
  assert.ok(Math.abs(r.unit - (2.54 / 72) * 50) < 1e-9);
});

test('scaleFromText מקבל גם 1/100 וגם מרווחים', () => {
  assert.ok(Math.abs(scaleFromText([{ str: '1 : 100', x: 0, y: 0 }]).unit - (2.54 / 72) * 100) < 1e-9);
  assert.ok(Math.abs(scaleFromText([{ str: 'SCALE 1/100', x: 0, y: 0 }]).unit - (2.54 / 72) * 100) < 1e-9);
});

test('scaleFromText מתעלם מטקסט בלי קנה מידה', () => {
  assert.equal(scaleFromText([{ str: 'חדר שינה', x: 0, y: 0 }]), null);
});

test('scaleFromText מתעלם מיחסים לא סבירים (1:1 ו-1:100000)', () => {
  assert.equal(scaleFromText([{ str: 'מפרט פרט 1:1', x: 0, y: 0 }]), null);
  assert.equal(scaleFromText([{ str: 'מפת אזור 1:100000', x: 0, y: 0 }]), null);
});

test('scaleFromDimensions גוזר קנה מידה מחציון של שלוש מידות', () => {
  // שלושה קווים באורך 100 נק' עם הכתובית "200" לידם → 2 ס"מ לנקודה
  const segs = [0, 1, 2].map((i) => ['L', 0, i * 50, 100, i * 50]);
  const items = [0, 1, 2].map((i) => ({ str: '200', x: 50, y: i * 50 }));
  const r = scaleFromDimensions(items, segs);
  assert.ok(Math.abs(r.unit - 2) < 0.05);
  assert.equal(r.matches, 3);
});

test('scaleFromDimensions דורש לפחות שלוש התאמות', () => {
  const segs = [['L', 0, 0, 100, 0]];
  assert.equal(scaleFromDimensions([{ str: '200', x: 50, y: 0 }], segs), null);
});

test('scaleFromDimensions קורא גם מידות במטרים (3.20)', () => {
  // "3.20" (מטרים) ליד קו 100 נק' → 320 ס"מ / 100 נק' = 3.2 ס"מ לנקודה
  const segs = [0, 1, 2].map((i) => ['L', 0, i * 50, 100, i * 50]);
  const items = [0, 1, 2].map((i) => ({ str: '3.20', x: 50, y: i * 50 }));
  const r = scaleFromDimensions(items, segs);
  assert.ok(Math.abs(r.unit - 3.2) < 0.05);
  assert.equal(r.matches, 3);
});

test('sanityCheck מזהיר על תכנית רחבה מ-100 מטר', () => {
  const r = sanityCheck(2, { minX: 0, minY: 0, maxX: 10000, maxY: 5000 });
  assert.equal(r.widthM, 200);
  assert.match(r.warn, /קנה המידה/);
});

test('sanityCheck מזהיר על תכנית צרה מ-1.5 מטר', () => {
  assert.match(sanityCheck(0.01, { minX: 0, minY: 0, maxX: 100, maxY: 100 }).warn, /קנה המידה/);
});

test('sanityCheck שותק על תכנית בגודל סביר', () => {
  assert.equal(sanityCheck(1.764, { minX: 0, minY: 0, maxX: 500, maxY: 400 }).warn, null);
});

test('pickScale מעדיף כתובית קנה מידה על פני מידות', () => {
  const segs = [0, 1, 2].map((i) => ['L', 0, i * 50, 100, i * 50]);
  const dimItems = [0, 1, 2].map((i) => ({ str: '200', x: 50, y: i * 50 }));
  const items = [{ str: 'קנה מידה 1:50', x: 0, y: 1000 }, ...dimItems];
  const bounds = { minX: 0, minY: 0, maxX: 500, maxY: 400 };
  const r = pickScale(items, segs, bounds);
  assert.equal(r.source, 'scaleText');
  assert.ok(Math.abs(r.unit - PT_TO_CM * 50) < 1e-9);
});

test('pickScale נופל ל-guess כשאין כתובית ואין מידות', () => {
  const items = [{ str: 'חדר שינה', x: 0, y: 0 }];
  const segs = [];
  const bounds = { minX: 0, minY: 0, maxX: 1000, maxY: 800 };
  const r = pickScale(items, segs, bounds);
  assert.equal(r.source, 'guess');
  assert.equal(typeof r.unit, 'number');
  assert.ok(Number.isFinite(r.unit) && r.unit > 0);
});

test('pickScale לא נכשל על items/segs ריקים', () => {
  const r = pickScale([], [], { minX: 0, minY: 0, maxX: 1000, maxY: 800 });
  assert.equal(r.source, 'guess');
  assert.ok(Number.isFinite(r.unit));
});
