import type { Metadata } from "next";
import Link from "next/link";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Forbidden"
        title="That door stays shut."
        lede="The desk and the office are for staff. A visit holder sees only the dates linked to their login. Staff still cannot edit roles or delete users."
      />
      <p>If you followed a link into a page your role cannot open, go back to your home. The server actions refuse the change even if the button was visible.</p>
      <div className="cluster">
        <Link className="btn btn-primary" href="/">Home</Link>
        <Link className="btn" href="/login">Sign in</Link>
      </div>
      <Disclaimer />
    </article>
  );
}
