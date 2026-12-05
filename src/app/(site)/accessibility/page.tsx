import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";

export const metadata: Metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Accessibility"
        title="The book should be readable in cream or plum."
        lede="After Clinic uses a dark and light theme, a skip link, and visible focus. Tables stay quiet so a row is easy to scan."
      />
      <p>The theme control sits in the header and in each signed-in rail. It stores light or dark on this browser. A profile setting can also prefer light, dark, or the device theme until you override it with the button.</p>
      <p>Forms label every field. Errors are announced as alerts. The near band has a text caption as well as the plum mark, so the 14-day window is not color alone.</p>
      <p>If a page is hard to use, write through the contact form and name the page. We answer questions about the date book. We do not answer clinical questions.</p>
      <Disclaimer />
    </article>
  );
}
