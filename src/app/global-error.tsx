"use client";

import { DISCLAIMER } from "@/lib/constants";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ background: "#f6efe6", color: "#3a1230", fontFamily: "Georgia, serif", padding: "2.5rem", margin: 0 }}>
        <p style={{ letterSpacing: "0.14em", textTransform: "uppercase", color: "#6a2a58" }}>After Clinic</p>
        <h1>The date book needs a moment.</h1>
        <p>{DISCLAIMER}</p>
        {error.digest ? <p>Reference {error.digest}</p> : null}
        <button type="button" onClick={() => reset()} style={{ marginTop: "1rem", padding: "0.6rem 1rem" }}>Try again</button>
      </body>
    </html>
  );
}
