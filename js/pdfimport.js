// ייבוא תכנית PDF — וקטורית או סרוקה. מחזיר בדיוק את המבנה ש-readCad מחזיר,
// ולכן toPlan ו-detectWalls הקיימים עובדים עליו בלי שינוי.
// pdf.js (Apache-2.0, Mozilla) נטען דינמית רק כשבאמת מייבאים PDF.

import { segmentsFromOpList } from './pdfgeom.js';
import { pickScale, sanityCheck, PT_TO_CM } from './pdfscale.js';
import { binarize, detectLines, LAYER as SCAN_LAYER } from './pdfraster.js';

export const MAX_SEGS = 80000;
const RASTER_WIDTH = 2200;

let pdfjs = null;
async function lib() {
  if (!pdfjs) {
    const mod = await import('../vendor/pdfjs/pdf.min.mjs');
    mod.GlobalWorkerOptions.workerSrc = new URL('../vendor/pdfjs/pdf.worker.min.mjs', import.meta.url).href;
    pdfjs = mod;
  }
  return pdfjs;
}

export function pdfErrorMessage(err) {
  const name = err?.name || '';
  if (/Password/i.test(name) || /password/i.test(err?.message || '')) return 'הקובץ מוגן בסיסמה. הסירו את הסיסמה ונסו שוב.';
  if (/InvalidPDF/i.test(name)) return 'הקובץ אינו PDF תקין.';
  return 'לא הצלחתי לקרוא את קובץ ה-PDF.';
}

/** בונה את אובייקט התוצאה. טהור — זו הפונקציה שהבדיקות עובדות מולה. */
export function finalizeResult(segs, { unit, source = 'guess', label = '', mode = 'vector', version = '' } = {}) {
  if (!segs?.length) throw new Error('לא נמצאו קווים בעמוד שנבחר. ייתכן שזהו עמוד טקסט או שער.');

  let warn = null;
  let raw = segs;
  if (raw.length > MAX_SEGS) {
    warn = `בתכנית ${raw.length.toLocaleString('he-IL')} קווים — נלקחו ${MAX_SEGS.toLocaleString('he-IL')} הראשונים.`;
    raw = raw.slice(0, MAX_SEGS);
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const layers = new Map();
  for (const [layer, x1, y1, x2, y2] of raw) {
    if (x1 < minX) minX = x1; if (x2 < minX) minX = x2;
    if (x1 > maxX) maxX = x1; if (x2 > maxX) maxX = x2;
    if (y1 < minY) minY = y1; if (y2 < minY) minY = y2;
    if (y1 > maxY) maxY = y1; if (y2 > maxY) maxY = y2;
    layers.set(layer, (layers.get(layer) || 0) + 1);
  }
  const bounds = { minX, minY, maxX, maxY };
  const sane = sanityCheck(unit, bounds);

  return {
    raw, unit, bounds, layers, version, mode,
    guessed: source === 'guess',
    scaleSource: source,
    scaleLabel: label,
    widthM: sane.widthM,
    heightM: sane.heightM,
    warn: warn || sane.warn,
  };
}

/** רשימת העמודים עם תצוגות מוקטנות, לבחירה לפני הייבוא. */
export async function pdfPages(file, onStatus = () => {}) {
  onStatus('פותח את קובץ ה-PDF…');
  const pdfjsLib = await lib();
  const buf = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf) }).promise;
  const out = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const vp = page.getViewport({ scale: 1 });
    const ops = await page.getOperatorList();
    out.push({
      index: i,
      width: Math.round(vp.width),
      height: Math.round(vp.height),
      hasVector: countDrawOps(ops, pdfjsLib.OPS) > 12,
      thumb: await thumbnail(page, 150),
    });
  }
  doc.destroy?.();
  return out;
}

function countDrawOps(ops, OPS) {
  let n = 0;
  for (const fn of ops.fnArray) if (fn === OPS.constructPath) n++;
  return n;
}

