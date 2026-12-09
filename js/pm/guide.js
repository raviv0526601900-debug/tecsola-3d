// שכבת הסבר להדגמה: טולטיפ על כל אזור, ומדריך מודרך שעובר מודול־מודול.
// הטקסטים כאן ולא ב-i18n כדי שכל הסבר יישב במקום אחד עם היעד שלו.

import { lang } from './i18n.js';

// sel — האזור שמוסבר. tip — טולטיפ קצר בריחוף. title/body — כרטיס המדריך.
export const TOUR = [
  {
    sel: '.tx-stages',
    he: { tip: 'שמונת שלבי הפרויקט', title: 'רצועת השלבים',
      body: 'הדרך מהתכנון ועד מסירת המפתח, מצוירת כחתך בנייה: שלב שהושלם מקווקו, השלב הנוכחי מלא, ושלב שחסום צבוע באדום. לחיצה על שלב מציגה את ההערות שלו — המודל נשאר פתוח ועריך.' },
    en: { tip: 'The eight project stages', title: 'The stage strip',
      body: 'The route from design to handover, drawn as a building section: a finished stage is hatched, the current one is solid, and a blocked one turns red. Click a stage to see its comments — the model stays open and editable.' },
    el: { tip: 'Τα οκτώ στάδια του έργου', title: 'Η λωρίδα σταδίων',
      body: 'Η διαδρομή από τον σχεδιασμό ως την παράδοση, σχεδιασμένη ως τομή: το ολοκληρωμένο στάδιο είναι διαγραμμισμένο, το τρέχον συμπαγές και το μπλοκαρισμένο κόκκινο. Κάντε κλικ σε στάδιο για τα σχόλιά του.' },
  },
  {
    sel: '.tx-team',
    he: { tip: 'הצוות לפי מדינה', title: 'צוות הפרויקט',
      body: 'מנהל הפרויקט והמהנדס בישראל, הקבלן והצוות ההנדסי ביוון, ומהנדס הייצור במפעל. לכל תפקיד הרשאות משלו, וכל אחד עובד בשפה שלו על אותו מודל.' },
    en: { tip: 'The team by country', title: 'The project team',
      body: 'The project manager and engineer in Israel, the contractor and site team in Greece, and the production engineer at the plant. Each role has its own permissions, and everyone works on the same model in their own language.' },
    el: { tip: 'Η ομάδα ανά χώρα', title: 'Η ομάδα του έργου',
      body: 'Ο διαχειριστής και ο μηχανικός στο Ισραήλ, ο εργολάβος και η τεχνική ομάδα στην Ελλάδα, και ο μηχανικός παραγωγής στο εργοστάσιο. Κάθε ρόλος έχει δικά του δικαιώματα.' },
  },
  {
    sel: '.tx-langs',
    he: { tip: 'עברית · אנגלית · יוונית', title: 'שלוש שפות',
      body: 'לחיצה אחת מחליפה את כל הממשק, כולל היפוך הכיוון בין עברית ליוונית. הערה שנכתבה ביוונית מוצגת לישראלי בעברית, עם ציון שהיא תורגמה ומעבר למקור בלחיצה.' },
    en: { tip: 'Hebrew · English · Greek', title: 'Three languages',
      body: 'One click switches the whole interface, including the text direction. A comment written in Greek is shown to the Israeli engineer in Hebrew, marked as translated, with the original one click away.' },
    el: { tip: 'Εβραϊκά · Αγγλικά · Ελληνικά', title: 'Τρεις γλώσσες',
      body: 'Ένα κλικ αλλάζει όλη τη διεπαφή, μαζί με τη φορά του κειμένου. Ένα σχόλιο στα ελληνικά εμφανίζεται στα εβραϊκά, με σήμανση μετάφρασης και το πρωτότυπο ένα κλικ μακριά.' },
  },
  {
    sel: '.tx-drawer',
    he: { tip: 'בקשות השינוי של השלב', title: 'שיחת הפרויקט',
      body: 'כל הערה היא בקשת שינוי עם מחזור חיים — נפתחה, בטיפול, בוצעה, אושרה או נדחתה — עם אחראי ותאריך יעד. בקשה שמסומנת כחוסמת לא מאפשרת לסגור את השלב, וכך התהליך לא נשכח באמצע.' },
    en: { tip: 'The change requests of this stage', title: 'The project conversation',
      body: 'Every comment is a change request with a lifecycle — open, in progress, done, approved or rejected — with an assignee and a due date. A request marked as blocking keeps the stage from closing, so nothing is forgotten halfway.' },
    el: { tip: 'Τα αιτήματα αλλαγής του σταδίου', title: 'Η συζήτηση του έργου',
      body: 'Κάθε σχόλιο είναι αίτημα αλλαγής με κύκλο ζωής — ανοιχτό, σε εξέλιξη, ολοκληρωμένο, εγκεκριμένο ή απορριφθέν — με υπεύθυνο και προθεσμία. Ένα μπλοκαριστικό αίτημα δεν επιτρέπει το κλείσιμο του σταδίου.' },
  },
  {
    sel: '.tx-pin',
    he: { tip: 'הערה מעוגנת לנקודה במודל', title: 'בלוני הסימון',
      body: 'כל בקשת שינוי נעוצה לנקודה במודל התלת־ממדי ונעה איתו כשמסובבים. כך תמיד ברור על איזה קיר מדובר, בלי לתאר אותו במילים ובלי אי־הבנות בין המשרד לאתר.' },
    en: { tip: 'A comment pinned to a point on the model', title: 'The annotation pins',
      body: 'Every change request is pinned to a point on the 3D model and moves with it as you rotate. It is always clear which wall is being discussed, without describing it in words.' },
    el: { tip: 'Σχόλιο καρφιτσωμένο στο μοντέλο', title: 'Οι δείκτες σχολίων',
      body: 'Κάθε αίτημα αλλαγής είναι καρφιτσωμένο σε σημείο του τρισδιάστατου μοντέλου και κινείται μαζί του. Είναι πάντα σαφές για ποιον τοίχο μιλάμε.' },
  },
  {
    sel: '.stage',
    he: { tip: 'המודל התלת־ממדי, פתוח לעריכה', title: 'הבמה',
      body: 'המודל נשאר פתוח ועריך בכל שלב של הפרויקט. אפשר לסובב, להיכנס לסיור בגובה העיניים, ולעבור בין תוכנית דו־ממדית לתלת־ממד בלי לצאת מהפאנל.' },
    en: { tip: 'The 3D model, open for editing', title: 'The stage',
      body: 'The model stays open and editable at every stage of the project. Rotate it, walk through at eye level, and switch between the 2D plan and 3D without leaving the panel.' },
    el: { tip: 'Το τρισδιάστατο μοντέλο, ανοιχτό', title: 'Η σκηνή',
      body: 'Το μοντέλο παραμένει ανοιχτό και επεξεργάσιμο σε κάθε στάδιο. Περιστρέψτε το, περιηγηθείτε σε ύψος ματιού και εναλλάξτε κάτοψη και 3D.' },
  },
  {
    sel: '.rail',
    he: { tip: 'כלי הבנייה', title: 'הבילדר',
      body: 'קירות, חדרים, דלתות, חלונות, רהיטים ומדידה. כל שינוי שמבצעים כאן מתעדכן מיד בכתב הכמויות של הקטלוג, כך שהמחיר והחומרים תמיד תואמים למה שרואים.' },
    en: { tip: 'The building tools', title: 'The builder',
      body: 'Walls, rooms, doors, windows, furniture and measurement. Every change here updates the catalogue bill of materials immediately, so the materials always match what is on screen.' },
    el: { tip: 'Τα εργαλεία σχεδίασης', title: 'Ο builder',
      body: 'Τοίχοι, δωμάτια, πόρτες, παράθυρα, έπιπλα και μέτρηση. Κάθε αλλαγή ενημερώνει αμέσως τον πίνακα υλικών του καταλόγου.' },
  },
  {
    sel: '#btnImport',
    he: { tip: 'תכנית PDF או DWG נכנסת כאן', title: 'ייבוא תכנית',
      body: 'קובץ PDF — וקטורי או סרוק — הופך למודל תלת־ממדי. המערכת מזהה את קנה המידה מהכתובית או מהמידות, מזהה זוגות קווים מקבילים כקירות עם עובי, וסוגרת פינות. הכל קורה בדפדפן והקובץ לא נשלח לשום שרת.' },
    en: { tip: 'A PDF or DWG plan comes in here', title: 'Import a plan',
      body: 'A PDF — vector or scanned — becomes a 3D model. The system reads the scale from the label or the dimensions, detects pairs of parallel lines as walls with thickness, and closes the corners. It all happens in the browser; the file never leaves it.' },
    el: { tip: 'Εδώ εισάγεται σχέδιο PDF ή DWG', title: 'Εισαγωγή σχεδίου',
      body: 'Ένα PDF — διανυσματικό ή σαρωμένο — γίνεται τρισδιάστατο μοντέλο. Το σύστημα διαβάζει την κλίμακα, εντοπίζει παράλληλες γραμμές ως τοίχους και κλείνει τις γωνίες. Όλα στον browser.' },
  },
  {
    sel: '.tx-cat',
    he: { tip: 'כתב הכמויות של הקטלוג', title: 'קטלוג TECSOLA',
      body: 'כל קיר נתפס לטיפוס הקרוב ביותר מהקטלוג שלכם, ומתקבלת רשימת פאנלים ופרופילים. קיר שלא מתאים — עובי שאינו בקטלוג, שארית חיתוך קצרה מדי או מפתח מעבר למותר — מסומן כחריג עוד בשלב התכנון.' },
    en: { tip: 'The catalogue bill of materials', title: 'The TECSOLA catalogue',
      body: 'Every wall snaps to the nearest type in your catalogue, producing a list of panels and profiles. A wall that does not fit — a thickness not in the catalogue, an offcut below the minimum or a span beyond the maximum — is flagged while still in design.' },
    el: { tip: 'Ο πίνακας υλικών του καταλόγου', title: 'Ο κατάλογος TECSOLA',
      body: 'Κάθε τοίχος αντιστοιχίζεται στον πλησιέστερο τύπο του καταλόγου σας και προκύπτει λίστα πάνελ και προφίλ. Όποιος τοίχος δεν ταιριάζει επισημαίνεται ήδη στον σχεδιασμό.' },
  },
];

