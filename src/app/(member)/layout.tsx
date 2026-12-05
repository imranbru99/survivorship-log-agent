import type { ReactNode } from "react";
import { headers } from "next/headers";
import { MemberRail } from "@/components/chrome";
import { requireMember } from "@/lib/session";

export default async function MemberLayout({ children }: { children: ReactNode }) {
  const user = await requireMember();
  const path = (await headers()).get("x-pathname") || "";
  return (
    <div className="app-shell">
      <MemberRail user={{ name: user.name, theme: user.theme, roleName: user.role.name }} path={path} />
      <div className="canvas">
        <main id="main">{children}</main>
      </div>
    </div>
  );
}
