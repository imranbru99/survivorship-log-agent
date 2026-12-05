import type { Metadata } from "next";
import { ProfileForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { requireDesk } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default async function DeskProfile({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const user = await requireDesk();
  return (
    <>
      <PageHead kicker="Profile" title="Your desk login." lede="Change your name, phone, theme, or password. The role stays with the office." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <ProfileForm user={user} />
    </>
  );
}
