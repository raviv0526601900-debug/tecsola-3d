# תוכנית ביצוע — ייבוא תכנית PDF לעורך התלת-ממד

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** קובץ PDF של תכנית אדריכלית — וקטורי או סרוק — נכנס דרך דיאלוג הייבוא הקיים ויוצא ממנו מודל עם קירות בבילדר התלת-מימד.

**Architecture:** רכיב קלט אחד חדש שמחזיר בדיוק את המבנה ש-`readCad` מחזיר, ואז `toPlan` → `detectWalls` → `plan2d`/`builder3d` הקיימים עובדים בלי שינוי. הלוגיקה הטהורה (מטריצות, בזייה, קנה מידה, זיהוי קווים בתמונה) יושבת במודולים נטולי DOM שנבדקים ב-Node; pdf.js ו-canvas נוגעים רק בעטיפה דקה.

**Tech Stack:** JavaScript ESM ללא build step, pdf.js 6.5.438 (Apache-2.0) מקומי ב-`vendor/pdfjs/`, three.js ו-`importer.js` הקיימים, `node --test` ללא תלויות חיצוניות.

**Spec:** `docs/superpowers/specs/2026-12-09-pdf-to-3d-design.md`

## Global Constraints

- ללא CDN. pdf.js נשמר ב-`vendor/pdfjs/` ונטען בנתיב יחסי.
- `import()` דינמי בלבד למודולי ה-PDF — לא נטענים למי שלא מייבא PDF.
- אין תלויות npm בזמן ריצה ואין תלויות npm בבדיקות. `node --test test/` בלבד.
- Node 22.13+ (`pdfjs-dist` דורש זאת; הסביבה כאן v22.23.3).
- `js/importer.js`, `js/plan2d.js`, `js/builder3d.js`, `js/view3d.js` — אין לשנות לוגיקה בהם.
- כל טקסט שמוצג למשתמש בעברית, RTL, באותו אוצר מילים של העורך הקיים.
- `raw` מוחזר ביחידות המקור של ה-PDF (נקודות), y כלפי מעלה; `unit` = ס"מ לנקודה.
- `1pt = 2.54/72 cm` על הנייר. לקנה מידה `1:S` → `unit = 2.54/72 * S`.
- עובי קיר תקף: 5–45 ס"מ (`detectWalls` הקיים).
- GPL-3.0 נשמר. pdf.js הוא Apache-2.0 ותואם; ה-NOTICE שלו נשמר בתיקיית vendor.

## Review Focus

1. **PDF מוצפן או מוגן בסיסמה** — pdf.js זורק; המשתמש צריך לראות "הקובץ מוגן בסיסמה" בעברית ולא stack trace. נבדק ב-Task 6.
2. **קנה מידה שגוי בסדר גודל** — תכנית שיוצאת 300 מטר רוחב או 30 ס"מ היא טעות כיול; חייבת אזהרה לפני יצירת קירות. נבדק ב-Task 3.
3. **PDF בלי שום קו** (עמוד טקסט, שער, עמוד ריק) — הודעה מפורשת כמו ב-DXF ולא מודל ריק בשקט. נבדק ב-Task 5.
4. **תכנית סרוקה מוטה** — סריקה בזווית של 2° מפילה מזהה קווים שמבוסס ריצות; חייב להחזיר "לא זוהו קווים ברורים — נסו לסרוק ישר או לכייל ידנית" ולא אפס קירות בשקט. נבדק ב-Task 4.
5. **PDF עצום** (מאות אלפי קטעים) — תקרת קטעים והודעה, בלי להקפיא את הדפדפן. נבדק ב-Task 5.

---

## File Structure

| קובץ | אחריות |
|---|---|
| `js/pdfgeom.js` | טהור. מטריצות CTM, קירוב בזייה, מיצוי קטעים מרשימת פעולות של pdf.js, מפתח שכבה סינתטי. |
| `js/pdfscale.js` | טהור. קנה מידה מטקסט (`1:50`) ומזוגות מידה-אורך; בדיקת שפיות על רוחב התכנית. |
| `js/pdfraster.js` | טהור. בינריזציה וזיהוי קווים ממערך אפור. |
| `js/pdfimport.js` | עטיפה. pdf.js, canvas, בחירת מסלול וקטורי/סרוק, `readPdf` שמחזיר את חוזה `readCad`. |
| `js/main.js` | שינוי: ניתוב ל-`pdfimport.js`, בלוק קנה מידה, בוחר עמודים. |
| `index.html` | שינוי: `accept`, כותרות, אלמנטים של קנה מידה ובוחר עמודים. |
| `vendor/pdfjs/` | חדש. `pdf.min.mjs`, `pdf.worker.min.mjs`, `LICENSE`, `NOTICE`. |
| `test/*.test.mjs` | בדיקות `node --test`. |

