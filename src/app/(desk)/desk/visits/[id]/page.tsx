import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { VisitDetail } from "@/components/detail";
import { Flash } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireDesk } from "@/lib/session";
import { visitEnabled } from "@/lib/settings";
import { visitInclude } from "@/lib/visits";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const visit = await prisma.visit.findUnique({ where: { id } });
  return { title: visit?.label || "Visit" };
}

export default async function VisitPage({ params, searchParams }: Params) {
  const [{ id }, query, user, enabled] = await Promise.all([params, searchParams, requireDesk(), visitEnabled()]);
  const visit = await prisma.visit.findUnique({ where: { id }, include: visitInclude });
  if (!visit) notFound();
  return (
    <>
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <VisitDetail
        visit={visit}
        enabled={enabled}
        canWrite={hasPerm(user, "visits.write")}
        canDelete={hasPerm(user, "visits.delete")}
        canFile={hasPerm(user, "filings.write")}
        returnTo={`/desk/visits/${visit.id}`}
      />
    </>
  );
}
