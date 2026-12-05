import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { prisma } from "@/lib/prisma";
import { one, type Query } from "@/lib/query";
import { deleteMedia, saveMedia } from "@/server/content-actions";

export const metadata: Metadata = { title: "Media notes" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const rows = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageHead kicker="Media notes" title="Filenames and captions only." lede="The book does not upload a file and does not read an image. A note points at a path that already exists, such as the brand mark." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {rows.map((row) => (
        <form className="card stack" key={row.id} action={saveMedia}>
          <input type="hidden" name="id" value={row.id} />
          <label>Filename<input name="filename" required defaultValue={row.filename} /></label>
          <label>MIME type<input name="mimeType" required defaultValue={row.mimeType} /></label>
          <label>URL<input name="url" required defaultValue={row.url} /></label>
          <label>Caption<input name="alt" defaultValue={row.alt} /></label>
          <label>Size in bytes<input name="sizeBytes" type="number" min={0} defaultValue={row.sizeBytes} /></label>
          <button className="btn" type="submit">Save note</button>
        </form>
      ))}
      {rows.map((row) => (
        <form key={`del-${row.id}`} action={deleteMedia}>
          <input type="hidden" name="id" value={row.id} />
          <button className="btn btn-ghost" type="submit">Remove {row.filename}</button>
        </form>
      ))}
      <form className="card stack" action={saveMedia}>
        <h2>New note</h2>
        <label>Filename<input name="filename" required minLength={3} /></label>
        <label>MIME type<input name="mimeType" required defaultValue="image/svg+xml" /></label>
        <label>URL<input name="url" required defaultValue="/brand/mark.svg" /></label>
        <label>Caption<input name="alt" /></label>
        <label>Size in bytes<input name="sizeBytes" type="number" min={0} defaultValue={0} /></label>
        <button className="btn btn-primary" type="submit">Add note</button>
      </form>
    </>
  );
}
