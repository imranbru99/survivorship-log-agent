import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, NearBand, TodaySlip } from "@/components/ui";
import { CONTACT_LINE, FEATURES, NEAR_LINE } from "@/lib/constants";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { addDays } from "@/lib/window";

export const metadata: Metadata = { title: "Date book" };

export default async function HomePage() {
  const [quotes, visits] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { createdAt: "asc" } }),
    prisma.visit.count(),
  ]);
  const sample = addDays(new Date(), 10);
  return (
    <article className="wrap section">
      <div className="hero">
        <div>
          <p className="kicker">After Clinic</p>
          <h1>Keep the follow-up date the clinic already wrote.</h1>
          <p className="lede">Staff or the person stores that date, plus a symptom word. When the date is within 14 days, the book files a sentence: {NEAR_LINE}</p>
          <div className="cluster">
            <Link className="btn btn-primary" href="/how-it-works">See the habit</Link>
            <Link className="btn" href="/examples">Two seeded visits</Link>
            <Link className="btn btn-ghost" href="/login">Sign in</Link>
          </div>
        </div>
        <TodaySlip date={new Date()} />
      </div>
      <Disclaimer />
      <section className="section">
        <h2>A date ten days ahead sits in the band</h2>
        <p>The mark below uses today plus ten days, the same offset the seed writes. A visit forty days ahead falls past the plum band and gets no near sentence.</p>
        <NearBand visitOn={sample} />
        <p className="hint">Sample mark for {formatDay(sample)}. The book currently holds {visits} seeded or saved visit{visits === 1 ? "" : "s"}.</p>
      </section>
      <section className="grid-3">
        {FEATURES.slice(0, 3).map((feature) => (
          <article className="card" key={feature.title}>
            <h2>{feature.title}</h2>
            <p>{feature.body}</p>
          </article>
        ))}
      </section>
      <section className="section">
        <h2>If the note says fever or bleeding</h2>
        <p className="sentence">{CONTACT_LINE}</p>
        <p>That sentence is filed only beside the near sentence. The book does not add treatment steps, a prognosis, or a diagnosis after it.</p>
        <Link className="btn" href="/features">All six habits</Link>
      </section>
      <section className="grid-3">
        {quotes.map((quote) => (
          <blockquote className="card" key={quote.id}>
            <p>{quote.quote}</p>
            <p className="hint">{quote.author} · {quote.role} · {quote.practice}</p>
          </blockquote>
        ))}
      </section>
    </article>
  );
}