async function thumbnail(page, w) {
  const vp0 = page.getViewport({ scale: 1 });
  const vp = page.getViewport({ scale: w / vp0.width });
  const c = document.createElement('canvas');
  c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
  await page.render({ canvasContext: c.getContext('2d'), viewport: vp, background: '#fff' }).promise;
  return c.toDataURL('image/png');
}

/**
 * קורא עמוד אחד ומחזיר את חוזה readCad.
 * unit (ס"מ לנקודה) גובר על הזיהוי האוטומטי — זה מה שהכיול הידני מעביר.
 */
export async function readPdf(file, { page = 1, unit = null, onStatus = () => {} } = {}) {
  const pdfjsLib = await lib();
  let doc;
  try {
    onStatus('קורא את קובץ ה-PDF…');
    doc = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  } catch (err) {
    throw new Error(pdfErrorMessage(err));
  }

  const pg = await doc.getPage(Math.min(Math.max(1, page), doc.numPages));
  const version = `PDF · עמוד ${pg.pageNumber} מתוך ${doc.numPages}`;
  const ops = await pg.getOperatorList();
  const vector = countDrawOps(ops, pdfjsLib.OPS) > 12;

  let segs, mode, items = [], unitHint = null;
  if (vector) {
    onStatus('מחלץ קווים מהתכנית…');
    segs = segmentsFromOpList(ops, pdfjsLib.OPS, { minLen: 1.5, max: MAX_SEGS });
    const text = await pg.getTextContent();
    items = text.items.map((it) => ({ str: it.str, x: it.transform[4], y: it.transform[5] }));
    mode = 'vector';
  } else {
    onStatus('סורק את התכנית ומזהה קווים…');
    const { segs: px, skewed, scale } = await rasterSegments(pg);
    if (skewed) throw new Error('לא זוהו קווים ברורים בסריקה. נסו סריקה ישרה יותר, או כיילו ידנית.');
    segs = px;
    mode = 'raster';
    unitHint = scale;   // פיקסלים → נקודות PDF
  }
  doc.destroy?.();

  if (!segs.length) throw new Error('לא נמצאו קווים בעמוד שנבחר. ייתכן שזהו עמוד טקסט או שער.');

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [, x1, y1, x2, y2] of segs) {
    minX = Math.min(minX, x1, x2); maxX = Math.max(maxX, x1, x2);
    minY = Math.min(minY, y1, y2); maxY = Math.max(maxY, y1, y2);
  }
  const bounds = { minX, minY, maxX, maxY };

  let scale;
  if (unit) scale = { unit, source: 'manual', label: 'כיול ידני', warn: sanityCheck(unit, bounds).warn };
  else scale = pickScale(items, segs, bounds);
  if (unitHint && !unit) scale = { ...scale, unit: scale.unit * unitHint };

  return finalizeResult(segs, { ...scale, mode, version });
}

/** מרנדר את העמוד, מבנרז ומזהה קווים. מחזיר גם את יחס נקודה-לפיקסל. */
async function rasterSegments(page) {
  const vp0 = page.getViewport({ scale: 1 });
  const s = Math.min(4, RASTER_WIDTH / vp0.width);
  const vp = page.getViewport({ scale: s });
  const w = Math.ceil(vp.width), h = Math.ceil(vp.height);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
  await page.render({ canvasContext: ctx, viewport: vp, background: '#fff' }).promise;

  const img = ctx.getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    gray[i] = (img[p] * 299 + img[p + 1] * 587 + img[p + 2] * 114) / 1000;
  }
  const { segs, skewed } = detectLines(binarize(gray, w, h), w, h);
  // הקטעים בפיקסלים ו-y כלפי מטה; הופכים לנקודות PDF עם y כלפי מעלה
  const flipped = segs.map(([, x1, y1, x2, y2]) => [SCAN_LAYER, x1, h - y1, x2, h - y2]);
  return { segs: flipped, skewed, scale: 1 / s };
}

export { PT_TO_CM };
