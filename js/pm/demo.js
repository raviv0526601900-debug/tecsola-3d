// נתוני דמה לפרויקט משותף ישראל–יוון. בדפדפן בלבד; המעבר ל-Supabase
// מחליף את הקובץ הזה ולא את הפאנל.

export const MEMBERS = [
  { id: 'dana',  role: 'pm',         name: 'דנה לוי',          latin: 'Dana Levi',        org: 'TECSOLA', loc: 'IL',   lang: 'he' },
  { id: 'amir',  role: 'structural', name: 'אמיר שקד',         latin: 'Amir Shaked',      org: 'TECSOLA', loc: 'IL',   lang: 'he' },
  { id: 'wei',   role: 'production', name: 'Wei Chen',         latin: 'Wei Chen',         org: 'Plant',   loc: 'EAST', lang: 'en' },
  { id: 'nikos', role: 'contractor', name: 'Νίκος Παπαδάκης',  latin: 'Nikos Papadakis',  org: 'Papadakis Constructions', loc: 'GR', lang: 'el' },
  { id: 'eleni', role: 'siteTeam',   name: 'Ελένη Δημητρίου',  latin: 'Eleni Dimitriou',  org: 'Papadakis Constructions', loc: 'GR', lang: 'el' },
  { id: 'client', role: 'client',    name: 'A. Fotiadis',      latin: 'A. Fotiadis',      org: '—',       loc: 'GR',   lang: 'el' },
];

// מי צופה בקישור ההדגמה — מוצג בסרגל כאילו הוא מחובר לחשבון שלו
export const VIEWER = { id: 'yossi', name: 'יוסי בן שושן', latin: 'Yossi Ben Shoshan', role: 'pm', org: 'TECSOLA', loc: 'IL', lang: 'he' };

export const PROJECT = {
  id: 'tx-2041',
  code: 'TX-2041',
  name: 'Chalkidiki Residence',
  site: 'Νέα Μουδανιά, Χαλκιδική',
  area: 148,
  done: ['design', 'permits'],
  startedAt: '2026-09-14',
  targetAt: '2027-04-30',
  me: 'dana',
};

// בקשות שינוי — כל אחת מעוגנת לנקודה במודל ושייכת לשלב.
// anchor: יחס 0..1 על גבי התצוגה, כדי שהבלון יישב על המודל בכל גודל מסך.
export const REQUESTS = [
  { id: 'cr-18', n: 1, stage: 'structural', state: 'inProgress', blocking: true,
    author: 'amir', assignee: 'dana', due: '2026-12-18', at: { wall: 0, h: 150 }, anchor: [0.38, 0.46], lang: 'he',
    text: {
      he: { title: 'מפתח הסלון חורג מהמעטפת TX-EXT-160',
            body: 'הקיר המערבי באורך 5.1 מ\' מעבר למפתח המרבי של הטיפוס. להחליף ל-TX-EXT-200 או להוסיף עמוד ביניים.' },
      en: { title: 'Living room span exceeds TX-EXT-160',
            body: 'The 5.1 m west wall is beyond the type\'s maximum span. Switch to TX-EXT-200 or add an intermediate column.' },
      el: { title: 'Το άνοιγμα του σαλονιού υπερβαίνει το TX-EXT-160',
            body: 'Ο δυτικός τοίχος των 5,1 μ. ξεπερνά το μέγιστο άνοιγμα του τύπου. Αλλαγή σε TX-EXT-200 ή προσθήκη ενδιάμεσου υποστυλώματος.' },
    } },

  { id: 'cr-21', n: 2, stage: 'structural', state: 'open', blocking: true,
    author: 'nikos', assignee: 'amir', due: '2026-12-21', at: { wall: 3, h: 180 }, anchor: [0.62, 0.33], lang: 'el',
    text: {
      el: { title: 'Άνοιγμα παραθύρου κουζίνας',
            body: 'Ο πελάτης ζητά πλάτος 1,80 μ. αντί για 1,20 μ. Χρειάζεται έλεγχος για το ανώφλι TX-H120.' },
      he: { title: 'פתח חלון המטבח',
            body: 'הלקוח מבקש רוחב 1.80 מ\' במקום 1.20 מ\'. נדרשת בדיקה של המשקוף TX-H120.' },
      en: { title: 'Kitchen window opening',
            body: 'The client asks for 1.80 m instead of 1.20 m. The TX-H120 header needs checking.' },
    } },

  { id: 'cr-24', n: 3, stage: 'structural', state: 'done', blocking: true,
    author: 'wei', assignee: 'amir', due: '2026-12-11', at: { wall: 5, h: 120 }, anchor: [0.52, 0.68], lang: 'en',
    text: {
      en: { title: 'Offcut below 30 cm on partition run',
            body: 'The 3.45 m partition leaves a 15 cm offcut. Shifting the door 20 cm removes the cut entirely.' },
      he: { title: 'שארית חיתוך מתחת ל-30 ס״מ במחיצה',
            body: 'המחיצה באורך 3.45 מ\' מותירה שארית של 15 ס״מ. הזזת הדלת ב-20 ס״מ מבטלת את החיתוך.' },
      el: { title: 'Υπόλειμμα κοπής κάτω από 30 cm στο διαχωριστικό',
            body: 'Το διαχωριστικό των 3,45 μ. αφήνει υπόλειμμα 15 cm. Η μετατόπιση της πόρτας κατά 20 cm το εξαλείφει.' },
    } },

  { id: 'cr-26', n: 4, stage: 'structural', state: 'approved', blocking: false,
    author: 'eleni', assignee: 'nikos', due: '2026-12-07', at: { wall: 7, h: 140 }, anchor: [0.24, 0.72], lang: 'el',
    text: {
      el: { title: 'Θέση ηλεκτρολογικού πίνακα',
            body: 'Μεταφορά στον διάδρομο, εκτός του διαχωριστικού δικτύων.' },
      he: { title: 'מיקום לוח החשמל',
            body: 'העברה למסדרון, מחוץ למחיצת המערכות.' },
      en: { title: 'Electrical panel position',
            body: 'Move it to the corridor, outside the service partition.' },
    } },

  { id: 'cr-27', n: 5, stage: 'release', state: 'open', blocking: false,
    author: 'dana', assignee: 'wei', due: '2027-01-05', at: { wall: 2, h: 200 }, anchor: [0.73, 0.57], lang: 'he',
    text: {
      he: { title: 'אישור גוון חיפוי חיצוני',
            body: 'הלקוח בחר גוון בהיר. לאשר מול המפעל לפני פתיחת הזמנת ייצור.' },
      en: { title: 'Approve the exterior cladding shade',
            body: 'The client chose the light shade. Confirm with the plant before the production order opens.' },
      el: { title: 'Έγκριση απόχρωσης εξωτερικής επένδυσης',
            body: 'Ο πελάτης επέλεξε την ανοιχτή απόχρωση. Επιβεβαίωση με το εργοστάσιο πριν την παραγγελία παραγωγής.' },
    } },
];

export const ACTIVITY = [
  { at: '2026-12-08T14:22', who: 'nikos', what: 'opened', ref: 'cr-21' },
  { at: '2026-12-08T09:05', who: 'amir',  what: 'started', ref: 'cr-18' },
  { at: '2026-12-07T17:40', who: 'wei',   what: 'done',    ref: 'cr-24' },
  { at: '2026-12-05T11:12', who: 'dana',  what: 'closedStage', ref: 'permits' },
];
