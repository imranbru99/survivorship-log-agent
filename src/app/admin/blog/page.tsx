import type { Metadata } from "next";
import Link from "next/link";
import { PageHead } from "@/components/ui";
import { formatDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Journal" };

export default async function AdminBlog() {
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <>
      <PageHead kicker="Journal" title="Entries about the date book." />
      <p><Link className="btn btn-primary" href="/admin/blog/new">New entry</Link></p>
      <div className="table-wrap card">
        <table>
          <thead>
            <tr><th>Title</th><th>Slug</th><th>Published</th><th>Updated</th></tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post.id}>
                <td><Link href={`/admin/blog/${post.id}`}>{post.title}</Link></td>
                <td>{post.slug}</td>
                <td>{post.published ? "yes" : "draft"}</td>
                <td>{formatDay(post.updatedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
