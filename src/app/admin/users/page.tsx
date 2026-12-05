import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "People" };

export default async function UsersPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const actor = await requireAdmin();
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { name: "asc" } });
  return (
    <>
      <PageHead kicker="People" title="Logins on the book." lede="Staff cannot delete users. An administrator can open a login and remove it." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {hasPerm(actor, "users.write") ? <p><Link className="btn btn-primary" href="/admin/users/new">New login</Link></p> : null}
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Active</th></tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td><Link href={`/admin/users/${user.id}`}>{user.name}</Link></td>
                <td>{user.email}</td>
                <td>{user.role.name}</td>
                <td>{user.active ? "yes" : "no"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
