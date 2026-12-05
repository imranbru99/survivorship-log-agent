import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Audit" };

export default async function AuditPage() {
  const rows = await prisma.auditLog.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 200,
  });
  return (
    <>
      <PageHead kicker="Audit" title="Who changed the book." lede="The latest 200 rows. Job runs, visits, roles, and logins are all here." />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>When</th><th>Who</th><th>Action</th><th>Entity</th><th>Detail</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>{row.user?.name || "System"}</td>
                <td>{row.action}</td>
                <td>{row.entityType}</td>
                <td>{row.meta}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
