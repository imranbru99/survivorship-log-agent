import type { Metadata } from "next";
import { PageHead, VisitTable } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { visitInclude } from "@/lib/visits";
import { classify } from "@/lib/window";

export const metadata: Metadata = { title: "Later" };

export default async function LaterPage() {
  const today = new Date();
  const rows = await prisma.visit.findMany({ include: visitInclude, orderBy: { visitOn: "asc" } });
  const later = rows.filter((row) => row.status === "scheduled" && classify(row.visitOn, today).kind === "later");
  return (
    <>
      <PageHead kicker="Later" title="Dates more than 14 days ahead." lede="These rows stay on the book without a near sentence. When the date enters the band, the next VISIT_NEAR run can file one." />
      <VisitTable rows={later} hrefBase="/desk/visits" />
    </>
  );
}
