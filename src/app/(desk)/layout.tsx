import type { ReactNode } from "react";
import { headers } from "next/headers";
import { DeskRail } from "@/components/chrome";
import { requireDesk } from "@/lib/session";

export default async function DeskLayout({ children }: { children: ReactNode }) {
  const user = await requireDesk();
  const path = (await headers()).get("x-pathname") || "";
  return (
    <div className="app-shell">
      <DeskRail user={{ name: user.name, theme: user.theme, roleName: user.role.name }} path={path} />
      <div className="canvas">
        <main id="main">{children}</main>
      </div>
    </div>
  );
}