const UI = {
  he: { guide: 'מדריך', next: 'הבא', prev: 'הקודם', done: 'סיום', of: '{n} מתוך {t}' },
  en: { guide: 'Guide', next: 'Next', prev: 'Back', done: 'Finish', of: '{n} of {t}' },
  el: { guide: 'Οδηγός', next: 'Επόμενο', prev: 'Πίσω', done: 'Τέλος', of: '{n} από {t}' },
};

const txt = (step) => step[lang()] || step.en;
const ui = (k) => (UI[lang()] || UI.en)[k];

let idx = -1;
let host = null;

function clear() {
  document.querySelectorAll('.tx-spot').forEach((n) => n.classList.remove('tx-spot'));
  host?.remove();
  host = null;
}

/** מציב את כרטיס ההסבר ליד היעד, בתוך גבולות המסך. */
function place(card, target) {
  const r = target.getBoundingClientRect();
  const w = 330, gap = 14;
  let top = r.bottom + gap;
  if (top + 190 > innerHeight) top = Math.max(gap, r.top - 190 - gap);
  let left = r.left + r.width / 2 - w / 2;
  left = Math.max(gap, Math.min(left, innerWidth - w - gap));
  card.style.top = `${top}px`;
  card.style.left = `${left}px`;
  card.style.width = `${w}px`;
}

