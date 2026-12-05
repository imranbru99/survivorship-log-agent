import type { Metadata } from "next";
import { ContactForm } from "@/components/forms";
import { Disclaimer, Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";
import { clinicProfile } from "@/lib/settings";

export const metadata: Metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const clinic = await clinicProfile();
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="Contact"
        title="Ask about the date book."
        lede="Write about the desk, the 14-day band, or a plan. Do not send questions that need oncology care. Those belong with your clinic or emergency services."
      />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <p>{clinic.name} · {clinic.address} · {clinic.phone}</p>
      <p className="hint">{clinic.hours}</p>
      <ContactForm />
      <Disclaimer />
    </article>
  );
}
