// הפאנל עצמו: רצועת שלבים, צוות, שפות, בלוני סימון על המודל ומגירת בקשות.
import { STAGES, blockers, canMove, canCloseStage } from './model.js';
import { t, setLang, lang, LANGS, fmtDate } from './i18n.js';
import { MEMBERS, PROJECT, REQUESTS, VIEWER } from './demo.js';
import { WALL_TYPES, CATALOG_IS_ASSUMED, snapWall } from './catalog.js';
import { setUiLang } from './translate.js';
import * as guide from './guide.js';

const state = {
  project: { ...PROJECT },
  requests: REQUESTS.map((r) => ({ ...r })),
  open: false, sel: null,
  showOriginal: new Set(),   // בקשות שהמשתמש ביקש לראות בשפת המקור
};

/** הטקסט שהקורא רואה: תרגום לשפת הממשק, אלא אם ביקש במפורש את המקור. */
function textOf(q) {
  const to = lang();
  const original = q.text?.[q.lang] || { title: q.title, body: q.body };
  if (state.showOriginal.has(q.id) || q.lang === to) return { ...original, translated: false };
  const t2 = q.text?.[to];
  return t2 ? { ...t2, translated: true } : { ...original, translated: false, missing: true };
}

const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
};
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const member = (id) => MEMBERS.find((m) => m.id === id) || { name: id, latin: id, role: 'client' };
const initials = (m) => (m.latin || m.name).split(/\s+/).map((w) => w[0]).slice(0, 2).join('');

function stageState(id) {
  if (state.project.done.includes(id)) return 'done';
  const first = STAGES.find((s) => !state.project.done.includes(s.id));
  if (first && first.id === id) return blockers(state.requests, id).length ? 'blocked' : 'current';
  return 'next';
}

// ------------------------------------------------------------------ רצועה
function band() {
  const b = el('header', 'tx-band');

  const id = el('div', 'tx-id');
  id.append(el('div', 'tx-mark', '<span dir="ltr">TECSOLA<sup>®</sup></span>'));
  const pr = el('div', 'tx-project');
  pr.append(Object.assign(el('span', 'tx-code', esc(state.project.code)), { dir: 'ltr' }), Object.assign(el('span', 'tx-name', esc(state.project.name)), { dir: 'ltr' }));
  const meta = el('div', 'tx-meta',
    `<span>${t('app.site')} <b>${esc(state.project.site)}</b></span>` +
    `<span>${t('app.area')} <b>${state.project.area} m²</b></span>` +
    `<span>${t('app.target')} <b>${fmtDate(state.project.target || PROJECT.targetAt)}</b></span>`);
  id.append(pr, meta);

  const strip = el('nav', 'tx-stages');
  strip.setAttribute('aria-label', t('app.openPanel'));
  STAGES.forEach((s, i) => {
    const st = stageState(s.id);
    const btn = el('button', 'tx-stage');
    btn.dataset.s = st;
    btn.type = 'button';
    btn.innerHTML = `<span class="tx-nm">${t('stage.' + s.id)}</span>` +
      `<span class="tx-loc">${t('team.' + s.country.toLowerCase())}</span>`;
    btn.title = `${t('app.stageOf', { n: i + 1, total: STAGES.length })} · ${t('stage.' + s.id)}`;
    btn.onclick = () => openDrawer(s.id);
    strip.append(btn);
  });

  const cur = STAGES.findIndex((x) => stageState(x.id) === 'current' || stageState(x.id) === 'blocked');
  const curStage = STAGES[cur < 0 ? STAGES.length - 1 : cur];
  const now = el('div', 'tx-now',
    `<b>${t('stage.' + curStage.id)}</b>` +
    `<span>${t('app.stageOf', { n: (cur < 0 ? STAGES.length : cur + 1), total: STAGES.length })}</span>`);
  now.dataset.s = stageState(curStage.id);
  strip.append(now);

  const right = el('div', 'tx-right');
  const team = el('div', 'tx-team');
  for (const loc of ['IL', 'GR', 'EAST']) {
    const g = el('div', 'tx-group');
    g.append(el('span', null, t('team.' + loc.toLowerCase())));
    const faces = el('div', 'tx-faces');
    for (const m of MEMBERS.filter((x) => x.loc === loc)) {
      const f = el('div', 'tx-face', esc(initials(m)));
      f.dataset.role = m.role;
      f.title = `${m.name} — ${t('role.' + m.role)}`;
      faces.append(f);
    }
    g.append(faces);
    team.append(g);
  }

  const langs = el('div', 'tx-langs');
  for (const [code, cfg] of Object.entries(LANGS)) {
    const bt = el('button', null, code === 'he' ? 'עב' : code === 'el' ? 'ΕΛ' : 'EN');
    bt.type = 'button';
    bt.setAttribute('aria-pressed', String(code === lang()));
    bt.title = cfg.name;
    bt.onclick = () => { setLang(code); setUiLang(code); render(); };
    langs.append(bt);
  }

  const blocking = state.requests.filter((r) => r.blocking && ['open', 'inProgress', 'done'].includes(r.state)).length;
  const open = el('button', 'tx-open', `${t('cr.title')}${blocking ? ` <span class="tx-count">${blocking}</span>` : ''}`);
  open.type = 'button';
  open.onclick = () => openDrawer();

  const who = el('div', 'tx-you');
  who.innerHTML = `<div class="tx-face" data-role="${VIEWER.role}">${esc(initials(VIEWER))}</div>` +
    `<div class="tx-who"><b>${esc(VIEWER.name)}</b><span>${t('role.' + VIEWER.role)} · ${esc(VIEWER.org)}</span></div>`;

  const help = el('button', 'tx-open tx-help', guide.guideLabel());
  help.type = 'button';
  help.setAttribute('aria-pressed', String(guide.isOpen()));
  // render() בונה מחדש את הרצועה ומוחק את ההדגשה, ולכן הוא קודם לפתיחה
  help.onclick = () => {
    if (guide.isOpen()) { guide.close(); render(); }
    else { render(); guide.showStep(0); }
  };

  right.append(team, langs, help, open, who);
  b.append(id, strip, right);
  return b;
}


