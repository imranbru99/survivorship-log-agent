import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Your sentences" };

export default async function MemberFilings() {
  const user = await requireMember();
  const rows = await prisma.filing.findMany({
    where: { visit: { holderId: user.id } },
    include: { visit: true },
    orderBy: { createdAt: "desc" },
  });
  return (
    <>
      <PageHead kicker="Filed sentences" title="Lines linked to your dates." lede="Read them as reminders to bring questions, or to contact your clinic when the note contained fever or bleeding. They are not treatment steps." />
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <p><span className="pill">{row.state}</span> · {formatDay(row.visitOn)}</p>
            <p className="sentence">{row.line}</p>
            <p><Link href={`/me/visits/${row.visitId}`}>{row.visit.label}</Link></p>
          </article>
        ))}
        {!rows.length ? <p>No sentence is linked to your dates.</p> : null}
      </div>
    </>
  );
}
