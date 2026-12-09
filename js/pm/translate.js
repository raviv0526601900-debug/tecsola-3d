// שכבת תרגום לממשק הקיים של העורך.
//
// העורך נכתב בעברית קשיחה, ולכן במקום לפרק אותו למפתחות אנחנו מתרגמים את
// ה-DOM עצמו: הטקסט המקורי נשמר על הצומת, וכל החלפת שפה מתרגמת מחדש מהמקור.
// מה שאין לו תרגום נשאר בעברית, ולכן המסך אף פעם לא נשבר באמצע.

import { DICT } from './ui-dict.js';

const ATTRS = ['title', 'placeholder', 'aria-label'];
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'CANVAS', 'SVG', 'PATH', 'TEXTAREA']);
// הפאנל של TECSOLA כבר מתורגם דרך i18n ואין לגעת בו
// שורת הפעולות מעתיקה כיתובים מהעורך, ולכן היא עוברת דרך המילון כמוהו
const SKIP_SEL = '.tx-band, .tx-drawer, .tx-pins';

const orig = new WeakMap();
let current = 'he';
let observer = null;

// מחרוזות שנבנות בזמן ריצה — מספרים עם יחידות, סיכומים ורמזים — אינן יכולות
// לשבת במילון, ולכן יש להן כללים.
const UNIT = { 'מ"ר': { en: 'm²', el: 'm²' }, 'ס"מ': { en: 'cm', el: 'cm' },
               'מ"מ': { en: 'mm', el: 'mm' }, "מ'": { en: 'm', el: 'm' } };
const N = '[\\d.,]+';
const PATTERNS = [
  [new RegExp(`^(${N})\\s*×\\s*(${N})\\s*ס"מ$`), (m, c) => `${m[1]} × ${m[2]} ${UNIT['ס"מ'][c]}`],
  [new RegExp(`^(${N})\\s*ס"מ\\s*×\\s*(${N})\\s*ס"מ$`), (m, c) => `${m[1]} × ${m[2]} ${UNIT['ס"מ'][c]}`],
  [new RegExp(`^(${N})\\s*(מ"ר|ס"מ|מ"מ|מ')$`), (m, c) => `${m[1]} ${UNIT[m[2]][c]}`],
  [new RegExp(`^סה"כ\\s+(.+)$`), (m, c) => `${c === 'el' ? 'Σύνολο' : 'Total'} ${translateOne(m[1], c) ?? m[1]}`],
  [new RegExp(`^הצמדה\\s+(.+?)\\s*·\\s*Shift לדיוק של מ"מ$`),
    (m, c) => c === 'el' ? `Κούμπωμα ${translateOne(m[1], c) ?? m[1]} · Shift για ακρίβεια mm`
                         : `Snap ${translateOne(m[1], c) ?? m[1]} · Shift for mm precision`],
  [new RegExp(`^אדריכלות · גובה קירות (${N}) ס"מ$`),
    (m, c) => c === 'el' ? `Αρχιτεκτονική · ύψος τοίχων ${m[1]} cm` : `Architecture · wall height ${m[1]} cm`],
  // קידומת אימוג'י: מתרגמים רק את הטקסט שאחריה
  [/^([^\p{L}\p{N}]+)\s*(.+)$/u, (m, c) => { const r = translateOne(m[2].trim(), c); return r ? `${m[1]}${r}` : null; }],
  // שורת הסיכום התחתונה
  [new RegExp(`^(${N}) חדרים · (${N}) מ"ר · (${N}) קירות · (${N}) פתחים · (${N}) רכיבים$`),
    (m, c) => c === 'el'
      ? `${m[1]} δωμάτια · ${m[2]} m² · ${m[3]} τοίχοι · ${m[4]} ανοίγματα · ${m[5]} στοιχεία`
      : `${m[1]} rooms · ${m[2]} m² · ${m[3]} walls · ${m[4]} openings · ${m[5]} items`],
];

function translateOne(t, c) {
  const hit = DICT[t];
  if (hit && hit[c]) return hit[c];
  for (const [re, fn] of PATTERNS) {
    const m = t.match(re);
    if (!m) continue;
    const out = fn(m, c);
    if (out) return out;
  }
  return null;
}

const lookup = (s) => {
  const t = s.trim();
  if (!t) return null;
  const to = translateOne(t, current);
  return to ? s.replace(t, to) : null;
};

function inSkip(node) {
  const e = node.nodeType === 1 ? node : node.parentElement;
  return !e || SKIP_TAGS.has(e.tagName) || e.closest(SKIP_SEL) !== null;
}

function textNode(n) {
  if (inSkip(n)) return;
  if (!orig.has(n)) {
    if (!/[֐-׿]/.test(n.nodeValue)) return;   // רק טקסט עברי נרשם
    orig.set(n, n.nodeValue);
  }
  const src = orig.get(n);
  const out = current === 'he' ? src : (lookup(src) ?? src);
  if (n.nodeValue !== out) n.nodeValue = out;
}

function element(e) {
  if (inSkip(e)) return;
  for (const a of ATTRS) {
    if (!e.hasAttribute(a)) continue;
    const key = '__tx_' + a;
    if (!orig.has(e)) orig.set(e, {});
    const store = orig.get(e);
    if (!(key in store)) {
      const v = e.getAttribute(a);
      if (!/[֐-׿]/.test(v)) continue;
      store[key] = v;
    }
    const src = store[key];
    const out = current === 'he' ? src : (lookup(src) ?? src);
    if (e.getAttribute(a) !== out) e.setAttribute(a, out);
  }
}

export function translate(root = document.body) {
  if (!root) return;
  if (root.nodeType === 1) element(root);
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
  let n;
  while ((n = walker.nextNode())) {
    if (n.nodeType === 3) textNode(n);
    else element(n);
  }
}

/** מחליף שפה ומתרגם את כל המסך, כולל מה שייווצר מכאן והלאה. */
export function setUiLang(code) {
  current = code;
  translate(document.body);
  if (!observer) {
    observer = new MutationObserver((muts) => {
      if (current === 'he') return;
      for (const m of muts) {
        if (m.type === 'characterData') textNode(m.target);
        else for (const node of m.addedNodes) {
          if (node.nodeType === 3) textNode(node);
          else if (node.nodeType === 1) translate(node);
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
}

export const missing = () => {
  const out = new Set();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walker.nextNode())) {
    const t = n.nodeValue.trim();
    if (t && /[֐-׿]/.test(t) && !DICT[t] && !inSkip(n)) out.add(t);
  }
  return [...out];
};
