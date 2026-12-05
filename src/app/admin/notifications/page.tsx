import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Notices" };

export default async function AdminNotices() {
  const rows = await prisma.notification.findMany({
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return (
    <>
      <PageHead kicker="Notices" title="In-app notices from VISIT_NEAR." lede="The office can read who was told. Notices are not email." />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>When</th><th>Person</th><th>Title</th><th>Body</th><th>Read</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{formatWhen(row.createdAt)}</td>
                <td>{row.user.name}</td>
                <td>{row.title}</td>
                <td>{row.body}</td>
                <td>{row.read ? "yes" : "no"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
