import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";
import { CONTACT_LINE, NEAR_LINE } from "@/lib/constants";

export const metadata: Metadata = { title: "Guide" };

export default function GuidePage() {
  return (
    <article>
      <PageHead kicker="Guide" title="How the clerk uses the desk." lede="Copy the date. Store the word. Let the job count days. Do not add care advice in the note beyond the words the person asked to keep." />
      <ol>
        <li>Enter the card label and the follow-up date from the clinic card.</li>
        <li>Enter the symptom word as text. Do not explain it.</li>
        <li>If the card’s note contains fever or bleeding, type those words in the note so the job can see them.</li>
        <li>Save. VISIT_NEAR files “{NEAR_LINE}” when the date is within 14 days and visitEnabled is on.</li>
        <li>The same run files “{CONTACT_LINE}” only when the note contains fever or bleeding.</li>
        <li>A date 40 days ahead gets neither sentence.</li>
        <li>Mark the visit kept when you want open sentences to close on the next run.</li>
        <li>Staff can use the office. Staff cannot edit roles or delete users.</li>
      </ol>
      <Disclaimer />
    </article>
  );
}
