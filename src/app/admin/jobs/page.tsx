import type { Metadata } from "next";
import Link from "next/link";
import { Flash, PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { enqueueVisitNear, runQueuedJobs } from "@/server/visit-actions";

export const metadata: Metadata = { title: "Jobs" };

export default async function JobsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const jobs = await prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <>
      <PageHead kicker="Jobs" title="VISIT_NEAR" lede="Enqueue the job, then run the queue. The same queue runs from npm run jobs. The clock at run time is the real current date." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <div className="cluster">
        <form action={enqueueVisitNear}><button className="btn" type="submit">Enqueue VISIT_NEAR</button></form>
        <form action={runQueuedJobs}><button className="btn btn-primary" type="submit">Run queued jobs</button></form>
      </div>
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>Type</th><th>Status</th><th>Attempts</th><th>When</th><th>Result</th></tr>
          </thead>
          <tbody>
            {jobs.map((job) => (
              <tr key={job.id}>
                <td><Link href={`/admin/jobs/${job.id}`}>{job.type}</Link></td>
                <td>{job.status}</td>
                <td>{job.attempts}</td>
                <td>{formatWhen(job.createdAt)}</td>
                <td>{job.lastError || job.result.slice(0, 140)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
