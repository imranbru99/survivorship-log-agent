import type { Metadata } from "next";
import Link from "next/link";
import { BarList, Disclaimer, Flash, NearChart, NearPill, TodaySlip } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { visitEnabled } from "@/lib/settings";
import { visitInclude } from "@/lib/visits";
import { classify } from "@/lib/window";

export const metadata: Metadata = { title: "Today" };

export default async function DeskHome({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const enabled = await visitEnabled();
  const rows = await prisma.visit.findMany({ include: visitInclude, orderBy: { visitOn: "asc" } });
  const today = new Date();
  const near = rows.filter((row) => row.status === "scheduled" && classify(row.visitOn, today).inWindow);
  const later = rows.filter((row) => row.status === "scheduled" && classify(row.visitOn, today).kind === "later");
  const kept = rows.filter((row) => row.status === "kept");
  return (
    <>
      <div className="cluster" style={{ justifyContent: "space-between" }}>
        <div>
          <p className="kicker">Today · {formatDay(today)}</p>
          <h1>The visit desk</h1>
          <p className="lede">A sentence is filed when today is within 14 days of the follow-up date.</p>
        </div>
        <TodaySlip date={today} />
      </div>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <p className={enabled ? "banner good" : "banner warn"}>
        visitEnabled is {enabled ? "on" : "off"}.
        {enabled ? " VISIT_NEAR may file sentences." : " VISIT_NEAR will not write sentences."}
      </p>
      <div className="grid-3">
        <article className="stat"><strong>{near.length}</strong> Within 14 days</article>
        <article className="stat"><strong>{later.length}</strong> Later</article>
        <article className="stat"><strong>{kept.length}</strong> Marked kept</article>
      </div>
      <section className="section">
        <h2>Inside the near band</h2>
        <NearChart
          points={near.map((row) => ({
            id: row.id,
            name: row.label,
            days: classify(row.visitOn, today).days,
            href: `/desk/visits/${row.id}`,
          }))}
        />
        <div className="stack" style={{ marginTop: "0.8rem" }}>
          {near.map((row) => (
            <article className="card" key={row.id}>
              <h3><Link href={`/desk/visits/${row.id}`}>{row.label}</Link></h3>
              <p>{formatDay(row.visitOn)} · {row.symptomWord} · <NearPill visitOn={row.visitOn} /></p>
              <p className="hint">{row.holder?.name || "Unassigned"}</p>
            </article>
          ))}
          {!near.length ? <p>No scheduled date is inside 14 days.</p> : null}
        </div>
      </section>
      <BarList rows={[{ label: "Near", value: near.length }, { label: "Later", value: later.length }, { label: "Kept", value: kept.length }]} />
      <div className="cluster" style={{ marginTop: "1rem" }}>
        <Link className="btn btn-primary" href="/desk/visits/new">Enter a visit</Link>
        <Link className="btn" href="/desk/later">See later dates</Link>
      </div>
      <Disclaimer />
    </>
  );
}
