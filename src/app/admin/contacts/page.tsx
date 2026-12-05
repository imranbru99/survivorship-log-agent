import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Messages" };

export default async function ContactsPage() {
  const rows = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, include: { assignee: true } });
  return (
    <>
      <PageHead kicker="Messages" title="Questions about the date book." lede="Reply outside this app if you need to. The inbox only stores the message. It does not send email." />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>From</th><th>Topic</th><th>Status</th><th>When</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td><Link href={`/admin/contacts/${row.id}`}>{row.name}</Link></td>
                <td>{row.topic}</td>
                <td>{row.status}</td>
                <td>{formatWhen(row.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
