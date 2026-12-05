import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireAdmin } from "@/lib/session";
import { updateRole } from "@/server/admin-actions";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export const metadata: Metadata = { title: "Role" };

export default async function RolePage({ params, searchParams }: Params) {
  const [{ id }, query, actor] = await Promise.all([params, searchParams, requireAdmin()]);
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const selected = new Set(role.permissions.map((row) => row.permissionId));
  const canWrite = actor.role.key === "ADMIN" && hasPerm(actor, "roles.write");
  return (
    <>
      <PageHead kicker={role.key} title={role.name} lede={role.description} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {canWrite ? (
        <form className="card stack" action={updateRole}>
          <input type="hidden" name="id" value={role.id} />
          <label>Name<input name="name" required minLength={2} maxLength={60} defaultValue={role.name} /></label>
          <label>Description<textarea name="description" required minLength={8} maxLength={280} defaultValue={role.description} /></label>
          <fieldset>
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label className="check" key={permission.id}>
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={selected.has(permission.id)} />
                {permission.key} — {permission.description}
              </label>
            ))}
          </fieldset>
          <button className="btn btn-primary" type="submit">Save role</button>
        </form>
      ) : (
        <div className="card">
          <p>Staff cannot edit roles.</p>
          <ul>
            {permissions.filter((permission) => selected.has(permission.id)).map((permission) => (
              <li key={permission.id}>{permission.key} — {permission.description}</li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
