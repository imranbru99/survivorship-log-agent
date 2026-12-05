import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { CONTACT_LINE, DISCLAIMER, NEAR_LINE } from "@/lib/constants";

export const metadata: Metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Disclaimer"
        title="This is a date book, not oncology care."
        lede={DISCLAIMER}
      />
      <p>After Clinic does not provide treatment steps. It does not estimate a prognosis. It does not make a diagnosis. A symptom word is text on a row.</p>
      <p>When a follow-up date is within 14 days, the job can file this sentence and only this sentence for the date itself: {NEAR_LINE}</p>
      <p>When the note also contains fever or bleeding, the job can file this second sentence: {CONTACT_LINE}</p>
      <p>Those lines are reminders to talk to people who provide care. They are not instructions from this software. If you need help now, contact your oncology clinic or emergency services. Do not wait on this date book.</p>
      <p className="confirm">{DISCLAIMER}</p>
    </article>
  );
}
