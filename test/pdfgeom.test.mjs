import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyMatrix, mulMatrix, flattenCubic, layerKey, segmentsFromOpList } from '../js/pdfgeom.js';

test('applyMatrix מיישם טרנספורמציה של PDF', () => {
  assert.deepEqual(applyMatrix([2, 0, 0, 2, 10, 5], [1, 1]), [12, 7]);
});

test('mulMatrix מרכיב שתי טרנספורמציות בסדר של PDF', () => {
  const m = mulMatrix([2, 0, 0, 2, 0, 0], [1, 0, 0, 1, 10, 0]);
  assert.deepEqual(applyMatrix(m, [1, 1]), [12, 2]);
});

test('flattenCubic מחזיר n קטעים שמתחילים ונגמרים בנקודות הקצה', () => {
  const pts = flattenCubic([0, 0], [0, 10], [10, 10], [10, 0], 6);
  assert.equal(pts.length, 7);
  assert.deepEqual(pts[0], [0, 0]);
  assert.deepEqual(pts[6], [10, 0]);
});

test('layerKey מפריד בין קו ומילוי ובין צבעים', () => {
  const a = layerKey({ strokeColor: '#000000', lineWidth: 0.5, filled: false });
  assert.notEqual(a, layerKey({ strokeColor: '#ff0000', lineWidth: 0.5, filled: false }));
  assert.notEqual(a, layerKey({ strokeColor: '#000000', lineWidth: 0.5, filled: true }));
});

test('segmentsFromOpList מוציא ארבעה קטעים ממלבן אחד', () => {
  const OPS = { save: 10, restore: 11, transform: 12, constructPath: 91, stroke: 20, fill: 22,
                setStrokeRGBColor: 30, setLineWidth: 31 };
  // rectangle: sub-op 19 עם [x, y, w, h]
  const opList = { fnArray: [OPS.constructPath, OPS.stroke],
    argsArray: [[[19], [10, 20, 100, 50]], []] };
  const segs = segmentsFromOpList(opList, { ...OPS, rectangle: 19, moveTo: 13, lineTo: 14, curveTo: 15, closePath: 18 });
  assert.equal(segs.length, 4);
  const xs = segs.flatMap((s) => [s[1], s[3]]);
  assert.equal(Math.min(...xs), 10);
  assert.equal(Math.max(...xs), 110);
});

test('segmentsFromOpList מכבד save/restore של מטריצה', () => {
  const OPS = { save: 10, restore: 11, transform: 12, constructPath: 91, stroke: 20, fill: 22,
                setStrokeRGBColor: 30, setLineWidth: 31, rectangle: 19, moveTo: 13, lineTo: 14, curveTo: 15, closePath: 18 };
  // מלבן ראשון מצויר בתוך save/transform (הגדלה פי 2); המלבן השני מצויר אחרי restore
  // ולכן לא צריך להיות מוגדל — כך בודקים שה-transform לא דולף מעבר ל-restore
  const opList = {
    fnArray: [OPS.save, OPS.transform, OPS.constructPath, OPS.stroke, OPS.restore, OPS.constructPath, OPS.stroke],
    argsArray: [[], [2, 0, 0, 2, 0, 0], [[19], [0, 0, 10, 10]], [], [], [[19], [0, 0, 10, 10]], []],
  };
  const segs = segmentsFromOpList(opList, OPS);
  assert.equal(segs.length, 8);
  const firstXs = segs.slice(0, 4).flatMap((s) => [s[1], s[3]]);
  const secondXs = segs.slice(4, 8).flatMap((s) => [s[1], s[3]]);
  assert.equal(Math.max(...firstXs), 20);
  assert.equal(Math.max(...secondXs), 10);
});

test('segmentsFromOpList מדלג על קטעים קצרים מ-minLen', () => {
  const OPS = { save: 10, restore: 11, transform: 12, constructPath: 91, stroke: 20, fill: 22,
                setStrokeRGBColor: 30, setLineWidth: 31, rectangle: 19, moveTo: 13, lineTo: 14, curveTo: 15, closePath: 18 };
  // תת-נתיב ראשון: קו באורך 0.2 נק' (קצר מ-minLen=1, יידלג); תת-נתיב שני: קו באורך 10
  const opList = {
    fnArray: [OPS.constructPath, OPS.stroke],
    argsArray: [[[OPS.moveTo, OPS.lineTo, OPS.moveTo, OPS.lineTo], [0, 0, 0.2, 0, 5, 5, 15, 5]], []],
  };
  const segs = segmentsFromOpList(opList, OPS);
  assert.equal(segs.length, 1);
  const [, x1, y1, x2, y2] = segs[0];
  assert.equal(Math.hypot(x2 - x1, y2 - y1), 10);
});

test('segmentsFromOpList עוצר בתקרת max', () => {
  const OPS = { save: 10, restore: 11, transform: 12, constructPath: 91, stroke: 20, fill: 22,
                setStrokeRGBColor: 30, setLineWidth: 31, rectangle: 19, moveTo: 13, lineTo: 14, curveTo: 15, closePath: 18 };
  // 200 מלבנים, אבל התקרה max=10 — מצפים לבדיוק 10 קטעים ולא יותר
  const fnArray = [], argsArray = [];
  for (let i = 0; i < 200; i++) {
    fnArray.push(OPS.constructPath, OPS.stroke);
    argsArray.push([[OPS.rectangle], [i * 20, 0, 10, 10]], []);
  }
  const segs = segmentsFromOpList({ fnArray, argsArray }, OPS, { max: 10 });
  assert.equal(segs.length, 10);
});