// --------------------------------------------------------- שורת הפעולות
// הסרגל הישן של העורך מוסתר בהדגמה; הכפתורים שנשארו רלוונטיים מוצגים כאן
// ומפעילים את הפקדים המקוריים, כך שכל התנהגות העורך נשמרת.
const SEG = [['plan', 'תוכנית'], ['split', 'מפוצל'], ['3d', 'תלת־ממד']];

// אותו קו שרטוט של שאר הממשק, ולא תווי חץ טיפוגרפיים
const ICON = {
  undo: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  redo: '<svg viewBox="0 0 24 24"><path d="m15 14 5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/></svg>',
};

function proxy(sel) {
  const t = document.querySelector(sel);
  if (t) t.click();
}

function actions() {
  const bar = el('div', 'tx-actions');

  const name = el('div', 'tx-model');
  const title = document.getElementById('title');
  name.innerHTML = `<b>${esc(title?.value || '')}</b><span>${esc(document.getElementById('saveState')?.textContent || '')}</span>`;

  const hist = el('div', 'tx-grp');
  for (const [id, icon] of [['btnUndo', ICON.undo], ['btnRedo', ICON.redo]]) {
    const b = el('button', 'tx-act tx-icon', icon);
    b.type = 'button';
    b.title = id === 'btnUndo' ? 'ביטול (Ctrl+Z)' : 'חזרה (Ctrl+Y)';
    b.disabled = !!document.getElementById(id)?.disabled;
    b.onclick = () => { proxy('#' + id); render(); };
    hist.append(b);
  }

  const seg = el('div', 'tx-seg');
  const cur = document.getElementById('app')?.className || '';
  for (const [v, label] of SEG) {
    const b = el('button', null, label);
    b.type = 'button';
    b.setAttribute('aria-pressed', String(cur.includes('view-' + v)));
    b.onclick = () => {
      document.querySelectorAll('.seg [data-view]').forEach((x) => { if (x.dataset.view === v) x.click(); });
      render();
    };
    seg.append(b);
  }

  const ops = el('div', 'tx-grp');
  for (const [id, label, cls] of [['btnImport', 'ייבוא תכנית', 'go'], ['btnExport', 'ייצוא', '']]) {
    const b = el('button', 'tx-act ' + cls, label);
    b.type = 'button';
    b.onclick = () => proxy('#' + id);
    ops.append(b);
  }

  bar.append(name, el('div', 'tx-fill'), hist, seg, ops);
  return bar;
}

