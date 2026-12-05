import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "CSV" };

export default async function AdminExport() {
  const user = await requireAdmin();
  return (
    <>
      <PageHead kicker="CSV" title="Export the visit book." lede="Columns cover the label, date, symptom word, window, holder, and open sentences." />
      {hasPerm(user, "csv.export") ? (
        <p><Link className="btn btn-primary" href="/api/export/visits">Download visits.csv</Link></p>
      ) : (
        <p>Your role cannot export.</p>
      )}
    </>
  );
}
