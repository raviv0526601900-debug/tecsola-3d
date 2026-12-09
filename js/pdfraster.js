// זיהוי קווים בתכנית סרוקה. טהור: מקבל מערך אפור, מחזיר קטעים.
// תכניות אדריכליות מיושרות כמעט תמיד לצירים, ולכן סריקת ריצות לפי שורות
// ועמודות מספיקה ואין צורך ב-Hough מלא או בספרייה חיצונית.

export const LAYER = 'סריקה';

/**
 * סף אדפטיבי לפי ממוצע חלון, עם תמונה אינטגרלית כדי להישאר לינארי.
 * מחזיר Uint8Array שבו 1 = דיו.
 */
export function binarize(gray, w, h, { block = 31, c = 10 } = {}) {
  const sum = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) {
    let row = 0;
    for (let x = 0; x < w; x++) {
      row += gray[y * w + x];
      sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + row;
    }
  }
  const r = block >> 1;
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    const y0 = Math.max(0, y - r), y1 = Math.min(h - 1, y + r);
    for (let x = 0; x < w; x++) {
      const x0 = Math.max(0, x - r), x1 = Math.min(w - 1, x + r);
      const area = (x1 - x0 + 1) * (y1 - y0 + 1);
      const s = sum[(y1 + 1) * (w + 1) + x1 + 1] - sum[y0 * (w + 1) + x1 + 1]
              - sum[(y1 + 1) * (w + 1) + x0] + sum[y0 * (w + 1) + x0];
      out[y * w + x] = gray[y * w + x] < s / area - c ? 1 : 0;
    }
  }
  return out;
}

/** ריצות דיו רצופות בשורה או בעמודה, עם גישור חורים קצרים. */
function runs(read, n, minLen, gap) {
  const out = [];
  let start = -1, hole = 0;
  for (let i = 0; i < n; i++) {
    if (read(i)) {
      if (start < 0) start = i;
      hole = 0;
    } else if (start >= 0) {
      hole++;
      if (hole > gap) {
        const end = i - hole;
        if (end - start + 1 >= minLen) out.push([start, end]);
        start = -1; hole = 0;
      }
    }
  }
  if (start >= 0) {
    const end = n - 1 - hole;
    if (end - start + 1 >= minLen) out.push([start, end]);
  }
  return out;
}

/** כמה שתי ריצות חופפות ביחס לקצרה שבהן. */
function overlap(a, b) {
  const lo = Math.max(a[0], b[0]), hi = Math.min(a[1], b[1]);
  if (hi < lo) return 0;
  return (hi - lo + 1) / Math.min(a[1] - a[0] + 1, b[1] - b[0] + 1);
}

/**
 * אוסף ריצות לרוחב שורות עוקבות לפסי דיו, ומחזיר לכל פס את שני קצותיו —
 * בדיוק מה ש-detectWalls מחפש כדי לגזור עובי קיר מזוג קווים מקבילים.
 */
function bands(lines, minLen, gap, size, cross, covered, horizontal) {
  let open = [];
  const done = [];
  for (let i = 0; i < cross; i++) {
    const rs = runs((j) => lines(i, j), size, minLen, gap);
    const next = [];
    const used = new Uint8Array(rs.length);
    // כל פס פתוח ממשיך לכל היותר לריצה אחת בשורה הבאה; פס שלא המשיך נסגר מיד,
    // כך ש-open נשאר קטן גם בתמונה רועשת
    for (const band of open) {
      let hit = -1;
      for (let k = 0; k < rs.length; k++) {
        if (used[k]) continue;
        if (overlap(band.run, rs[k]) >= 0.7) { hit = k; break; }
      }
      if (hit < 0) { done.push(band); continue; }
      used[hit] = 1;
      band.run = rs[hit];
      band.end = i;
      band.runs.push([i, rs[hit]]);
      next.push(band);
    }
    for (let k = 0; k < rs.length; k++) {
      if (used[k]) continue;
      next.push({ start: i, end: i, run: rs[k], runs: [[i, rs[k]]] });
    }
    open = next;
  }
  done.push(...open);

  const segs = [];
  for (const band of done) {
    for (const [i, run] of band.runs) {
      for (let j = run[0]; j <= run[1]; j++) {
        covered[horizontal ? i * size + j : j * size + i] = 1;
      }
    }
    const first = band.runs[0], last = band.runs[band.runs.length - 1];
    const edges = band.end - band.start >= 2
      ? [first, last]
      : [band.runs[Math.floor(band.runs.length / 2)]];
    for (const [i, run] of edges) {
      segs.push(horizontal ? [LAYER, run[0], i, run[1], i] : [LAYER, i, run[0], i, run[1]]);
    }
  }
  return segs;
}

/**
 * מחזיר { segs, skewed }. segs בפיקסלים, y כלפי מטה.
 * skewed נדלק כשרוב פיקסלי הדיו לא הצטרפו לשום קו — סימן לסריקה עקומה.
 */
export function detectLines(bin, w, h, { minLen = 24, gap = 2, maxSkewRuns = 0.15 } = {}) {
  const covered = new Uint8Array(w * h);
  const segs = [
    ...bands((y, x) => bin[y * w + x], minLen, gap, w, h, covered, true),
    ...bands((x, y) => bin[y * w + x], minLen, gap, h, w, covered, false),
  ];

  let ink = 0, hit = 0;
  for (let i = 0; i < bin.length; i++) if (bin[i]) { ink++; if (covered[i]) hit++; }
  const skewed = ink > 0 && hit / ink < maxSkewRuns;
  return { segs: skewed ? [] : segs, skewed };
}
