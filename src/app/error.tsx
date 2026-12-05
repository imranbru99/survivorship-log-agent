"use client";

import Link from "next/link";
import { DISCLAIMER } from "@/lib/constants";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="narrow section">
      <p className="kicker">Date book</p>
      <h1>This page stopped before it finished.</h1>
      <p className="lede">The date book could not complete that view. Try it again, or read the server error notes.</p>
      <p className="confirm">{DISCLAIMER}</p>
      {error.digest ? <p className="hint">Reference {error.digest}</p> : null}
      <div className="cluster">
        <button className="btn btn-primary" type="button" onClick={() => reset()}>Try again</button>
        <Link className="btn" href="/server-error">Server error notes</Link>
        <Link className="btn btn-ghost" href="/">Home</Link>
      </div>
    </main>
  );
}
