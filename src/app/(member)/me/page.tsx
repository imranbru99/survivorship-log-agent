import type { Metadata } from "next";
import { Disclaimer, Flash, PageHead, VisitTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { requireMember } from "@/lib/session";
import { visitInclude } from "@/lib/visits";

export const metadata: Metadata = { title: "Your dates" };

export default async function MemberHome({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const user = await requireMember();
  const rows = await prisma.visit.findMany({
    where: { holderId: user.id },
    include: visitInclude,
    orderBy: { visitOn: "asc" },
  });
  return (
    <>
      <PageHead kicker="Your dates" title={`Dates linked to ${user.name}.`} lede="You can read the follow-up date, the symptom word, and any sentence the job filed. You cannot change the row." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <VisitTable rows={rows} hrefBase="/me/visits" />
      {!rows.length ? <p>No follow-up is linked to this login yet.</p> : null}
      <Disclaimer />
    </>
  );
}
