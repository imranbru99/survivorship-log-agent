import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, PageHead } from "@/components/ui";
import { CONTACT_LINE, NEAR_LINE } from "@/lib/constants";

export const metadata: Metadata = { title: "How it works" };

const STEPS = [
  {
    title: "Copy the date",
    body: "Open the desk and enter the follow-up date exactly as the clinic card already shows it. Add a short card label so the row is easy to find.",
  },
  {
    title: "Store the symptom word",
    body: "Type the word the person wants beside that date. The word is stored as text. The book does not turn it into a diagnosis.",
  },
  {
    title: "Add a note if the card has one",
    body: "The note is optional. If it contains fever or bleeding, that fact matters only when the date is also within 14 days.",
  },
  {
    title: "Let VISIT_NEAR look",
    body: `Saving a visit runs the job. When the date is within 14 days and visitEnabled is on, it files “${NEAR_LINE}”`,
  },
  {
    title: "Read the second sentence only when the words are there",
    body: `If the note contains fever or bleeding, the job also files “${CONTACT_LINE}” A date 40 days ahead does not get either sentence from that rule.`,
  },
  {
    title: "Mark the visit kept when the day has passed on your terms",
    body: "Kept closes open sentences on the next run. The row remains in the book as a record of the date you stored.",
  },
];

export default function HowPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="How it works"
        title="Six steps, and then the job counts days."
        lede="The runtime clock is the real current date. The seed uses one fixed clock so the sample rows are 10 and 40 days ahead of the moment you seed."
      />
      <ol className="stack">
        {STEPS.map((step, index) => (
          <li className="card" key={step.title}>
            <h2>{index + 1}. {step.title}</h2>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <p><Link href="/near">See the 14-day band</Link> or <Link href="/desk">open the desk</Link> after you sign in.</p>
      <Disclaimer />
    </article>
  );
}
