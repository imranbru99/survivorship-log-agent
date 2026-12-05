import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Terms" title="Use the book as a book." lede="By signing in you agree to treat After Clinic as a date book for follow-up dates a clinic already wrote." />
      <p>You will not use the site to seek treatment steps, a prognosis, or a diagnosis. The sentences the job files are fixed text. They do not change because of how serious a word sounds.</p>
      <p>You are responsible for the dates and words you type. If the card and the book disagree, correct the book. The clinic that wrote the card remains the source of the date.</p>
      <p>Accounts are ADMIN, STAFF, or USER. Staff cannot edit roles and cannot delete users. Trying those actions in a form is refused by the server. Do not share a password. Demo passwords exist only for the seeded .test logins.</p>
      <p>Pricing pages describe plans. They are not an offer that completes inside this app, because this app has no checkout. The journal is editorial copy about the book.</p>
      <Disclaimer />
    </article>
  );
}
