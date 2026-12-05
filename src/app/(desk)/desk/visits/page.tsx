import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead, VisitTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { visitInclude } from "@/lib/visits";

export const metadata: Metadata = { title: "Visits" };

export default async function VisitsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const q = one(query.q).toLowerCase();
  const status = one(query.status);
  const rows = await prisma.visit.findMany({ include: visitInclude, orderBy: { visitOn: "asc" } });
  const filtered = rows.filter((row) => {
    const hay = `${row.label} ${row.symptomWord} ${row.note}`.toLowerCase();
    if (q && !hay.includes(q)) return false;
    if (status && row.status !== status) return false;
    return true;
  });
  return (
    <>
      <PageHead kicker="Visits" title="Every follow-up on the book." lede="Filter by the card label, the symptom word, or words in the note. The table stays quiet on purpose." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="cluster" method="get">
        <label>Search<input name="q" defaultValue={one(query.q)} placeholder="fever or a card label" /></label>
        <label>Status
          <select name="status" defaultValue={status}>
            <option value="">Any</option>
            <option value="scheduled">scheduled</option>
            <option value="kept">kept</option>
          </select>
        </label>
        <button className="btn" type="submit">Filter</button>
        <Link className="btn btn-primary" href="/desk/visits/new">Enter a visit</Link>
      </form>
      <VisitTable rows={filtered} hrefBase="/desk/visits" />
    </>
  );
}
