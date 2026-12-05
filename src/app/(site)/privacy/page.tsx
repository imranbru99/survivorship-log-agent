import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Privacy" title="What the date book keeps." lede="After Clinic stores the words and dates the desk types, plus the login that typed them." />
      <p>A visit row holds a card label, a follow-up date, a symptom word, an optional note, a status, and the person the row is linked to. Filed sentences are stored as the exact lines the job writes. The audit log records who changed a row and when.</p>
      <p>Passwords are hashed. The session is an httpOnly cookie signed with HS256. The book does not send email, does not run a payment, and does not accept a file upload. Media notes are filenames and captions only.</p>
      <p>Demo data shipped with the seed is fictional and uses .test addresses. If you register, your login is a visit-holder account. You can see dates linked to you. You cannot see other people’s rows.</p>
      <p>Staff can read the office. They cannot delete users. An administrator can remove a login. Removing a login removes that person’s notices. Visit rows they entered stay, with the entered-by link cleared.</p>
      <Disclaimer />
    </article>
  );
}
