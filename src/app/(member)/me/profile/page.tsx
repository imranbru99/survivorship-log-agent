import type { Metadata } from "next";
import { ProfileForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { requireMember } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default async function MemberProfile({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const user = await requireMember();
  return (
    <>
      <PageHead kicker="Profile" title="Your login." lede="You can change your name, phone, theme, and password. You cannot change a follow-up date." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ProfileForm user={user} />
    </>
  );
}
