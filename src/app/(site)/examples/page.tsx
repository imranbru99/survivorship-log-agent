import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, PageHead } from "@/components/ui";
import { CONTACT_LINE, NEAR_LINE } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { visitInclude } from "@/lib/visits";
import { classify, noteHasUrgentWord } from "@/lib/window";

export const metadata: Metadata = { title: "Examples" };

export default async function ExamplesPage() {
  const rows = await prisma.visit.findMany({ include: visitInclude, orderBy: { visitOn: "asc" } });
  return (
    <article className="wrap section">
      <PageHead
        kicker="Examples"
        title="Two visits the seed writes every time."
        lede="One follow-up is 10 days ahead and the note contains fever, so both sentences are filed. One follow-up is 40 days ahead with no fever or bleeding, so the near sentence is absent."
      />
      <div className="grid-2">
        <article className="card">
          <h2>Ten-day follow-up</h2>
          <p>Symptom word: fever. The note includes the word fever because the person asked the desk to store it.</p>
          <p className="sentence">{NEAR_LINE}</p>
          <p className="sentence">{CONTACT_LINE}</p>
        </article>
        <article className="card">
          <h2>Forty-day follow-up</h2>
          <p>Symptom word: fatigue. The note does not contain fever or bleeding. The date is outside 14 days, so neither sentence is filed.</p>
        </article>
      </div>
      <section className="section">
        <h2>What is on the book right now</h2>
        <div className="table-wrap card">
          <table>
            <thead>
              <tr>
                <th>Card label</th>
                <th>Days from today</th>
                <th>Note has fever or bleeding</th>
                <th>Open sentences</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const view = classify(row.visitOn);
                const open = row.filings.filter((filing) => filing.state === "open").map((filing) => filing.line);
                return (
                  <tr key={row.id}>
                    <td>{row.label}</td>
                    <td>{view.days}</td>
                    <td>{noteHasUrgentWord(row.note) ? "Yes" : "No"}</td>
                    <td>{open.length ? open.join(" ") : "None"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="hint">The day counts use the real current date. Right after seeding they read 10 and 40. Sign in to open a row.</p>
        <Link className="btn" href="/login">Sign in to the desk</Link>
      </section>
      <Disclaimer />
    </article>
  );
}
