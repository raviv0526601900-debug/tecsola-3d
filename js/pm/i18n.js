// שלוש שפות: עברית (RTL), אנגלית ויוונית (LTR).
// מפתח חסר בשפה נופל לאנגלית, כדי שמסך לא יישבר באמצע פגישה.

export const LANGS = {
  he: { name: 'עברית',    dir: 'rtl', locale: 'he-IL' },
  en: { name: 'English',  dir: 'ltr', locale: 'en-GB' },
  el: { name: 'Ελληνικά', dir: 'ltr', locale: 'el-GR' },
};

const DICT = {
  he: {
    'app.project': 'פרויקט',
    'app.stageOf': 'שלב {n} מתוך {total}',
    'app.progress': 'התקדמות',
    'app.openPanel': 'ניהול פרויקט',

    'stage.design': 'תכנון',
    'stage.permits': 'היתרים ורישוי',
    'stage.structural': 'בדיקה הנדסית',
    'stage.release': 'אישור לייצור',
    'stage.production': 'ייצור',
    'stage.shipping': 'שילוח',
    'stage.assembly': 'הרכבה באתר',
    'stage.handover': 'מסירת מפתח',

    'role.pm': 'מנהל פרויקט',
    'role.structural': 'מהנדס קונסטרוקציה',
    'role.production': 'מהנדס ייצור',
    'role.contractor': 'קבלן מבצע',
    'role.siteTeam': 'צוות הנדסי באתר',
    'role.client': 'לקוח',

    'state.open': 'נפתחה',
    'state.inProgress': 'בטיפול',
    'state.done': 'בוצעה',
    'state.approved': 'אושרה',
    'state.rejected': 'נדחתה',

    'cr.title': 'בקשות שינוי',
    'cr.new': 'בקשת שינוי חדשה',
    'cr.blocking': 'חוסמת מעבר שלב',
    'cr.assignee': 'אחראי',
    'cr.due': 'יעד',
    'cr.anchor': 'מעוגנת למודל',
    'cr.none': 'אין בקשות פתוחות בשלב הזה. אפשר לסגור אותו.',
    'cr.noneAll': 'עדיין לא נפתחו בקשות שינוי. סמנו נקודה במודל כדי לפתוח אחת.',
    'cr.blocked': '{n} בקשות חוסמות את סגירת השלב',
    'cr.closeStage': 'סגירת השלב',
    'cr.reopen': 'פתיחה מחדש',

    'team.title': 'צוות הפרויקט',
    'team.il': 'ישראל',
    'team.gr': 'יוון',
    'team.east': 'מפעל הייצור',

    'act.approve': 'אישור',
    'act.reject': 'דחייה',
    'act.start': 'התחלת טיפול',
    'act.markDone': 'סימון כבוצע',
    'act.cancel': 'ביטול',
    'act.save': 'שמירה',
  },

  en: {
    'app.project': 'Project',
    'app.stageOf': 'Stage {n} of {total}',
    'app.progress': 'Progress',
    'app.openPanel': 'Project management',

    'stage.design': 'Design',
    'stage.permits': 'Permits and licensing',
    'stage.structural': 'Engineering review',
    'stage.release': 'Release to production',
    'stage.production': 'Production',
    'stage.shipping': 'Shipping',
    'stage.assembly': 'Site assembly',
    'stage.handover': 'Handover',

    'role.pm': 'Project manager',
    'role.structural': 'Structural engineer',
    'role.production': 'Production engineer',
    'role.contractor': 'Main contractor',
    'role.siteTeam': 'Site engineering team',
    'role.client': 'Client',

    'state.open': 'Open',
    'state.inProgress': 'In progress',
    'state.done': 'Done',
    'state.approved': 'Approved',
    'state.rejected': 'Rejected',

    'cr.title': 'Change requests',
    'cr.new': 'New change request',
    'cr.blocking': 'Blocks the stage',
    'cr.assignee': 'Assignee',
    'cr.due': 'Due',
    'cr.anchor': 'Pinned to the model',
    'cr.none': 'No open requests in this stage. You can close it.',
    'cr.noneAll': 'No change requests yet. Pin a point on the model to open one.',
    'cr.blocked': '{n} requests block this stage',
    'cr.closeStage': 'Close stage',
    'cr.reopen': 'Reopen',

    'team.title': 'Project team',
    'team.il': 'Israel',
    'team.gr': 'Greece',
    'team.east': 'Production plant',

    'act.approve': 'Approve',
    'act.reject': 'Reject',
    'act.start': 'Start work',
    'act.markDone': 'Mark done',
    'act.cancel': 'Cancel',
    'act.save': 'Save',
  },

  el: {
    'app.project': 'Έργο',
    'app.stageOf': 'Στάδιο {n} από {total}',
    'app.progress': 'Πρόοδος',
    'app.openPanel': 'Διαχείριση έργου',

    'stage.design': 'Σχεδιασμός',
    'stage.permits': 'Άδειες και αδειοδότηση',
    'stage.structural': 'Τεχνικός έλεγχος',
    'stage.release': 'Έγκριση παραγωγής',
    'stage.production': 'Παραγωγή',
    'stage.shipping': 'Αποστολή',
    'stage.assembly': 'Συναρμολόγηση στο εργοτάξιο',
    'stage.handover': 'Παράδοση',

    'role.pm': 'Διαχειριστής έργου',
    'role.structural': 'Στατικός μηχανικός',
    'role.production': 'Μηχανικός παραγωγής',
    'role.contractor': 'Ανάδοχος εργολάβος',
    'role.siteTeam': 'Τεχνική ομάδα εργοταξίου',
    'role.client': 'Πελάτης',

    'state.open': 'Ανοιχτό',
    'state.inProgress': 'Σε εξέλιξη',
    'state.done': 'Ολοκληρώθηκε',
    'state.approved': 'Εγκρίθηκε',
    'state.rejected': 'Απορρίφθηκε',

    'cr.title': 'Αιτήματα αλλαγής',
    'cr.new': 'Νέο αίτημα αλλαγής',
    'cr.blocking': 'Μπλοκάρει το στάδιο',
    'cr.assignee': 'Υπεύθυνος',
    'cr.due': 'Προθεσμία',
    'cr.anchor': 'Καρφιτσωμένο στο μοντέλο',
    'cr.none': 'Δεν υπάρχουν ανοιχτά αιτήματα σε αυτό το στάδιο. Μπορείτε να το κλείσετε.',
    'cr.noneAll': 'Δεν υπάρχουν ακόμη αιτήματα αλλαγής. Καρφιτσώστε ένα σημείο στο μοντέλο.',
    'cr.blocked': '{n} αιτήματα μπλοκάρουν αυτό το στάδιο',
    'cr.closeStage': 'Κλείσιμο σταδίου',
    'cr.reopen': 'Επαναφορά',

    'team.title': 'Ομάδα έργου',
    'team.il': 'Ισραήλ',
    'team.gr': 'Ελλάδα',
    'team.east': 'Εργοστάσιο παραγωγής',

    'act.approve': 'Έγκριση',
    'act.reject': 'Απόρριψη',
    'act.start': 'Έναρξη εργασίας',
    'act.markDone': 'Ολοκληρώθηκε',
    'act.cancel': 'Ακύρωση',
    'act.save': 'Αποθήκευση',
  },
};

