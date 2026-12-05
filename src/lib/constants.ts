export const APP_NAME = "After Clinic";
export const APP_TAGLINE = "A date book for a follow-up already written";
export const COOKIE = "after_clinic_session";
export const JOB_VISIT_NEAR = "VISIT_NEAR";
export const WINDOW_DAYS = 14;
export const NEAR_LINE = "Bring questions to that visit.";
export const CONTACT_LINE = "Contact your oncology clinic or emergency services.";
export const DISCLAIMER =
  "After Clinic is a date book, not oncology care. It stores a follow-up date a clinic already wrote and a symptom word. It does not give treatment steps, a prognosis, or a diagnosis.";

export const STATUSES = ["scheduled", "kept"] as const;
export type VisitStatus = (typeof STATUSES)[number];

export const FILING_STATES = ["open", "acknowledged", "closed"] as const;

export const PERMISSIONS: { key: string; description: string }[] = [
  { key: "desk.access", description: "Open the visit desk." },
  { key: "visits.write", description: "Store and edit a follow-up date and a symptom word." },
  { key: "visits.delete", description: "Remove a visit from the book." },
  { key: "filings.write", description: "Acknowledge or close a filed sentence." },
  { key: "admin.access", description: "Open the office." },
  { key: "users.read", description: "View logins." },
  { key: "users.write", description: "Create and edit logins." },
  { key: "users.delete", description: "Delete logins." },
  { key: "roles.read", description: "View roles and permissions." },
  { key: "roles.write", description: "Edit roles and their permissions." },
  { key: "audit.read", description: "Read the audit log." },
  { key: "jobs.run", description: "Enqueue and run VISIT_NEAR." },
  { key: "settings.write", description: "Change clinic settings, including visitEnabled." },
  { key: "content.write", description: "Edit the journal, pricing, quotes, and media notes." },
  { key: "csv.export", description: "Download the visit CSV." },
  { key: "member.access", description: "Open the personal date page." },
];

export const STAFF_DENIED = new Set(["users.delete", "roles.write"]);

export const FEATURES: { title: string; body: string }[] = [
  {
    title: "A date the clinic already wrote",
    body: "Staff or the person types the follow-up date from the card. The book keeps that date. It does not invent a new one.",
  },
  {
    title: "A symptom word beside it",
    body: "The second field is a word the person wants stored, such as fever or fatigue. The word is a label on the row. It is not a diagnosis.",
  },
  {
    title: "Near when the date is within 14 days",
    body: "VISIT_NEAR files “Bring questions to that visit.” when the follow-up sits within 14 days of today. A date 40 days ahead stays quiet.",
  },
  {
    title: "Two words on the note file one more sentence",
    body: "If the note contains fever or bleeding, the same job also files “Contact your oncology clinic or emergency services.” It stops there.",
  },
  {
    title: "visitEnabled is a switch, not a clinical rule",
    body: "Turn the flag off and VISIT_NEAR finishes without writing sentences. The dates remain on the cream cards and in the quiet tables.",
  },
  {
    title: "Roles with a hard edge",
    body: "Administrators, staff, and the person each have a login. Staff cannot edit roles and cannot delete users.",
  },
];
