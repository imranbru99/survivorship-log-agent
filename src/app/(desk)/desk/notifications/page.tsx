import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireDesk } from "@/lib/session";
import { markNotificationRead } from "@/server/visit-actions";

export const metadata: Metadata = { title: "Notices" };

export default async function DeskNotices({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const user = await requireDesk();
  const rows = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHead kicker="Notices" title="Sentences the job brought to you." lede="These stay in the app. After Clinic does not send email." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {rows.some((row) => !row.read) ? (
        <form action={markNotificationRead}>
          <input type="hidden" name="id" value="all" />
          <input type="hidden" name="returnTo" value="/desk/notifications" />
          <button className="btn" type="submit">Mark all read</button>
        </form>
      ) : null}
      <div className="stack">
        {rows.map((row) => (
          <article className="card" key={row.id}>
            <h2>{row.title}</h2>
            <p>{row.body}</p>
            <p className="hint">{formatWhen(row.createdAt)} · {row.read ? "read" : "unread"}</p>
            {row.href ? <p><Link href={row.href}>Open</Link></p> : null}
            {!row.read ? (
              <form action={markNotificationRead}>
                <input type="hidden" name="id" value={row.id} />
                <input type="hidden" name="returnTo" value="/desk/notifications" />
                <button className="btn btn-ghost" type="submit">Mark read</button>
              </form>
            ) : null}
          </article>
        ))}
        {!rows.length ? <p>No notices yet.</p> : null}
      </div>
    </>
  );
}
