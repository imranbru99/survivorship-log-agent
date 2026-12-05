import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { saveBlog } from "@/server/content-actions";

export const metadata: Metadata = { title: "New entry" };

export default async function NewPost({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  return (
    <>
      <PageHead kicker="Journal" title="Write about the date book." lede="Do not add treatment steps, a prognosis, or a diagnosis." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <form className="card stack" action={saveBlog}>
        <label>Title<input name="title" required minLength={4} maxLength={140} /></label>
        <label>Slug<input name="slug" placeholder="fourteen-day-band" /></label>
        <label>Excerpt<textarea name="excerpt" required minLength={12} maxLength={280} /></label>
        <label>Body<textarea name="content" required minLength={40} maxLength={8000} /></label>
        <label className="check"><input type="checkbox" name="published" /> Published</label>
        <button className="btn btn-primary" type="submit">Save entry</button>
      </form>
    </>
  );
}
