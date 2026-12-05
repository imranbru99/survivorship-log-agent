import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "FAQ" };

const FAQS = [
  {
    q: "Is this oncology care?",
    a: "No. After Clinic is a date book. It stores a follow-up date a clinic already wrote and a symptom word. It does not give treatment steps, a prognosis, or a diagnosis.",
  },
  {
    q: "When does the near sentence appear?",
    a: "VISIT_NEAR files “Bring questions to that visit.” when a scheduled follow-up is within 14 days of today and visitEnabled is on.",
  },
  {
    q: "When does the second sentence appear?",
    a: "If that same near visit has a note containing fever or bleeding, the job also files “Contact your oncology clinic or emergency services.”",
  },
  {
    q: "What happens to a date 40 days ahead?",
    a: "It stays on the later list. The job does not file the near sentence. The seed’s forty-day row is the example.",
  },
  {
    q: "Does the symptom word trigger the second sentence by itself?",
    a: "No. The job reads the note for the words fever and bleeding. The symptom word is stored beside the date and is not interpreted.",
  },
  {
    q: "What does visitEnabled do?",
    a: "When the flag is off, VISIT_NEAR finishes without writing sentences. The dates remain visible on the desk.",
  },
  {
    q: "Can staff delete users or edit roles?",
    a: "No. Those actions are refused in the server actions. An administrator can edit roles and delete users. The administrator role cannot be stripped of that duty.",
  },
  {
    q: "Does the book send email or take payment?",
    a: "No. Notices stay inside the app. Pricing pages describe plans. There is no email delivery, no checkout, and no file upload.",
  },
];

export default function FaqPage() {
  return (
    <article className="wrap narrow section">
      <PageHead kicker="FAQ" title="Plain answers about the date book." lede="If your question is about a symptom, take it to your clinic. This page only explains the book." />
      <div className="stack">
        {FAQS.map((item) => (
          <section className="card" key={item.q}>
            <h2>{item.q}</h2>
            <p>{item.a}</p>
          </section>
        ))}
      </div>
      <Disclaimer />
    </article>
  );
}
