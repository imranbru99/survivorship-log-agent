import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VisitForm } from "@/components/forms";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { visitInclude } from "@/lib/visits";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export const metadata: Metadata = { title: "Edit visit" };

export default async function EditVisitPage({ params, searchParams }: Params) {
  const { id } = await params;
  const query = await searchParams;
  const [visit, users] = await Promise.all([
    prisma.visit.findUnique({ where: { id }, include: visitInclude }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" }, select: { id: true, name: true, email: true } }),
  ]);
  if (!visit) notFound();
  return (
    <>
      <PageHead kicker="Edit" title={visit.label} lede="Change the date, the symptom word, or the note. Saving runs VISIT_NEAR again." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <VisitForm mode="edit" users={users} visit={visit} returnTo={`/desk/visits/${visit.id}/edit`} />
    </>
  );
}