// מונחי הקטלוג והפעילות — נוספים כדי לשמור על גוש התרגום הראשי קריא.
const EXTRA = {
  he: {
    'tr.auto': 'תורגם מ{from}', 'tr.original': 'הצגת המקור', 'tr.translated': 'הצגת התרגום',
    'lang.he': 'עברית', 'lang.en': 'אנגלית', 'lang.el': 'יוונית',
    'user.you': 'מחובר',
    'app.site': 'אתר', 'app.area': 'שטח', 'app.target': 'יעד מסירה',
    'cat.title': 'קטלוג TECSOLA', 'cat.panels': 'פאנלים', 'cat.profiles': 'פרופילים',
    'cat.exceptions': 'חריגים', 'cat.exact': 'נתפס לקטלוג',
    'cat.assumed': 'ערכי הנחה — ממתין לקטלוג ההנדסי של החברה',
    'cat.thickness': 'עובי {got} ס״מ אינו בקטלוג. הקרוב: {nearest} ס״מ',
    'cat.offcut': 'שארית חיתוך {cut} ס״מ — קצרה מהמינימום',
    'cat.span': 'אורך {len} ס״מ מעבר למפתח המרבי {max} ס״מ',
    'activity.title': 'פעילות אחרונה',
    'activity.opened': 'פתח בקשה', 'activity.started': 'התחיל טיפול',
    'activity.done': 'סימן כבוצע', 'activity.closedStage': 'סגר שלב',
  },
  en: {
    'tr.auto': 'Translated from {from}', 'tr.original': 'Show original', 'tr.translated': 'Show translation',
    'lang.he': 'Hebrew', 'lang.en': 'English', 'lang.el': 'Greek',
    'user.you': 'Signed in',
    'app.site': 'Site', 'app.area': 'Area', 'app.target': 'Handover target',
    'cat.title': 'TECSOLA catalogue', 'cat.panels': 'Panels', 'cat.profiles': 'Profiles',
    'cat.exceptions': 'Exceptions', 'cat.exact': 'Matched to catalogue',
    'cat.assumed': 'Assumed values — awaiting the company engineering catalogue',
    'cat.thickness': '{got} cm is not in the catalogue. Nearest: {nearest} cm',
    'cat.offcut': '{cut} cm offcut — below the minimum',
    'cat.span': '{len} cm exceeds the {max} cm maximum span',
    'activity.title': 'Recent activity',
    'activity.opened': 'opened a request', 'activity.started': 'started work',
    'activity.done': 'marked done', 'activity.closedStage': 'closed a stage',
  },
  el: {
    'tr.auto': 'Μεταφράστηκε από {from}', 'tr.original': 'Εμφάνιση πρωτοτύπου', 'tr.translated': 'Εμφάνιση μετάφρασης',
    'lang.he': 'εβραϊκά', 'lang.en': 'αγγλικά', 'lang.el': 'ελληνικά',
    'user.you': 'Συνδεδεμένος',
    'app.site': 'Τοποθεσία', 'app.area': 'Εμβαδόν', 'app.target': 'Στόχος παράδοσης',
    'cat.title': 'Κατάλογος TECSOLA', 'cat.panels': 'Πάνελ', 'cat.profiles': 'Προφίλ',
    'cat.exceptions': 'Εξαιρέσεις', 'cat.exact': 'Αντιστοιχίστηκε στον κατάλογο',
    'cat.assumed': 'Υποθετικές τιμές — εκκρεμεί ο τεχνικός κατάλογος',
    'cat.thickness': 'Το πάχος {got} cm δεν υπάρχει στον κατάλογο. Πλησιέστερο: {nearest} cm',
    'cat.offcut': 'Υπόλειμμα κοπής {cut} cm — κάτω από το ελάχιστο',
    'cat.span': 'Μήκος {len} cm πάνω από το μέγιστο άνοιγμα {max} cm',
    'activity.title': 'Πρόσφατη δραστηριότητα',
    'activity.opened': 'άνοιξε αίτημα', 'activity.started': 'ξεκίνησε εργασία',
    'activity.done': 'ολοκλήρωσε', 'activity.closedStage': 'έκλεισε στάδιο',
  },
};
for (const code of Object.keys(EXTRA)) Object.assign(DICT[code], EXTRA[code]);

let current = 'he';

export function setLang(code) {
  if (!LANGS[code]) return current;
  current = code;
  // רץ גם ב-Node (בדיקות) שבו אין document
  if (typeof document !== 'undefined') {
    document.documentElement.lang = code;
    document.documentElement.dir = LANGS[code].dir;
  }
  return current;
}

export function lang() {
  return current;
}

/** t('app.stageOf', { n: 3, total: 8 }) */
export function t(key, vars = {}) {
  const s = DICT[current]?.[key] ?? DICT.en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
}

export function fmtDate(iso) {
  return new Date(iso).toLocaleDateString(LANGS[current].locale, { day: '2-digit', month: 'short' });
}

/** בדיקת שלמות — כל שפה מכסה את כל המפתחות של אנגלית. */
export function missingKeys() {
  const base = Object.keys(DICT.en);
  const out = {};
  for (const code of Object.keys(DICT)) {
    const miss = base.filter((k) => !(k in DICT[code]));
    if (miss.length) out[code] = miss;
  }
  return out;
}
