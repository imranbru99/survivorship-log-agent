import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Disclaimer, Flash, NearBand, NearPill, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireMember } from "@/lib/session";
import { visitInclude } from "@/lib/visits";
import { windowLabel, classify } from "@/lib/window";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const visit = await prisma.visit.findUnique({ where: { id } });
  return { title: visit?.label || "Visit" };
}

export default async function MemberVisit({ params, searchParams }: Params) {
  const [{ id }, query, user] = await Promise.all([params, searchParams, requireMember()]);
  const visit = await prisma.visit.findFirst({ where: { id, holderId: user.id }, include: visitInclude });
  if (!visit) notFound();
  const view = classify(visit.visitOn);
  return (
    <>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <PageHead kicker={visit.status} title={visit.label} lede={`Follow-up ${formatDay(visit.visitOn)}. ${windowLabel(view.kind, view.days)}. Symptom word: ${visit.symptomWord}.`} />
      <NearBand visitOn={visit.visitOn} />
      <p><NearPill visitOn={visit.visitOn} status={visit.status} /></p>
      {visit.note ? <p>{visit.note}</p> : <p className="hint">No note on this row.</p>}
      <section className="stack">
        <h2>Filed sentences</h2>
        {visit.filings.filter((filing) => filing.state !== "closed").map((filing) => (
          <p className="sentence" key={filing.id}>{filing.line}</p>
        ))}
        {!visit.filings.some((filing) => filing.state !== "closed") ? <p>No open sentence on this date.</p> : null}
      </section>
      <Disclaimer />
    </>
  );
}
