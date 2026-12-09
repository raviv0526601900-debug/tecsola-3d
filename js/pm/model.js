// פאנל ניהול פרויקטים — מודל הנתונים, בלי DOM ובלי עיצוב.
// ספייק: הנתונים יושבים בדפדפן בלבד; המעבר ל-Supabase הוא החלפת המקור כאן.

export const STAGES = [
  { id: 'design',     owner: 'pm',        country: 'IL' },
  { id: 'permits',    owner: 'contractor', country: 'GR' },
  { id: 'structural', owner: 'structural', country: 'IL' },
  { id: 'release',    owner: 'production', country: 'IL' },
  { id: 'production', owner: 'production', country: 'EAST' },
  { id: 'shipping',   owner: 'pm',        country: 'EAST' },
  { id: 'assembly',   owner: 'contractor', country: 'GR' },
  { id: 'handover',   owner: 'pm',        country: 'GR' },
];

export const ROLES = ['pm', 'structural', 'production', 'contractor', 'siteTeam', 'client'];

// מחזור החיים של בקשת שינוי. המעבר היחיד שחוזר אחורה הוא דחייה → פתיחה מחדש.
export const CR_FLOW = {
  open:     ['inProgress', 'rejected'],
  inProgress: ['done', 'rejected'],
  done:     ['approved', 'open'],
  approved: [],
  rejected: ['open'],
};

export const BLOCKING_STATES = ['open', 'inProgress', 'done'];

/** האם מותר לקדם בקשה למצב הבא. */
export function canMove(from, to) {
  return (CR_FLOW[from] || []).includes(to);
}

/** בקשות שחוסמות את השלב — פתוחות, בטיפול, או בוצעו וממתינות לאישור. */
export function blockers(requests, stageId) {
  return requests.filter((r) => r.stage === stageId && r.blocking && BLOCKING_STATES.includes(r.state));
}

/** שלב ננעל עד שאין לו חוסמים. מחזיר את השלב הראשון שעוד לא הושלם. */
export function currentStage(project) {
  for (const s of STAGES) {
    if (project.done.includes(s.id)) continue;
    return s.id;
  }
  return STAGES[STAGES.length - 1].id;
}

/** התקדמות הפרויקט באחוזים, לפי שלבים שהושלמו. */
export function progress(project) {
  return Math.round((project.done.length / STAGES.length) * 100);
}

/** האם אפשר לסגור את השלב — כל החוסמים נפתרו. */
export function canCloseStage(project, requests, stageId) {
  return blockers(requests, stageId).length === 0;
}

/** מי רשאי לשנות מצב של בקשה: מי שפתח אותה, האחראי עליה, ומנהל הפרויקט. */
export function canEditRequest(request, member) {
  return member.role === 'pm' || request.author === member.id || request.assignee === member.id;
}
