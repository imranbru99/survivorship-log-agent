import type { Metadata } from "next";
import { VisitForm } from "@/components/forms";
import { Disclaimer, Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";

export const metadata: Metadata = { title: "New visit" };

export default async function NewVisitPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const users = await prisma.user.findMany({
    where: { active: true },
    orderBy: { name: "asc" },
    select: { id: true, name: true, email: true },
  });
  return (
    <>
      <PageHead kicker="New visit" title="Store a date the clinic already wrote." lede="Add the symptom word the person wants on the row. Saving runs VISIT_NEAR against today’s date." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <VisitForm mode="create" users={users} returnTo="/desk/visits/new" />
      <Disclaimer />
    </>
  );
}
