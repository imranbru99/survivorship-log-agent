import type { Metadata } from "next";
import { Disclaimer, PageHead } from "@/components/ui";
import { clinicProfile } from "@/lib/settings";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const clinic = await clinicProfile();
  return (
    <article className="wrap narrow section">
      <PageHead
        kicker="About"
        title="A quiet book for dates that already exist."
        lede="After Clinic started as a desk habit at Plum Court: copy the follow-up date from the card, store one symptom word, and let a job notice when that date is close."
      />
      <p>{clinic.name} keeps the book at {clinic.address}. The desk is open {clinic.hours}. Call {clinic.phone} if you want a walkthrough of the date book. The phone line does not give oncology care.</p>
      <p>Administrators, visit clerks, and the person named on a row each have a login. Clerks can run the desk and the office. They cannot edit roles and they cannot delete users. The person can read the dates linked to their login and cannot change them.</p>
      <p>The plum band is fourteen days. Inside it, the job files one sentence asking you to bring questions to that visit. If the note contains fever or bleeding, it files a second sentence that points you to your oncology clinic or emergency services. Those are the only sentences. There is no treatment plan in the software.</p>
      <Disclaimer />
    </article>
  );
}
