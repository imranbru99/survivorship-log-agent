import type { Metadata } from "next";
import { Flash, PageHead, VisitTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { visitInclude } from "@/lib/visits";

export const metadata: Metadata = { title: "Visits" };

export default async function AdminVisits({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const rows = await prisma.visit.findMany({ include: visitInclude, orderBy: { visitOn: "asc" } });
  return (
    <>
      <PageHead kicker="Office" title="All visits." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <VisitTable rows={rows} hrefBase="/admin/visits" />
    </>
  );
}
