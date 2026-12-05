import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteTestimonial, saveTestimonial } from "@/server/content-actions";

export const metadata: Metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const rows = await prisma.testimonial.findMany({ orderBy: { createdAt: "asc" } });
  return (
    <>
      <PageHead kicker="Quotes" title="Words from the desk, not from a clinic result." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {rows.map((row) => (
        <form className="card stack" key={row.id} action={saveTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <label>Quote<textarea name="quote" required minLength={12} maxLength={400} defaultValue={row.quote} /></label>
          <label>Author<input name="author" required defaultValue={row.author} /></label>
          <label>Role<input name="role" required defaultValue={row.role} /></label>
          <label>Practice<input name="practice" required defaultValue={row.practice} /></label>
          <label className="check"><input type="checkbox" name="published" defaultChecked={row.published} /> Published</label>
          <button className="btn" type="submit">Save quote</button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`del-${row.id}`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">Remove {row.author}</button>
        </form>
      ))}
      <form className="card stack" action={saveTestimonial}>
        <h2>New quote</h2>
        <label>Quote<textarea name="quote" required minLength={12} maxLength={400} /></label>
        <label>Author<input name="author" required /></label>
        <label>Role<input name="role" required /></label>
        <label>Practice<input name="practice" required /></label>
        <label className="check"><input type="checkbox" name="published" defaultChecked /> Published</label>
        <button className="btn btn-primary" type="submit">Add quote</button>
      </form>
    </>
  );
}
