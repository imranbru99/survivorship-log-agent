import type { Metadata } from "next";
import { PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Permissions" };

export default async function PermissionsPage() {
  const rows = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <>
      <PageHead kicker="Permissions" title="What each key allows." lede="users.delete and roles.write stay off the staff role. The server refuses those actions for staff even if a form is posted." />
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>Key</th><th>Description</th><th>Roles</th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.key}</td>
                <td>{row.description}</td>
                <td>{row.roles.map((link) => link.role.key).join(", ")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
