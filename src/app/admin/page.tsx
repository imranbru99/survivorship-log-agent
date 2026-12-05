import type { Metadata } from "next";
import Link from "next/link";
import { BarList, Flash, NearChart, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { visitEnabled } from "@/lib/settings";
import { classify } from "@/lib/window";

export const metadata: Metadata = { title: "Office" };

export default async function AdminHome({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const enabled = await visitEnabled();
  const [visits, filings, jobs, users, roles] = await Promise.all([
    prisma.visit.findMany(),
    prisma.filing.groupBy({ by: ["state"], _count: { _all: true } }),
    prisma.job.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.user.groupBy({ by: ["roleId"], _count: { _all: true } }),
    prisma.role.findMany(),
  ]);
  const roleName = Object.fromEntries(roles.map((role) => [role.id, role.name]));
  const near = visits.filter((row) => row.status === "scheduled" && classify(row.visitOn).inWindow);
  const later = visits.filter((row) => row.status === "scheduled" && classify(row.visitOn).kind === "later");
  const earlier = visits.filter((row) => row.status === "scheduled" && classify(row.visitOn).kind === "earlier");
  const kept = visits.filter((row) => row.status === "kept").length;
  const count = (rows: { state?: string; status?: string; _count: { _all: number } }[], key: string, field: "state" | "status") =>
    rows.find((row) => row[field] === key)?._count._all || 0;
  return (
    <>
      <PageHead kicker="Office" title="The date book at a glance." lede={`visitEnabled is ${enabled ? "on" : "off"}. Staff can read this office. They cannot edit roles or delete users.`} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <section>
        <h2>Scheduled visits inside 14 days</h2>
        <NearChart points={near.map((row) => ({ id: row.id, name: row.label, days: classify(row.visitOn).days, href: `/admin/visits/${row.id}` }))} />
      </section>
      <div className="grid-2 section">
        <section className="card">
          <h2>Window</h2>
          <BarList rows={[
            { label: "Near, within 14 days", value: near.length },
            { label: "Later", value: later.length },
            { label: "Outside, past", value: earlier.length },
            { label: "Marked kept", value: kept },
          ]} />
        </section>
        <section className="card">
          <h2>Sentences</h2>
          <BarList rows={["open", "acknowledged", "closed"].map((state) => ({ label: state, value: count(filings, state, "state") }))} />
        </section>
        <section className="card">
          <h2>Jobs</h2>
          <BarList rows={["pending", "running", "completed", "failed"].map((status) => ({ label: status, value: count(jobs, status, "status") }))} />
        </section>
        <section className="card">
          <h2>Logins</h2>
          <BarList rows={users.map((row) => ({ label: roleName[row.roleId] || "Role", value: row._count._all }))} />
        </section>
      </div>
      <div className="cluster">
        <Link className="btn btn-primary" href="/admin/visits">Visits</Link>
        <Link className="btn" href="/admin/jobs">VISIT_NEAR jobs</Link>
        <Link className="btn" href="/admin/settings">visitEnabled</Link>
      </div>
    </>
  );
}
