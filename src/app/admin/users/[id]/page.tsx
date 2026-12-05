import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UserForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireAdmin } from "@/lib/session";
import { deleteUser } from "@/server/admin-actions";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export const metadata: Metadata = { title: "Login" };

export default async function UserPage({ params, searchParams }: Params) {
  const [{ id }, query, actor] = await Promise.all([params, searchParams, requireAdmin()]);
  const [user, roles] = await Promise.all([
    prisma.user.findUnique({ where: { id }, include: { role: true } }),
    prisma.role.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!user) notFound();
  const canWrite = hasPerm(actor, "users.write") && (actor.role.key === "ADMIN" || user.role.key !== "ADMIN");
  const canDelete = actor.role.key === "ADMIN" && hasPerm(actor, "users.delete") && actor.id !== user.id;
  return (
    <>
      <PageHead kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {canWrite ? (
        <UserForm mode="edit" roles={roles} actorIsAdmin={actor.role.key === "ADMIN"} user={user} />
      ) : (
        <p>You can read this login. Staff cannot change an administrator, edit roles, or delete users.</p>
      )}
      {canDelete ? (
        <form className="card stack" action={deleteUser}>
          <input type="hidden" name="id" value={user.id} />
          <label className="check"><input type="checkbox" name="confirm" /> Delete this login</label>
          <button className="btn btn-danger" type="submit">Delete user</button>
        </form>
      ) : (
        <p className="hint">Staff cannot delete users.</p>
      )}
    </>
  );
}
