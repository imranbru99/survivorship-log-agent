import type { Metadata } from "next";
import { UserForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requirePermission } from "@/lib/session";

export const metadata: Metadata = { title: "New login" };

export default async function NewUserPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({ orderBy: { name: "asc" } });
  return (
    <>
      <PageHead kicker="People" title="Create a login." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <UserForm mode="create" roles={roles} actorIsAdmin={actor.role.key === "ADMIN"} />
    </>
  );
}
