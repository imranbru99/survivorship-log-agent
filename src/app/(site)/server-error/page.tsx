import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Server error" };

export default function ServerErrorPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Server error"
        title="The date book hit a server problem."
        lede="This page explains the error boundary. Dates already saved remain on the book."
      />
      <p>Try the page again from the desk or the office. The audit log may show the last successful change. Nothing on this page is a diagnosis, and no file was read while the error was shown.</p>
      <div className="cluster">
        <Link className="btn btn-primary" href="/">Home</Link>
        <Link className="btn" href="/contact">Contact the desk</Link>
      </div>
      <Disclaimer />
    </article>
  );
}
