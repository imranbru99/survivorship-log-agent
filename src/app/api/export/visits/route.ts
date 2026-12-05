import { NextResponse } from "next/server";
import { hasPerm } from "@/lib/access";
import { toCsv } from "@/lib/csv";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { visitInclude } from "@/lib/visits";
import { classify, windowLabel } from "@/lib/window";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || !hasPerm(user, "csv.export")) {
    return new NextResponse("Forbidden", { status: 403 });
  }
  const rows = await prisma.visit.findMany({ include: visitInclude, orderBy: { visitOn: "asc" } });
  const csv = toCsv(
    ["label", "visitOn", "symptomWord", "status", "window", "daysFromToday", "holder", "enteredBy", "openSentences", "note"],
    rows.map((row) => {
      const view = classify(row.visitOn);
      const open = row.filings.filter((filing) => filing.state === "open").map((filing) => filing.line).join(" | ");
      return [
        row.label,
        formatDay(row.visitOn),
        row.symptomWord,
        row.status,
        windowLabel(view.kind, view.days),
        view.days,
        row.holder?.name || "",
        row.enteredBy?.name || "",
        open,
        row.note,
      ];
    }),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"visits.csv\"",
    },
  });
}
