import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteBlog, saveBlog } from "@/server/content-actions";

type Params = { params: Promise<{ id: string }>; searchParams: Promise<Query> };

export const metadata: Metadata = { title: "Edit entry" };

export default async function EditPost({ params, searchParams }: Params) {
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageHead kicker={post.published ? "Published" : "Draft"} title={post.title} />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="card stack" action={saveBlog}>
        <input type="hidden" name="id" value={post.id} />
        <label>Title<input name="title" required minLength={4} maxLength={140} defaultValue={post.title} /></label>
        <label>Slug<input name="slug" defaultValue={post.slug} /></label>
        <label>Excerpt<textarea name="excerpt" required minLength={12} maxLength={280} defaultValue={post.excerpt} /></label>
        <label>Body<textarea name="content" required minLength={40} maxLength={8000} defaultValue={post.content} /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked={post.published} /> Published</label>
        <button className="btn btn-primary" type="submit">Save entry</button>
      </form>
      <form action={deleteBlog}>
        <input type="hidden" name="id" value={post.id} />
        <button className="btn btn-danger" type="submit">Remove entry</button>
      </form>
    </>
  );
}