---

### Task 1: חילוץ הריפו מה-ZIP

הריפו מכיל את קוד העורך רק בתוך שני קבצי ZIP זהים (אותו SHA-256). אי אפשר לערוך קוד כך. זה commit נפרד לפני כל שינוי תוכן.

**Files:**
- Create: קבצי העורך בשורש הריפו — `index.html`, `tour.html`, `README.md`, `LICENSE`, `css/`, `js/`, `vendor/`, `tours/`
- Create: `package.json`, `test/smoke.test.mjs`, `docs/superpowers/specs/2026-12-09-pdf-to-3d-design.md`
- Delete: `chatush-3d-editor.zip`, `chatush-3d-editor (1).zip`
- Keep untouched: `.github/workflows/pages.yml`, `tour3d/`

**Interfaces:**
- Produces: עץ קבצים שבו `js/*.js` ניתנים לייבוא מ-Node, ו-`npm test` מריץ `node --test test/`.

- [ ] **Step 1: חילוץ ה-ZIP לשורש והסרתו**

```bash
unzip -o -q chatush-3d-editor.zip -d .
git rm --cached "chatush-3d-editor.zip" "chatush-3d-editor (1).zip"
rm -f "chatush-3d-editor.zip" "chatush-3d-editor (1).zip"
```

- [ ] **Step 2: `package.json` בשורש**

```json
{ "name": "chatush-3d-editor", "private": true, "type": "module",
  "license": "GPL-3.0", "scripts": { "test": "node --test test/" } }
```

- [ ] **Step 3: בדיקת עשן שמוכיחה שהמודולים נטענים ב-Node**

```js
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
```

- [ ] **Step 4: הרצה**

Run: `npm test`
Expected: PASS, 2 בדיקות.

- [ ] **Step 5: אימות שה-workflow עדיין מפרסם אותם נתיבים**

Run: `grep -c 'cp -r' .github/workflows/pages.yml`
Expected: `1` — שלב העתקת קבצי השורש ל-`_site` קיים, ולכן `index.html` מתפרסם באותה כתובת גם בלי ה-ZIP.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: extract editor sources from zip to repo root"
```

---

### Task 2: גיאומטריה טהורה — `js/pdfgeom.js`

**Files:**
- Create: `js/pdfgeom.js`
- Test: `test/pdfgeom.test.mjs`

**Interfaces:**
- Produces:
  - `applyMatrix(m, [x, y]) -> [x, y]` — `m` במבנה PDF `[a,b,c,d,e,f]`
  - `mulMatrix(m1, m2) -> m[6]`
  - `flattenCubic(p0, p1, p2, p3, n = 6) -> [[x,y], ...]`
  - `layerKey({ strokeColor, lineWidth, filled }) -> string` — למשל `קו 0.5 · #000000`, ולמלא `מילוי · #808080`
  - `segmentsFromOpList(opList, OPS, { minLen = 1, max = 80000 }) -> [[layer, x1, y1, x2, y2], ...]`

- [ ] **Step 1: בדיקות כושלות**

```js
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

test('segmentsFromOpList מכבד save/restore של מטריצה', () => { /* transform בתוך save לא דולף אחרי restore */ });

test('segmentsFromOpList מדלג על קטעים קצרים מ-minLen', () => { /* קו באורך 0.2 נק\' לא נכנס */ });

test('segmentsFromOpList עוצר בתקרת max', () => { /* 200 מלבנים עם max=10 → בדיוק 10 */ });
```

- [ ] **Step 2: הרצה — ציפייה לכשל**

Run: `node --test test/pdfgeom.test.mjs`
Expected: FAIL — `Cannot find module '../js/pdfgeom.js'`

- [ ] **Step 3: מימוש `js/pdfgeom.js`**

`segmentsFromOpList` מחזיקה מחסנית מטריצות (`save`/`restore`/`transform`), צבע קו, צבע מילוי ועובי קו; על `constructPath` היא עוברת על תת-הפעולות (`moveTo`, `lineTo`, `curveTo`, `closePath`, `rectangle`) וצורכת את מערך הארגומנטים השטוח לפי הארגומנטים של כל תת-פעולה (2, 2, 6, 0, 4 בהתאמה), מיישמת את ה-CTM הנוכחי על כל נקודה, ומצרפת קטעים. פעולות טקסט (`beginText`…`endText`) ופעולות תמונה לא מייצרות קטעים.

