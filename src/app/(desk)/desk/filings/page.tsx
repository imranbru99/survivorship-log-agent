import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";

export const metadata: Metadata = { title: "Filed sentences" };

export default async function FilingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const rows = await prisma.filing.findMany({
    include: { visit: { select: { id: true, label: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <PageHead kicker="Filed sentences" title="Lines the job has written." lede="Open, acknowledged, and closed sentences stay on the list so the desk can see what VISIT_NEAR did." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr>
              <th>Sentence</th>
              <th>Visit</th>
              <th>State</th>
              <th>Follow-up</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td><Link href={`/desk/filings/${row.id}`}>{row.line}</Link></td>
                <td><Link href={`/desk/visits/${row.visit.id}`}>{row.visit.label}</Link></td>
                <td>{row.state}</td>
                <td>{formatDay(row.visitOn)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!rows.length ? <p>No sentence has been filed.</p> : null}
    </>
  );
}
