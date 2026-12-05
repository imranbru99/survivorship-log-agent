import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { updateContact } from "@/server/content-actions";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export const metadata: Metadata = { title: "Message" };

export default async function ContactDetail({ params, searchParams }: Params) {
  const { id } = await params;
  const query = await searchParams;
  const [message, staff] = await Promise.all([
    prisma.contactMessage.findUnique({ where: { id }, include: { assignee: true } }),
    prisma.user.findMany({ where: { active: true, role: { key: { in: ["ADMIN", "STAFF"] } } }, orderBy: { name: "asc" } }),
  ]);
  if (!message) notFound();
  return (
    <>
      <PageHead kicker={message.status} title={message.name} lede={`${message.email} · ${message.practice || "No practice named"} · ${message.topic}`} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <article className="card"><p>{message.message}</p></article>
      <form className="card stack" action={updateContact}>
        <input type="hidden" name="id" value={message.id} />
        <label>Status
          <select name="status" defaultValue={message.status}>
            <option value="new">new</option>
            <option value="read">read</option>
            <option value="archived">archived</option>
          </select>
        </label>
        <label>Assignee
          <select name="assigneeId" defaultValue={message.assigneeId || ""}>
            <option value="">Unassigned</option>
            {staff.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>
        </label>
        <button className="btn btn-primary" type="submit">Update message</button>
      </form>
    </>
  );
}