// ------------------------------------------------------------- בלוני סימון
let pinEls = [];
let pinLoop = 0;

/** נקודת העוגן של הבקשה בעולם: אמצע הקיר שאליו היא מתייחסת, בגובה שנקבע. */
function worldOf(q) {
  const walls = window.__app?.scene?.walls || [];
  if (q.at && walls.length) {
    const w = walls[q.at.wall % walls.length];
    return [(w.a[0] + w.b[0]) / 2, q.at.h ?? 150, (w.a[1] + w.b[1]) / 2];
  }
  return null;
}

function pins() {
  const wrap = el('div', 'tx-pins');
  pinEls = [];
  for (const q of state.requests) {
    const p = el('button', 'tx-pin' + (state.sel === q.id ? ' on' : ''), String(q.n));
    p.type = 'button';
    p.dataset.blocking = q.blocking ? '1' : '0';
    p.dataset.state = q.state;
    p.title = textOf(q).title;
    p.onclick = () => { state.sel = q.id; openDrawer(q.stage); };
    wrap.append(p);
    pinEls.push({ q, el: p });
  }
  return wrap;
}

/** הטלת נקודה בעולם ל-NDC. מחושב ידנית כדי לא לייבא עוד עותק של three. */
function project([x, y, z], cam) {
  const v = cam.matrixWorldInverse.elements, p = cam.projectionMatrix.elements;
  const ex = v[0] * x + v[4] * y + v[8] * z + v[12];
  const ey = v[1] * x + v[5] * y + v[9] * z + v[13];
  const ez = v[2] * x + v[6] * y + v[10] * z + v[14];
  const cx = p[0] * ex + p[4] * ey + p[8] * ez + p[12];
  const cy = p[1] * ex + p[5] * ey + p[9] * ez + p[13];
  const cw = p[3] * ex + p[7] * ey + p[11] * ez + p[15];
  if (!cw || cw <= 0) return null;          // מאחורי המצלמה
  return [cx / cw, cy / cw];
}

/** מצמיד כל בלון לנקודה שלו במודל, פריים אחר פריים, כך שהוא נע עם הסיבוב. */
function placePins() {
  const view = window.__app?._view;
  const cam = view?.camera, host = view?.el;
  if (!cam || !host || !pinEls.length) return;
  const w = host.clientWidth, h = host.clientHeight;
  for (const { q, el: node } of pinEls) {
    const wp = worldOf(q);
    if (!wp) { node.hidden = true; continue; }
    const ndc = project(wp, cam);
    node.hidden = !ndc;
    if (!ndc) continue;
    node.style.left = `${(ndc[0] * 0.5 + 0.5) * w}px`;
    node.style.top = `${(-ndc[1] * 0.5 + 0.5) * h}px`;
  }
}

let pinBound = false;
function startPinLoop() {
  placePins();
  if (!pinBound) {
    // המסלול העיקרי הוא אירוע הבקרה; ה-rAF הוא רשת ביטחון לאנימציות
    window.__app?._view?.controls?.addEventListener?.('change', placePins);
    pinBound = true;
  }
  if (pinLoop) return;
  const tick = () => { placePins(); pinLoop = requestAnimationFrame(tick); };
  pinLoop = requestAnimationFrame(tick);
}

// ----------------------------------------------------------------- מגירה
const docked = () => document.body.classList.contains('tx-demo');

