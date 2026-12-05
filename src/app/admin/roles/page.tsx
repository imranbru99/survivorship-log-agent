import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Roles" };

export default async function RolesPage() {
  const roles = await prisma.role.findMany({
    include: { _count: { select: { users: true, permissions: true } } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageHead kicker="Roles" title="ADMIN, STAFF, and USER." lede="Staff can read this list. Staff cannot edit roles." />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>Role</th><th>Key</th><th>People</th><th>Permissions</th></tr>
          </thead>
          <tbody>
            {roles.map((role) => (
              <tr key={role.id}>
                <td><Link href={`/admin/roles/${role.id}`}>{role.name}</Link></td>
                <td>{role.key}</td>
                <td>{role._count.users}</td>
                <td>{role._count.permissions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
