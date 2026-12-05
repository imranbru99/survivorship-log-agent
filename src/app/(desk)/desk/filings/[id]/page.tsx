import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Disclaimer, Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { formatDay, formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireDesk } from "@/lib/session";
import { setFilingState } from "@/server/visit-actions";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export const metadata: Metadata = { title: "Sentence" };

export default async function FilingPage({ params, searchParams }: Params) {
  const [{ id }, query, user] = await Promise.all([params, searchParams, requireDesk()]);
  const filing = await prisma.filing.findUnique({ where: { id }, include: { visit: true } });
  if (!filing) notFound();
  const canFile = hasPerm(user, "filings.write");
  return (
    <>
      <PageHead kicker={filing.kind} title={filing.line} lede={`${filing.visit.label} · follow-up ${formatDay(filing.visitOn)} · ${filing.state}`} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <section className="card">
        <p>Symptom word on the visit: {filing.visit.symptomWord}</p>
        <p>Updated {formatWhen(filing.updatedAt)}</p>
        <p><Link href={`/desk/visits/${filing.visit.id}`}>Open the visit</Link></p>
      </section>
      {canFile && filing.state !== "closed" ? (
        <form className="cluster" action={setFilingState}>
          <input type="hidden" name="id" value={filing.id} />
          <input type="hidden" name="returnTo" value={`/desk/filings/${filing.id}`} />
          {filing.state !== "acknowledged" ? <button className="btn" name="state" value="acknowledged" type="submit">Acknowledge</button> : null}
          <button className="btn btn-ghost" name="state" value="closed" type="submit">Close</button>
        </form>
      ) : null}
      <Disclaimer />
    </>
  );
}