function drawer() {
  const d = el('aside', 'tx-drawer' + (state.open || docked() ? ' on' : '') + (docked() ? ' tx-docked' : ''));
  d.setAttribute('role', 'complementary');

  const stageId = state.stage || STAGES.find((s) => !state.project.done.includes(s.id))?.id;
  const inStage = state.requests.filter((r) => r.stage === stageId);
  const blk = blockers(state.requests, stageId);

  const head = el('div', 'tx-dhead',
    `<h2>${t('cr.title')} — ${t('stage.' + stageId)}</h2>` +
    `<p>${blk.length ? t('cr.blocked', { n: blk.length }) : t('cr.none')}</p>`);
  const x = el('button', 'tx-close', '✕');
  x.type = 'button';
  x.setAttribute('aria-label', t('act.cancel'));
  x.onclick = () => { state.open = false; render(); };
  head.append(x);

  const list = el('div', 'tx-list');
  if (!inStage.length) list.append(el('p', 'tx-empty', t('cr.noneAll')));
  for (const q of inStage) list.append(card(q));

  d.append(head, list, catalogBlock());
  if (canCloseStage(state.project, state.requests, stageId) && !state.project.done.includes(stageId)) {
    const foot = el('div', 'tx-cat');
    const go = el('button', 'tx-open', t('cr.closeStage'));
    go.type = 'button';
    go.onclick = () => { state.project.done = [...state.project.done, stageId]; state.stage = null; render(); };
    foot.append(go);
    d.append(foot);
  }
  return d;
}

function card(q) {
  const c = el('div', 'tx-cr' + (state.sel === q.id ? ' on' : ''));
  c.dataset.blocking = q.blocking ? '1' : '0';
  c.onclick = () => { state.sel = q.id; render(); };

  const top = el('div', 'tx-cr-top');
  top.append(el('span', 'tx-n', String(q.n)));
  const st = el('span', 'tx-state', t('state.' + q.state));
  st.dataset.v = q.state;
  top.append(st);
  if (q.blocking) top.append(el('span', 'tx-block', '● ' + t('cr.blocking')));

  const who = member(q.author);
  const asg = member(q.assignee);
  const foot = el('div', 'tx-cr-foot',
    `<span>${esc(who.name)} · ${t('role.' + who.role)}</span>` +
    `<span>${t('cr.assignee')}: ${esc(asg.name)}</span>` +
    `<span>${t('cr.due')} ${fmtDate(q.due)}</span>`);

  const tx = textOf(q);
  const body = el('p', null, esc(tx.body));
  body.dir = LANGS[tx.translated ? lang() : q.lang].dir;
  c.append(top, el('h3', null, esc(tx.title)), body, foot);

  if (q.lang !== lang()) {
    const row = el('div', 'tx-tr');
    if (tx.translated) row.append(el('span', null, t('tr.auto', { from: t('lang.' + q.lang) })));
    const sw = el('button', null, tx.translated ? t('tr.original') : t('tr.translated'));
    sw.type = 'button';
    sw.onclick = (e) => {
      e.stopPropagation();
      if (state.showOriginal.has(q.id)) state.showOriginal.delete(q.id); else state.showOriginal.add(q.id);
      render();
    };
    row.append(sw);
    c.append(row);
  }

  const acts = el('div', 'tx-acts');
  const move = (to, label, cls) => {
    if (!canMove(q.state, to)) return;
    const b = el('button', cls, label);
    b.type = 'button';
    b.onclick = (e) => { e.stopPropagation(); q.state = to; render(); };
    acts.append(b);
  };
  move('inProgress', t('act.start'), '');
  move('done', t('act.markDone'), '');
  move('approved', t('act.approve'), 'go');
  move('rejected', t('act.reject'), 'no');
  move('open', t('cr.reopen'), '');
  if (acts.children.length) c.append(acts);
  return c;
}

