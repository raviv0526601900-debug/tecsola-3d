// גיאומטריה טהורה: הופכת רשימת אופרטורים של pdf.js (fnArray/argsArray) לקטעי קו שטוחים.
// קוד ללא תלות ב-pdf.js עצמו — כל קוד אופרטור מתקבל מבחוץ באמצעות אובייקט OPS (ראו pdfimport.js, משימה 5).

// מטריצת PDF היא [a, b, c, d, e, f] ומיושמת על נקודה בשיטת וקטור-שורה:
// x' = a*x + c*y + e ;  y' = b*x + d*y + f
export function applyMatrix([a, b, c, d, e, f], [x, y]) {
  return [a * x + c * y + e, b * x + d * y + f];
}

// הרכבת שתי מטריצות: m1 מופעלת ראשונה ואז m2 (סדר ה-cm/CTM של PDF)
export function mulMatrix(m1, m2) {
  const [a1, b1, c1, d1, e1, f1] = m1;
  const [a2, b2, c2, d2, e2, f2] = m2;
  return [
    a1 * a2 + b1 * c2, a1 * b2 + b1 * d2,
    c1 * a2 + d1 * c2, c1 * b2 + d1 * d2,
    e1 * a2 + f1 * c2 + e2, e1 * b2 + f1 * d2 + f2,
  ];
}

// שיטוח עקומת בזייה מעוקבת ל-n קטעים (n+1 נקודות). הקצוות מוחזרים כמו שהם —
// לא מחושבים מחדש — כדי שלא ייפלו על -0 או שגיאת צף.
export function flattenCubic(p0, p1, p2, p3, n = 6) {
  const pts = [p0];
  for (let i = 1; i < n; i++) {
    const t = i / n, u = 1 - t;
    const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    pts.push([
      a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0],
      a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1],
    ]);
  }
  pts.push(p3);
  return pts;
}

// מפתח שכבה: קו נבדל ממילוי, וצבעים/עוביים שונים נבדלים זה מזה.
// עובי הקו מעוגל לעשירית הנק' הקרובה כדי שעוביים כמעט-זהים יתקבצו לשכבה אחת
// ולא יפוצלו לעשרות שכבות בגלל רעשי צף.
export function layerKey({ strokeColor = '#000000', lineWidth = 1, filled = false } = {}) {
  if (filled) return `מילוי · ${strokeColor}`;
  const w = Math.round((lineWidth || 0) * 10) / 10;
  return `קו ${w} · ${strokeColor}`;
}

// המרת רכיבי צבע (0–255, כמו ב-pdf.js) למחרוזת הקס
function rgbHex(args = []) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n || 0)));
  const hex = (n) => clamp(n).toString(16).padStart(2, '0');
  const [r, g, b] = args;
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

// בניית קטעים מנתיב יחיד (קריאת constructPath אחת): עוברת על תת-הפעולות (subOps)
// וצורכת מהמערך השטוח (coords) את מספר הארגומנטים המתאים לכל תת-פעולה.
function buildPath(args, ctm, OPS, minLen) {
  const [subOps, coordsRaw] = args;
  const coords = Array.from(coordsRaw || []);
  const has = (name) => OPS[name] !== undefined;
  const is = (op, name) => has(name) && op === OPS[name];
  const tf = (p) => applyMatrix(ctm, p);
  const out = [];
  let idx = 0, cur = null, subStart = null;
  const take = (n) => { const a = coords.slice(idx, idx + n); idx += n; return a; };
  const emit = (a, b) => {
    const [x1, y1] = tf(a), [x2, y2] = tf(b);
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len > 0 && len >= minLen) out.push([x1, y1, x2, y2]);
  };
  for (const op of subOps || []) {
    if (is(op, 'moveTo')) {
      const [x, y] = take(2);
      cur = [x, y]; subStart = cur;
    } else if (is(op, 'lineTo')) {
      const [x, y] = take(2);
      const p = [x, y];
      if (cur) emit(cur, p);
      cur = p;
    } else if (is(op, 'curveTo')) {
      const [x1, y1, x2, y2, x3, y3] = take(6);
      const p1 = [x1, y1], p2 = [x2, y2], p3 = [x3, y3];
      if (cur) {
        const pts = flattenCubic(cur, p1, p2, p3, 6);
        for (let i = 1; i < pts.length; i++) emit(pts[i - 1], pts[i]);
      }
      cur = p3;
    } else if (is(op, 'closePath')) {
      if (cur && subStart) emit(cur, subStart);
      cur = subStart;
    } else if (is(op, 'rectangle')) {
      const [x, y, w, h] = take(4);
      const p1 = [x, y], p2 = [x + w, y], p3 = [x + w, y + h], p4 = [x, y + h];
      emit(p1, p2); emit(p2, p3); emit(p3, p4); emit(p4, p1);
      cur = p1; subStart = p1;
    }
    // תת-פעולות לא מוכרות (כגון clip) — מדולגות בשקט
  }
  return out;
}

// הופכת opList (fnArray/argsArray) של pdf.js לקטעי קו שטוחים: [layer, x1, y1, x2, y2]
// ביחידות המקור של ה-PDF (נקודות, y למעלה). OPS הוא אובייקט קודי-אופרטור של pdf.js —
// כל חיפוש קוד נעשה דרכו, לעולם לא לפי מספר קשיח.
export function segmentsFromOpList(opList, OPS, { minLen = 1, max = 80000 } = {}) {
  const { fnArray = [], argsArray = [] } = opList || {};
  const has = (name) => OPS[name] !== undefined;
  const is = (fn, name) => has(name) && fn === OPS[name];

  const segs = [];
  const mstack = [];
  let ctm = [1, 0, 0, 1, 0, 0];
  let strokeColor = '#000000', fillColor = '#000000', lineWidth = 1, inText = false;
  let pending = [];

  const commit = (filled) => {
    if (!pending.length) return;
    const layer = layerKey({ strokeColor: filled ? fillColor : strokeColor, lineWidth, filled });
    for (const [x1, y1, x2, y2] of pending) {
      if (segs.length >= max) return;
      segs.push([layer, x1, y1, x2, y2]);
    }
  };

  for (let i = 0; i < fnArray.length && segs.length < max; i++) {
    const fn = fnArray[i], args = argsArray[i];
    if (is(fn, 'save')) mstack.push(ctm);
    else if (is(fn, 'restore')) ctm = mstack.pop() || ctm;
    else if (is(fn, 'transform')) ctm = mulMatrix(args, ctm);
    else if (is(fn, 'beginText')) inText = true;
    else if (is(fn, 'endText')) inText = false;
    else if (is(fn, 'setLineWidth')) lineWidth = args[0];
    else if (is(fn, 'setStrokeRGBColor')) strokeColor = rgbHex(args);
    else if (is(fn, 'setFillRGBColor')) fillColor = rgbHex(args);
    else if (is(fn, 'constructPath')) { if (!inText) pending = buildPath(args, ctm, OPS, minLen); }
    else if (is(fn, 'stroke') || is(fn, 'closeStroke')) { commit(false); pending = []; }
    else if (is(fn, 'fill') || is(fn, 'eoFill')) { commit(true); pending = []; }
    // כל פעולה אחרת — כולל טקסט (בין beginText ל-endText) ותמונות (paintImageXObject וכו') —
    // לא מוכרת כאן ולכן לא מייצרת קטעים
  }
  return segs;
}
