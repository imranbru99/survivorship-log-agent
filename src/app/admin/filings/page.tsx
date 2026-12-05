import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Filed sentences" };

export default async function AdminFilings() {
  const rows = await prisma.filing.findMany({
    include: { visit: { select: { id: true, label: true } } },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <PageHead kicker="Office" title="Every sentence VISIT_NEAR has filed." />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>Sentence</th><th>Kind</th><th>State</th><th>Visit</th><th>Follow-up</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.line}</td>
                <td>{row.kind}</td>
                <td>{row.state}</td>
                <td><Link href={`/admin/visits/${row.visit.id}`}>{row.visit.label}</Link></td>
                <td>{formatDay(row.visitOn)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