function catalogBlock() {
  const box = el('details', 'tx-cat');
  box.open = false;
  const sum = el('summary', null, t('cat.title'));
  box.append(sum);
  if (CATALOG_IS_ASSUMED) box.append(el('p', 'tx-assumed', '▲ ' + t('cat.assumed')));

  // דוגמה חיה: הקירות של המודל הפתוח, מוצמדים לקטלוג
  const walls = readWalls();
  const rows = new Map();
  for (const w of walls) {
    const s = snapWall(w);
    const r = rows.get(s.code) || { code: s.code, panels: 0, len: 0, bad: 0 };
    r.panels += s.panels; r.len += s.length; r.bad += s.exact ? 0 : 1;
    rows.set(s.code, r);
  }
  const bad = [...rows.values()].reduce((n, r) => n + r.bad, 0);
  if (bad) sum.insertAdjacentHTML('beforeend', ` <span class="tx-bad">${bad} ${t('cat.exceptions')}</span>`);
  const tbl = el('table', 'tx-bom',
    `<thead><tr><th>${t('cat.title')}</th><th>${t('cat.panels')}</th><th>m</th><th>${t('cat.exceptions')}</th></tr></thead>`);
  const tb = el('tbody');
  if (!rows.size) {
    tb.innerHTML = `<tr><td colspan="4" style="color:var(--tx-dim);padding:8px 0">${WALL_TYPES.length} ${t('cat.title')}</td></tr>`;
  }
  for (const r of rows.values()) {
    tb.append(el('tr', null,
      `<td>${esc(r.code)}</td><td>${r.panels}</td><td>${(r.len / 100).toFixed(1)}</td>` +
      `<td${r.bad ? ' style="color:var(--tx-flag)"' : ''}>${r.bad || '—'}</td>`));
  }
  tbl.append(tb);
  box.append(tbl);
  return box;
}

/** קורא את קירות המודל הפתוח בעורך, אם הוא נגיש. */
function readWalls() {
  const sc = (window.__app || window.app)?.scene;
  if (!sc?.walls?.length) return [];
  return sc.walls.map((w) => ({ a: w.a, b: w.b, t: w.t }));
}

// ------------------------------------------------------------------ רינדור
function openDrawer(stageId) {
  state.stage = stageId || state.stage;
  state.open = true;
  render();
}

let mounted = false;
export function render() {
  const app = document.getElementById('app') || document.body;
  document.querySelectorAll('.tx-band, .tx-actions, .tx-pins, .tx-drawer').forEach((n) => n.remove());
  if (document.body.classList.contains('tx-demo')) app.prepend(actions());
  app.prepend(band());
  const dr = drawer();
  if (docked()) (document.querySelector('.body') || document.body).append(dr);
  else document.body.append(dr);
  (document.querySelector('.view3d') || document.querySelector('.pane-3d') || document.body).append(pins());
  startPinLoop();
  guide.applyTips();
  if (!mounted) {
    document.body.classList.add('tx-on');
    addEventListener('resize', () => render());
    mounted = true;
  }
}

/** בביקור הראשון המדריך נפתח מעצמו; אחר כך רק בלחיצה על "מדריך".
    ?guide=1 כופה פתיחה (שימושי בהדגמה חיה), ?guide=0 מדלג. */
function openGuideOnce() {
  const q = new URLSearchParams(location.search).get('guide');
  if (q === '0') return;
  let seen = false;
  try { seen = localStorage.getItem('tx-guide-seen') === '1'; } catch (_) {}
  if (q !== '1' && seen) return;
  try { localStorage.setItem('tx-guide-seen', '1'); } catch (_) {}
  requestAnimationFrame(() => guide.showStep(0));
}

export function mount() {
  setLang('he');
  setUiLang('he');
  if (document.body.classList.contains('tx-demo')) state.open = true;
  render();
  // הפאנל שינה את גובה האזור אחרי שהעורך כבר מדד את עצמו.
  // ה-ResizeObserver של התלת־ממד לא תמיד תופס את זה, אז מודדים מחדש במפורש.
  const refit = () => {
    const a = window.__app;
    try { a?._view?.resize?.(); a?._plan?.resize?.(); } catch (_) {}
    try { a?._view?.fit?.(a.scene); a?._plan?.fit?.(); } catch (_) {}
  };
  // טיימרים נחנקים בלשונית מוסתרת, לכן נתלים באירועים אמיתיים בלבד
  requestAnimationFrame(() => { dispatchEvent(new Event('resize')); refit(); });
  // אירוע load כבר חלף כשהמודול נטען דינמית, ולכן בודקים את המצב במקום להמתין
  if (document.readyState === 'complete') { refit(); openGuideOnce(); }
  else addEventListener('load', () => { render(); refit(); openGuideOnce(); }, { once: true });
  const host = document.querySelector('.view3d');
  if (host) new ResizeObserver(() => refit()).observe(host);
}
