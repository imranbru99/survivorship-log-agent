import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";
import { FEATURES } from "@/lib/constants";

export const metadata: Metadata = { title: "Features" };

export default function FeaturesPage() {
  return (
    <article className="wrap section">
      <PageHead
        kicker="Features"
        title="What the book stores, and what it refuses to do."
        lede="Every feature is a date, a word, a sentence, or a permission. None of them is oncology care."
      />
      <div className="grid-2">
        {FEATURES.map((feature) => (
          <article className="card" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
          </article>
        ))}
      </div>
      <section className="section">
        <h2>Also on the desk</h2>
        <ul>
          <li>A quiet table of every visit, with a filter for the card label or the symptom word.</li>
          <li>A calendar grouped by month, and a later list for dates beyond 14 days.</li>
          <li>CSV export of the book for the office.</li>
          <li>Notices when a sentence is filed, plus an audit row for each change.</li>
          <li>A journal, pricing notes, and message inbox. Pricing is a description. There is no checkout.</li>
        </ul>
      </section>
      <Disclaimer />
    </article>
  );
}
