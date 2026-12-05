import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { visitInclude } from "@/lib/visits";

export const metadata: Metadata = { title: "Calendar" };

export default async function CalendarPage() {
  const rows = await prisma.visit.findMany({ include: visitInclude, orderBy: { visitOn: "asc" } });
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const key = row.visitOn.toLocaleDateString("en-US", { month: "long", year: "numeric" });
    const list = groups.get(key) || [];
    list.push(row);
    groups.set(key, list);
  }
  return (
    <>
      <PageHead kicker="Calendar" title="Follow-up dates by month." lede="The calendar lists the dates on the book. It does not book a clinic appointment." />
      {[...groups.entries()].map(([month, list]) => (
        <section key={month} className="section">
          <h2>{month}</h2>
          <div className="table-wrap card">
            <table>
              <thead>
                <tr><th>Date</th><th>Card label</th><th>Symptom word</th><th>Status</th></tr>
              </thead>
              <tbody>
                {list.map((row) => (
                  <tr key={row.id}>
                    <td>{formatDay(row.visitOn)}</td>
                    <td><Link href={`/desk/visits/${row.id}`}>{row.label}</Link></td>
                    <td>{row.symptomWord}</td>
                    <td>{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
      {!rows.length ? <p>The calendar is empty.</p> : null}
    </>
  );
}
