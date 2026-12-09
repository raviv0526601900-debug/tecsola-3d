// קנה מידה: PDF לא נושא יחידות — המודול הזה מחליט כמה ס"מ שווה נקודת PDF אחת.
// מודול טהור, בלי תלות ב-pdf.js או בדפדפן. הצרכן: pdfimport.js (משימה 5).

// נקודת PDF = 1/72 אינץ'; 1 אינץ' = 2.54 ס"מ. קנה מידה 1:S => יחידה = PT_TO_CM * S ס"מ לנקודה.
export const PT_TO_CM = 2.54 / 72;

// יחסי קנה מידה אדריכליים סבירים לתכנית בניין. 1:1 נפסל (כמעט תמיד פרט, לא תכנית מלאה)
// ו-1:100000 נפסל (קנה מידה של מפה, לא של בניין) — כדי שטקסט מקרי לא "ירעיל" את הניחוש.
const MIN_DENOM = 10;
const MAX_DENOM = 1000;

// "1:50", "1 : 100", "1/50", "SCALE 1/100", "קנה מידה 1:50" — רווחים חופשיים מסביב למפריד.
const SCALE_RE = /(\d+)\s*[:\/]\s*(\d+)/;

// מאתר כתובית קנה מידה בטקסט של ה-PDF (items מ-getTextContent, מנורמל ל-{str,x,y}).
export function scaleFromText(items = []) {
  for (const it of items) {
    const str = (it && it.str) || '';
    const m = SCALE_RE.exec(str);
    if (!m) continue;
    const num = parseInt(m[1], 10);
    const den = parseInt(m[2], 10);
    if (num !== 1) continue;
    if (den < MIN_DENOM || den > MAX_DENOM) continue;
    return { unit: PT_TO_CM * den, label: `1:${den}` };
  }
  return null;
}

// מפענח כתובית מידה: מספר שלם 50–2000 (ס"מ) או מספר עשרוני 0.5–20 (מטרים, ×100 לס"מ).
// קפדני בכוונה (regex סגור) כדי לא לתפוס מספרי חדר, קודים וכד'.
function parseDimensionCm(str) {
  const s = ((str || '') + '').trim();
  if (!/^\d+(\.\d{1,3})?$/.test(s)) return null;
  const v = parseFloat(s);
  if (s.includes('.')) return v >= 0.5 && v <= 20 ? v * 100 : null;
  return v >= 50 && v <= 2000 ? v : null;
}

function median(nums) {
  const s = [...nums].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

// גוזר קנה מידה מכתוביות מידה לצד קווי מידה: לכל כתובית מתאימה מאותר הקו הארוך ביותר
// שמרכזו בטווח 30 נק' ממנה; היחס מידה(ס"מ)/אורך(נק') הוא מועמד. מחזיר את החציון רק אם
// לפחות minMatches מועמדים נמצאים בטווח ±5% ממנו (כך בודל/טעות בודדת לא קובעת קנה מידה).
export function scaleFromDimensions(items = [], segs = [], { minMatches = 3 } = {}) {
  const candidates = [];
  for (const it of items) {
    const cm = parseDimensionCm(it && it.str);
    if (cm == null) continue;
    let bestLen = 0;
    for (const seg of segs) {
      const [, x1, y1, x2, y2] = seg;
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      if (Math.hypot(mx - it.x, my - it.y) > 30) continue;
      const len = Math.hypot(x2 - x1, y2 - y1);
      if (len > bestLen) bestLen = len;
    }
    if (bestLen > 0) candidates.push(cm / bestLen);
  }
  if (candidates.length < minMatches) return null;
  const med = median(candidates);
  const matches = candidates.filter((c) => Math.abs(c - med) / med <= 0.05).length;
  if (matches < minMatches) return null;
  const den = Math.round(med / PT_TO_CM);
  return { unit: med, label: `מידות · ≈1:${den}`, matches };
}

// בדיקת היגיון: קנה מידה שגוי בסדר גודל מוציא תכנית בגודל לא סביר — האזהרה החמורה ביותר
// שהפיצ'ר יכול לייצר (מודל שנראה סביר במידה הלא נכונה). מזהירה כשרוחב או גובה התכנית
// חוצים 100 מ' או קטנים מ-1.5 מ'; שותקת אחרת.
export function sanityCheck(unit, bounds) {
  const wPt = bounds.maxX - bounds.minX;
  const hPt = bounds.maxY - bounds.minY;
  const round1 = (n) => Math.round(n * 10) / 10;
  const widthM = round1((wPt * unit) / 100);
  const heightM = round1((hPt * unit) / 100);
  const bad = (m) => m > 100 || m < 1.5;
  let warn = null;
  if (bad(widthM) || bad(heightM)) {
    warn = `קנה המידה נראה חשוד — התכנית יוצאת ברוחב ${widthM} מטר. בדקו או כיילו ידנית.`;
  }
  return { widthM, heightM, warn };
}

// ניחוש כשלא נמצאה כתובית קנה מידה ולא נמצאו מידות: בלי מקבילה אמיתית ל-span של readCad
// (שם span רומז על יחידת השרטוט; ב-PDF ה-span הוא גודל הדף בנקודות, לא גודל הבניין).
// לכן מניחים קנה מידה אדריכלי אופייני לפי גודל הדף: דף גדול (A1/A0) בד"כ מצויר בקנה מידה
// גדול יותר (1:150), דף בינוני (A3/A2) בקנה מידה נפוץ (1:100), דף קטן (A4) בקנה מידה קטן (1:50).
function guessScale(bounds) {
  const span = Math.max(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);
  const denom = span > 1800 ? 150 : span > 900 ? 100 : 50;
  return PT_TO_CM * denom;
}

// סדר ההחלטה: כתובית קנה מידה > מידות מדודות > ניחוש לפי גודל הדף. warn מגיע מ-sanityCheck
// על קנה המידה שנבחר — תמיד, כולל במקרה הניחוש (זה בדיוק המקרה שהכי צריך אזהרה).
export function pickScale(items = [], segs = [], bounds) {
  const text = scaleFromText(items);
  if (text) return { unit: text.unit, source: 'scaleText', label: text.label, warn: sanityCheck(text.unit, bounds).warn };

  const dims = scaleFromDimensions(items, segs);
  if (dims) return { unit: dims.unit, source: 'dimensions', label: dims.label, warn: sanityCheck(dims.unit, bounds).warn };

  const unit = guessScale(bounds);
  const den = Math.round(unit / PT_TO_CM);
  return { unit, source: 'guess', label: `ניחוש · ≈1:${den}`, warn: sanityCheck(unit, bounds).warn };
}
