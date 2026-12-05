import type { ReactNode } from "react";
import { headers } from "next/headers";
import { AdminRail } from "@/components/chrome";
import { permKeys } from "@/lib/access";
import { requireAdmin } from "@/lib/session";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await requireAdmin();
  const path = (await headers()).get("x-pathname") || "";
  return (
    <div className="app-shell">
      <AdminRail
        user={{ name: user.name, theme: user.theme, roleName: user.role.name }}
        path={path}
        perms={permKeys(user)}
      />
      <div className="canvas">
        <main id="main">{children}</main>
      </div>
    </div>
  );
}