export function showStep(i) {
  clear();
  if (i < 0 || i >= TOUR.length) { idx = -1; return; }
  idx = i;
  const step = TOUR[i];
  const target = document.querySelector(step.sel);
  if (!target) return showStep(i + 1);
  target.classList.add('tx-spot');

  const t = txt(step);
  host = document.createElement('div');
  host.className = 'tx-guide';
  host.innerHTML =
    `<div class="tx-guide-n">${ui('of').replace('{n}', i + 1).replace('{t}', TOUR.length)}</div>` +
    `<h3>${t.title}</h3><p>${t.body}</p>` +
    `<div class="tx-guide-act">` +
    `<button type="button" data-go="-1"${i === 0 ? ' disabled' : ''}>${ui('prev')}</button>` +
    `<button type="button" class="go" data-go="1">${i === TOUR.length - 1 ? ui('done') : ui('next')}</button>` +
    `</div>`;
  host.querySelectorAll('[data-go]').forEach((b) => {
    b.onclick = () => showStep(i + Number(b.dataset.go));
  });
  document.body.append(host);
  place(host, target);
  target.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

export const guideLabel = () => ui('guide');
export const isOpen = () => idx >= 0;
export function toggle() { isOpen() ? clear() : showStep(0); }
export function close() { clear(); idx = -1; }

/** טולטיפים: כל אזור מהמדריך מקבל הסבר קצר בריחוף. */
export function applyTips() {
  for (const step of TOUR) {
    for (const el of document.querySelectorAll(step.sel)) {
      if (el.dataset.txTip === undefined) el.dataset.txTip = '';
      el.dataset.txTip = txt(step).tip;
    }
  }
}

addEventListener('keydown', (e) => {
  if (!isOpen()) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    const fwd = (document.documentElement.dir === 'rtl') === (e.key === 'ArrowLeft');
    showStep(idx + (fwd ? 1 : -1));
  }
});
