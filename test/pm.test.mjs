import { test } from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, ROLES, canMove, blockers, canCloseStage, progress } from '../js/pm/model.js';
import { t, setLang, missingKeys, LANGS } from '../js/pm/i18n.js';
import { REQUESTS, MEMBERS, PROJECT, VIEWER } from '../js/pm/demo.js';
import { snapWall, WALL_TYPES, billOfMaterials } from '../js/pm/catalog.js';

test('שמונה שלבים, כולל היתרים ורישוי', () => {
  assert.equal(STAGES.length, 8);
  assert.ok(STAGES.some((s) => s.id === 'permits'));
});

test('מחזור החיים של בקשת שינוי חוסם קפיצות לא חוקיות', () => {
  assert.ok(canMove('open', 'inProgress'));
  assert.ok(canMove('done', 'approved'));
  assert.ok(!canMove('open', 'approved'));
  assert.ok(canMove('rejected', 'open'));
});

test('שלב ננעל כל עוד יש בקשה חוסמת', () => {
  assert.ok(blockers(REQUESTS, 'structural').length > 0);
  assert.equal(canCloseStage(PROJECT, REQUESTS, 'structural'), false);
  const cleared = REQUESTS.map((r) => ({ ...r, state: 'approved' }));
  assert.equal(canCloseStage(PROJECT, cleared, 'structural'), true);
});

test('כל שלב, תפקיד ומצב מתורגם לשלוש השפות', () => {
  assert.deepEqual(missingKeys(), {});
  for (const code of Object.keys(LANGS)) {
    setLang(code);
    for (const s of STAGES) assert.notEqual(t('stage.' + s.id), 'stage.' + s.id, `${code}/${s.id}`);
    for (const r of ROLES) assert.notEqual(t('role.' + r), 'role.' + r, `${code}/${r}`);
  }
  setLang('he');
});

test('לכל בקשת שינוי יש טקסט בשלוש השפות', () => {
  for (const q of REQUESTS) {
    for (const code of Object.keys(LANGS)) {
      assert.ok(q.text?.[code]?.title, `${q.id} חסר ${code}`);
      assert.ok(q.text[code].body.length > 10, `${q.id}/${code} גוף קצר מדי`);
    }
    assert.ok(q.text[q.lang], `${q.id} חסרה שפת המקור`);
  }
});

test('כל כותב ואחראי קיימים בצוות', () => {
  const ids = new Set([...MEMBERS.map((m) => m.id), VIEWER.id]);
  for (const q of REQUESTS) {
    assert.ok(ids.has(q.author), q.author);
    assert.ok(ids.has(q.assignee), q.assignee);
  }
});

test('הצמדת קיר בוחרת את הטיפוס הקרוב ומסמנת חריגה', () => {
  const near = snapWall({ a: [0, 0], b: [360, 0], t: 20 });
  assert.equal(near.code, 'TX-EXT-200');
  assert.equal(near.exact, true);
  const off = snapWall({ a: [0, 0], b: [360, 0], t: 33 });
  assert.ok(off.issues.some((i) => i.kind === 'thickness'));
});

test('קיר ארוך מהמפתח המרבי מסומן', () => {
  const long = snapWall({ a: [0, 0], b: [600, 0], t: 20 });
  assert.ok(long.issues.some((i) => i.kind === 'span'));
});

test('רשימת החומרים מסכמת פאנלים וחריגים', () => {
  const bom = billOfMaterials([
    { a: [0, 0], b: [480, 0], t: 20 },
    { a: [0, 0], b: [240, 0], t: 8 },
  ]);
  assert.equal(bom.walls.length, 2);
  assert.ok(bom.profiles.length >= 3);
});

test('התקדמות הפרויקט מחושבת משלבים שהושלמו', () => {
  assert.equal(progress({ done: [] }), 0);
  assert.equal(progress({ done: STAGES.map((s) => s.id) }), 100);
});
