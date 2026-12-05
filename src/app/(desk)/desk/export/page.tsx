import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { requireDesk } from "@/lib/session";

export const metadata: Metadata = { title: "CSV" };

export default async function DeskExportPage() {
  const user = await requireDesk();
  const allowed = hasPerm(user, "csv.export");
  return (
    <>
      <PageHead kicker="CSV" title="Download the visit book." lede="The file lists the card label, follow-up date, symptom word, window, holder, and any open sentences." />
      {allowed ? (
        <p><Link className="btn btn-primary" href="/api/export/visits">Download visits.csv</Link></p>
      ) : (
        <p>Your role cannot export the book.</p>
      )}
    </>
  );
}
