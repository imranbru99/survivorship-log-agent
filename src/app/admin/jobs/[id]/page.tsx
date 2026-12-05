import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui";
import { formatWhen } from "@/lib/format";
import { prisma } from "@/lib/prisma";

type Params = { params: Promise<{ id: string }> };

export const metadata: Metadata = { title: "Job" };

export default async function JobPage({ params }: Params) {
  const { id } = await params;
  const job = await prisma.job.findUnique({ where: { id } });
  if (!job) notFound();
  return (
    <>
      <PageHead kicker={job.status} title={job.type} lede={`Created ${formatWhen(job.createdAt)}. Attempts ${job.attempts} of ${job.maxAttempts}.`} />
      <section className="card">
        <h2>Payload</h2>
        <pre>{job.payload}</pre>
        <h2>Result</h2>
        <pre>{job.result || "No result yet."}</pre>
        {job.lastError ? <p className="banner bad">{job.lastError}</p> : null}
      </section>
    </>
  );
}
