import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Journal" };

export default async function BlogPage() {
  const posts = await prisma.blogPost.findMany({
    where: { published: true },
    orderBy: { publishedAt: "desc" },
    include: { author: { select: { name: true } } },
  });
  return (
    <article className="wrap section">
      <PageHead kicker="Journal" title="Notes on keeping a date book." lede="These entries explain the 14-day band and the limits of the software. They are not care instructions." />
      <div className="stack">
        {posts.map((post) => (
          <article className="card" key={post.id}>
            <h2><Link href={`/blog/${post.slug}`}>{post.title}</Link></h2>
            <p>{post.excerpt}</p>
            <p className="hint">{post.author?.name || "After Clinic"}{post.publishedAt ? ` · ${formatDay(post.publishedAt)}` : ""}</p>
          </article>
        ))}
        {!posts.length ? <p>The journal is empty until an editor publishes an entry.</p> : null}
      </div>
      <Disclaimer />
    </article>
  );
}
