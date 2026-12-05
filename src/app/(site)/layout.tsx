import type { ReactNode } from "react";
import { SiteFooter, SiteHeader } from "@/components/chrome";
import { hasPerm } from "@/lib/access";
import { getCurrentUser } from "@/lib/session";
import { clinicProfile } from "@/lib/settings";

export default async function SiteLayout({ children }: { children: ReactNode }) {
  const [user, clinic] = await Promise.all([getCurrentUser(), clinicProfile()]);
  return (
    <>
      <SiteHeader
        signedIn={Boolean(user)}
        desk={Boolean(user && hasPerm(user, "desk.access"))}
        member={Boolean(user && hasPerm(user, "member.access"))}
        admin={Boolean(user && hasPerm(user, "admin.access"))}
        theme={user?.theme}
      />
      <main id="main">{children}</main>
      <SiteFooter clinic={clinic} />
    </>
  );
}