- [ ] **Step 4: הרצה — ציפייה למעבר**

Run: `node --test test/pdfgeom.test.mjs`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/pdfgeom.js test/pdfgeom.test.mjs
git commit -m "feat: pure PDF path geometry extraction"
```

---

### Task 3: קנה מידה — `js/pdfscale.js`

**Files:**
- Create: `js/pdfscale.js`
- Test: `test/pdfscale.test.mjs`

**Interfaces:**
- Consumes: כלום.
- Produces:
  - `PT_TO_CM = 2.54 / 72`
  - `scaleFromText(items) -> { unit, label } | null` — `items` = `[{ str, x, y }, ...]` מ-`getTextContent`
  - `scaleFromDimensions(items, segs, { minMatches = 3 }) -> { unit, label, matches } | null`
  - `sanityCheck(unit, bounds) -> { widthM, heightM, warn }` — `warn` הוא מחרוזת עברית או `null`
  - `pickScale(items, segs, bounds) -> { unit, source, label, warn }` — `source` אחד מ-`'scaleText' | 'dimensions' | 'guess'`

- [ ] **Step 1: בדיקות כושלות**

```js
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

test('scaleFromDimensions גוזר קנה מידה מחציון של שלוש מידות', () => {
  // שלושה קווים באורך 100 נק\' עם הכתובית "200" לידם → 2 ס"מ לנקודה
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

test('scaleFromDimensions קורא גם מידות במטרים (3.20)', () => { /* "3.20" ליד קו 100 נק\' → 3.2 ס"מ לנקודה */ });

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

test('pickScale מעדיף כתובית קנה מידה על פני מידות', () => { /* source === 'scaleText' */ });

test('pickScale נופל ל-guess כשאין כתובית ואין מידות', () => { /* source === 'guess' ו-unit מוחזר */ });
```

- [ ] **Step 2: הרצה — ציפייה לכשל**

Run: `node --test test/pdfscale.test.mjs`
Expected: FAIL — המודול לא קיים

- [ ] **Step 3: מימוש `js/pdfscale.js`**

`scaleFromDimensions`: לכל כתובית שהיא מספר ב-50–2000 (ס"מ) או 0.5–20 (מטרים, עם נקודה עשרונית → ×100), מאותר הקטע הארוך ביותר שמרכזו בטווח 30 נקודות מהכתובית; היחס `מידה/אורך` נאסף, והחציון מוחזר רק אם לפחות `minMatches` יחסים נמצאים בטווח ±5% מהחציון.
`pickScale`: `scaleFromText` → `scaleFromDimensions` → ניחוש לפי שיטת `readCad` הקיימת (לפי `span`), עם `warn` מ-`sanityCheck`.
נוסח האזהרה: `קנה המידה נראה חשוד — התכנית יוצאת ברוחב X מטר. בדקו או כיילו ידנית.`

- [ ] **Step 4: הרצה — ציפייה למעבר**

Run: `node --test test/pdfscale.test.mjs`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/pdfscale.js test/pdfscale.test.mjs
git commit -m "feat: PDF scale detection from scale text and dimensions"
```

---

### Task 4: זיהוי קווים בתכנית סרוקה — `js/pdfraster.js`

**Files:**
- Create: `js/pdfraster.js`
- Test: `test/pdfraster.test.mjs`

**Interfaces:**
- Consumes: כלום.
- Produces:
  - `binarize(gray, w, h, { block = 31, c = 10 }) -> Uint8Array` — 1 = דיו
  - `detectLines(bin, w, h, { minLen = 24, gap = 2, maxSkewRuns = 0.15 }) -> { segs, skewed }`
    - `segs` = `[['סריקה', x1, y1, x2, y2], ...]` בפיקסלים, y כלפי מטה
    - `skewed` = `true` כשהריצות קצרות ומפוזרות מכדי להרכיב קווים — סימן לסריקה מוטה

- [ ] **Step 1: בדיקות כושלות**

```js
// עוזר: בד לבן עם מסגרת שחורה בעובי t
function frame(w, h, t) { /* מחזיר gray: Uint8Array */ }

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
  assert.equal(detectLines(noise, 200, 200).skewed, true);
});

test('detectLines מסנן קווים קצרים מ-minLen', () => { /* ריבוע 10×10 → אין קטעים */ });

test('detectLines מגשר על פער של פיקסל-שניים בתוך קו', () => { /* קו עם חור של 2 פיקסלים → קטע אחד */ });
```

- [ ] **Step 2: הרצה — ציפייה לכשל**

Run: `node --test test/pdfraster.test.mjs`
Expected: FAIL — המודול לא קיים

- [ ] **Step 3: מימוש `js/pdfraster.js`**

`binarize`: סף אדפטיבי לפי ממוצע חלון `block`×`block` פחות `c`, עם סכום-תחומי (integral image) כדי שיישאר לינארי.
`detectLines`: לכל שורה נאספות ריצות דיו רציפות (עם גישור `gap`); ריצה ארוכה מ-`minLen` היא מועמדת לקו אופקי, וריצות באותו טווח x בשורות עוקבות מתמזגות לקטע אחד שמיוצג בשורה המרכזית שלהן. אותו דבר לעמודות. `skewed` נקבע כשיחס הפיקסלים שלא נכנסו לאף קטע מכלל פיקסלי הדיו עולה על `1 - maxSkewRuns`.

- [ ] **Step 4: הרצה — ציפייה למעבר**

Run: `node --test test/pdfraster.test.mjs`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add js/pdfraster.js test/pdfraster.test.mjs
git commit -m "feat: raster line detection for scanned plans"
```

---

### Task 5: `readPdf` — חוזה זהה ל-`readCad`

**Files:**
- Create: `js/pdfimport.js`
- Create: `vendor/pdfjs/pdf.min.mjs`, `vendor/pdfjs/pdf.worker.min.mjs`, `vendor/pdfjs/LICENSE`, `vendor/pdfjs/NOTICE`
- Test: `test/pdfimport.test.mjs`

**Interfaces:**
- Consumes: `segmentsFromOpList`, `layerKey` (Task 2); `pickScale`, `sanityCheck` (Task 3); `binarize`, `detectLines` (Task 4).
- Produces:
  - `pdfPages(file) -> [{ index, width, height, hasVector, thumb }]`
  - `readPdf(file, { page = 1, unit = null, onStatus = () => {} }) -> { raw, unit, guessed, bounds, layers, version, scaleSource, scaleLabel, warn, mode }`
    - `mode` = `'vector' | 'raster'`
    - אותם שמות שדות ש-`readCad` מחזיר, כדי ש-`toPlan` יקבל אותו אובייקט
  - `finalizeResult(segs, { unit, ... }) -> תוצאה` — הפונקציה הטהורה שבונה את האובייקט; זו שנבדקת
  - `pdfErrorMessage(err) -> string` — תרגום שגיאות pdf.js להודעה בעברית

- [ ] **Step 1: הורדת pdf.js ל-vendor**

```bash
mkdir -p vendor/pdfjs && cd vendor/pdfjs
curl -sL https://registry.npmjs.org/pdfjs-dist/-/pdfjs-dist-6.5.438.tgz | tar -xz --strip-components=1 \
  package/build/pdf.min.mjs package/build/pdf.worker.min.mjs package/LICENSE
```
אם ה-tarball לא מכיל `NOTICE`, נכתב `NOTICE` קצר בעברית שמציין pdf.js, גרסה 6.5.438, Apache-2.0, Mozilla Foundation.

- [ ] **Step 2: בדיקות כושלות על החוזה**

```js
test('finalizeResult מחזיר בדיוק את השדות ש-readCad מחזיר', () => {
  const r = finalizeResult([['קו', 0, 0, 100, 0]], { unit: 1.764, source: 'scaleText', label: '1:50', mode: 'vector', version: 'PDF 1.7' });
  for (const k of ['raw', 'unit', 'guessed', 'bounds', 'layers', 'version'])
    assert.ok(k in r, `חסר ${k}`);
  assert.ok(r.layers instanceof Map);
  assert.equal(r.guessed, false);
  assert.deepEqual(r.bounds, { minX: 0, minY: 0, maxX: 100, maxY: 0 });
});

test('finalizeResult מסמן guessed כשהמקור ניחוש', () => {
  assert.equal(finalizeResult([['קו', 0, 0, 100, 0]], { unit: 1, source: 'guess' }).guessed, true);
});

test('finalizeResult זורק הודעה בעברית כשאין קווים', () => {
  assert.throws(() => finalizeResult([], { unit: 1, source: 'guess' }), /לא נמצאו קווים/);
});

test('finalizeResult חותך בתקרת 80,000 קטעים ומדווח', () => {
  const many = Array.from({ length: 90000 }, (_, i) => ['קו', i, 0, i + 1, 0]);
  const r = finalizeResult(many, { unit: 1, source: 'guess' });
  assert.equal(r.raw.length, 80000);
  assert.match(r.warn, /קווים/);
});

test('שגיאות pdf.js מתורגמות לעברית', async () => {
  const { pdfErrorMessage } = await import('../js/pdfimport.js');
  assert.match(pdfErrorMessage({ name: 'PasswordException' }), /מוגן בסיסמה/);
  assert.match(pdfErrorMessage(new Error('boom')), /לא הצלחתי לקרוא/);
});

test('תוצאת readPdf עוברת ב-toPlan ואז ב-detectWalls', async () => {
  const { toPlan, detectWalls } = await import('../js/importer.js');
  // מלבן כפול: קיר בעובי 12 ס"מ במידות 400×300 ס"מ, ב-unit של 1
  const res = finalizeResult(doubleRect(400, 300, 12), { unit: 1, source: 'manual' });
  const walls = detectWalls(toPlan(res, res.unit), { single: false });
  assert.ok(walls.length >= 4);
  for (const w of walls) assert.ok(Math.abs(w.t - 12) <= 2);
});
```

- [ ] **Step 3: הרצה — ציפייה לכשל**

Run: `node --test test/pdfimport.test.mjs`
Expected: FAIL — המודול לא קיים

- [ ] **Step 4: מימוש `js/pdfimport.js`**

`pdfPages` טוען את המסמך דרך `vendor/pdfjs/pdf.min.mjs` (עם `GlobalWorkerOptions.workerSrc` לנתיב היחסי של ה-worker) ולכל עמוד מחזיר גודל, האם יש בו פעולות ציור, וגם `thumb` כ-dataURL ברוחב 160.
`readPdf` בוחר מסלול: אם ל-`getOperatorList` יש פעולות ציור → `segmentsFromOpList`, שכבות מ-`getOptionalContentConfig()` כשקיימות ואחרת `layerKey`; אחרת → רינדור ל-canvas ברוחב 2200, `binarize`, `detectLines`, ואם `skewed` זריקת `לא זוהו קווים ברורים בסריקה — נסו לסרוק ישר או לכייל ידנית.`
שגיאת `PasswordException` של pdf.js מתורגמת ל-`הקובץ מוגן בסיסמה.`; כל שגיאת טעינה אחרת ל-`לא הצלחתי לקרוא את קובץ ה-PDF.`
`finalizeResult` מחשבת `bounds`, בונה את `layers` כ-`Map`, מחילה את תקרת 80,000 ומציבה `guessed = source === 'guess'`.

- [ ] **Step 5: הרצה — ציפייה למעבר**

Run: `npm test`
Expected: PASS, כל הקבצים.

- [ ] **Step 6: Commit**

```bash
git add js/pdfimport.js vendor/pdfjs test/pdfimport.test.mjs
git commit -m "feat: readPdf returning the readCad contract"
```

---

### Task 6: שילוב בדיאלוג הייבוא

**Files:**
- Modify: `index.html:118-133` (דיאלוג `dlgImport`)
- Modify: `js/main.js:405-460` (`readFile`, `btnDoImport`)
- Modify: `css/app.css` (בלוק קנה מידה, בוחר עמודים)
- Test: `test/ui-wiring.test.mjs`

**Interfaces:**
- Consumes: `pdfPages`, `readPdf` (Task 5).
- Produces: אין ייצוא חדש.

- [ ] **Step 1: בדיקות כושלות על החיווט**

```js
const html = readFileSync('index.html', 'utf8');
const main = readFileSync('js/main.js', 'utf8');

test('קלט הקובץ מקבל PDF', () => {
  assert.match(html, /accept="\.dwg,\.dxf,\.pdf"/);
  assert.match(html, /DWG \/ DXF \/ PDF/);
});

test('main.js מנתב קובצי PDF ל-pdfimport.js', () => {
  assert.match(main, /pdfimport\.js/);
  assert.match(main, /\\\.pdf\$\/i|\.pdf\$/);
});

test('ההבטחה שהקובץ לא נשלח לשרת נשמרת בדיאלוג', () => {
  assert.match(html, /לא נשלח לשום שרת/);
});

test('שם המודל מתנקה גם מסיומת pdf', () => {
  assert.match(main, /\(dwg\|dxf\|pdf\)/);
});

test('הדיאלוג מכיל בלוק קנה מידה ובוחר עמודים', () => {
  assert.match(html, /id="impScale"/);
  assert.match(html, /id="impPages"/);
});
```

- [ ] **Step 2: הרצה — ציפייה לכשל**

Run: `node --test test/ui-wiring.test.mjs`
Expected: FAIL על כל הבדיקות

- [ ] **Step 3: עדכון `index.html`**

`accept=".dwg,.dxf,.pdf"`; כותרת `ייבוא תוכנית DWG / DXF / PDF`; תת-כותרת ה-drop zone `DWG (עד גרסת 2018), DXF או PDF`; שני מכלים ריקים `<div id="impPages" class="imp-pages" hidden></div>` ו-`<div id="impScale" class="imp-scale" hidden></div>` לפני `#importInfo`.

- [ ] **Step 4: עדכון `readFile` ב-`js/main.js`**

ב-`readFile`, אם `/\.pdf$/i.test(file.name)`: `pdfPages(file)` → אם יותר מעמוד אחד, `#impPages` מציג את התצוגות המוקטנות וממתין לבחירה; `readPdf(file, { page })` → `#impScale` מציג את `scaleLabel`, את מקור קנה המידה בעברית (`זוהה מהכתובית 1:50` / `חושב מהמידות בתכנית` / `לא זוהה — נדרש כיול`), את רוחב התכנית במטרים, את `warn` אם קיים, שדה מספר `#impUnit` עם ה-`unit` שזוהה, וכפתור `כיול לפי מידה בתכנית` שמאפשר גרירת קו על גבי התצוגה והקלדת האורך בס"מ → `unit = cm / lengthPt`, `scaleSource = 'manual'`. שאר בלוקי הדיאלוג (שכבות, רקע, יצירת קירות, החלפה) נבנים מאותו קוד קיים, בלי שכפול: תפריט היחידות הקיים מוחלף בבלוק הזה רק כשהקובץ PDF.
`btnDoImport`: הביטוי להסרת הסיומת משם המודל מתרחב ל-`/\.(dwg|dxf|pdf)$/i`. שאר הקוד לא משתנה.

- [ ] **Step 5: הרצה — ציפייה למעבר**

Run: `npm test`
Expected: PASS

- [ ] **Step 6: אימות ידני בדפדפן**

```bash
python3 -m http.server 8080
```
נבדק ב-`http://localhost:8080/?template=architect&local=1`: ייבוא PDF וקטורי → קנה מידה מזוהה → קירות בתוכנית ובתלת-ממד; ייבוא PDF סרוק → אותו דבר; ייבוא DXF → התנהגות זהה לקודם (רגרסיה); PDF מוגן בסיסמה → הודעה בעברית; צילום מסך של כל אחד.

- [ ] **Step 7: Commit**

```bash
git add index.html js/main.js css/app.css test/ui-wiring.test.mjs
git commit -m "feat: PDF import in the import dialog with scale calibration"
```

---

### Task 7: תיעוד ופרסום

**Files:**
- Modify: `README.md`
- Test: `test/docs.test.mjs`

- [ ] **Step 1: בדיקה כושלת**

```js
test('README מתעד ייבוא PDF ואת רישיון pdf.js', () => {
  const r = readFileSync('README.md', 'utf8');
  assert.match(r, /PDF/);
  assert.match(r, /pdf\.js/);
  assert.match(r, /Apache-2\.0/);
});
```

- [ ] **Step 2: עדכון `README.md`** — שורת ייבוא PDF (וקטורי וסרוק, כיול קנה מידה, הכל בדפדפן) ברשימת היכולות, ו-pdf.js ברשימת הרכיבים עם Apache-2.0 © Mozilla Foundation.

- [ ] **Step 3: הרצה**

Run: `npm test`
Expected: PASS, כל הקבצים.

- [ ] **Step 4: Commit ודחיפה**

```bash
git add README.md test/docs.test.mjs
git commit -m "docs: PDF import and pdf.js attribution"
git push -u origin <branch>
```

- [ ] **Step 5: אימות הפרסום**

Run: `gh run list --limit 3`
Expected: ה-workflow `פרסום העורך ל-GitHub Pages` עובר על `main` לאחר המיזוג, וה-URL שהוא מחזיר מגיש את העורך באותה כתובת כמו לפני השינוי.
