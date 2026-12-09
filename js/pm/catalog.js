// קטלוג TECSOLA — טיפוסי קיר ופרופילים, והצמדה של קיר מתכנית מיובאת לטיפוס.
//
// ⚠ כל הערכים המסומנים assumed: true הם ערכי הנחה. מצגת המשקיעים שהועברה
// מתארת שיטה (מעטפת מרוכבת, flat-pack, מודולריות) אבל לא מכילה קטלוג.
// המהנדס של החברה ממלא את הקובץ הזה, ושום קוד אחר לא צריך להשתנות.

export const UNITS = 'cm';

export const WALL_TYPES = [
  { code: 'TX-EXT-160', use: 'exterior', t: 16, panelW: 120, maxSpan: 420, assumed: true,
    he: 'מעטפת חיצונית 160', en: 'Exterior shell 160', el: 'Εξωτερικό κέλυφος 160' },
  { code: 'TX-EXT-200', use: 'exterior', t: 20, panelW: 120, maxSpan: 520, assumed: true,
    he: 'מעטפת חיצונית 200', en: 'Exterior shell 200', el: 'Εξωτερικό κέλυφος 200' },
  { code: 'TX-SEP-180', use: 'separating', t: 18, panelW: 120, maxSpan: 450, assumed: true,
    he: 'קיר הפרדה אקוסטי 180', en: 'Acoustic separating 180', el: 'Ακουστικό διαχωριστικό 180' },
  { code: 'TX-INT-120', use: 'service', t: 12, panelW: 120, maxSpan: 380, assumed: true,
    he: 'מחיצת מערכות 120', en: 'Service partition 120', el: 'Διαχωριστικό δικτύων 120' },
  { code: 'TX-INT-80', use: 'partition', t: 8, panelW: 120, maxSpan: 320, assumed: true,
    he: 'מחיצה 80', en: 'Partition 80', el: 'Διαχωριστικό 80' },
];

export const PROFILES = [
  { code: 'TX-U100', role: 'base', assumed: true, he: 'מסילת בסיס', en: 'Base rail', el: 'Οδηγός βάσης' },
  { code: 'TX-H120', role: 'header', assumed: true, he: 'משקוף עליון', en: 'Header', el: 'Ανώφλι' },
  { code: 'TX-C90', role: 'edge', assumed: true, he: 'פרופיל קצה', en: 'Edge profile', el: 'Προφίλ ακμής' },
  { code: 'TX-COR', role: 'corner', assumed: true, he: 'מחבר פינה', en: 'Corner connector', el: 'Γωνιακός σύνδεσμος' },
  { code: 'TX-SPL', role: 'splice', assumed: true, he: 'מחבר אורך', en: 'Splice', el: 'Σύνδεσμος μήκους' },
];

/** פיסת פאנל קצרה מזה נחשבת חיתוך לא כלכלי ומסומנת כחריג. */
export const MIN_CUT = 30;
/** סטייה מרבית בין עובי הקיר בתכנית לעובי הטיפוס, בס"מ. */
export const T_TOLERANCE = 4;

/**
 * מצמיד קיר מיובא לטיפוס מהקטלוג.
 * wall: { a:[x,y], b:[x,y], t } בס"מ — בדיוק מה ש-detectWalls מחזיר.
 * hint: 'exterior' | 'partition' | null — מהשכבה שממנה הקיר הגיע.
 */
export function snapWall(wall, hint = null) {
  const len = Math.hypot(wall.b[0] - wall.a[0], wall.b[1] - wall.a[1]);
  const pool = hint ? WALL_TYPES.filter((w) => w.use === hint) : WALL_TYPES;
  const candidates = (pool.length ? pool : WALL_TYPES)
    .map((type) => ({ type, d: Math.abs(type.t - wall.t) }))
    .sort((x, y) => x.d - y.d);

  const best = candidates[0];
  const issues = [];
  if (best.d > T_TOLERANCE) issues.push({ kind: 'thickness', got: wall.t, nearest: best.type.t });

  const full = Math.floor(len / best.type.panelW);
  const cut = Math.round(len - full * best.type.panelW);
  if (cut > 0 && cut < MIN_CUT) issues.push({ kind: 'offcut', cut });
  if (len > best.type.maxSpan) issues.push({ kind: 'span', len: Math.round(len), max: best.type.maxSpan });

  return {
    code: best.type.code,
    type: best.type,
    length: Math.round(len),
    panels: full,
    cut,
    profiles: profilesFor(best.type, full),
    issues,
    exact: issues.length === 0,
  };
}

function profilesFor(type, panels) {
  const out = [
    { code: 'TX-U100', qty: 1 },
    { code: 'TX-H120', qty: 1 },
    { code: 'TX-C90', qty: 2 },
  ];
  if (panels > 1) out.push({ code: 'TX-SPL', qty: panels - 1 });
  return out;
}

/** סיכום לכל המודל: כמה פאנלים מכל טיפוס, וכמה קירות לא נתפסו נקי. */
export function billOfMaterials(walls, hintOf = () => null) {
  const byType = new Map();
  const byProfile = new Map();
  const exceptions = [];
  for (const w of walls) {
    const s = snapWall(w, hintOf(w));
    const row = byType.get(s.code) || { code: s.code, type: s.type, panels: 0, cuts: 0, length: 0 };
    row.panels += s.panels; row.cuts += s.cut > 0 ? 1 : 0; row.length += s.length;
    byType.set(s.code, row);
    for (const p of s.profiles) byProfile.set(p.code, (byProfile.get(p.code) || 0) + p.qty);
    if (!s.exact) exceptions.push({ wall: w, snap: s });
  }
  return { walls: [...byType.values()], profiles: [...byProfile.entries()], exceptions };
}

/** האם הקטלוג עדיין על ערכי הנחה — הפאנל מציג על זה אזהרה. */
export const CATALOG_IS_ASSUMED = WALL_TYPES.some((w) => w.assumed);
