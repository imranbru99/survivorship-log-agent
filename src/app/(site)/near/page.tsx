import type { Metadata } from "next";
import { Disclaimer, NearBand, PageHead } from "@/components/ui";
import { CONTACT_LINE, NEAR_LINE, WINDOW_DAYS } from "@/lib/constants";
import { addDays } from "@/lib/window";

export const metadata: Metadata = { title: "Near band" };

export default function NearPage() {
  const today = new Date();
  const ten = addDays(today, 10);
  const forty = addDays(today, 40);
  return (
    <article className="wrap section">
      <PageHead
        kicker="Near band"
        title={`Within ${WINDOW_DAYS} days, the job files a sentence.`}
        lede="The band is calendar days, counted from today at runtime. Fourteen days ahead is near. Fifteen is later. Forty is later. Ten is the seed’s near example."
      />
      <section className="card">
        <h2>Ten days ahead</h2>
        <NearBand visitOn={ten} />
        <p>This mark is inside the plum band, so a scheduled visit on this date gets “{NEAR_LINE}”</p>
      </section>
      <section className="card">
        <h2>Forty days ahead</h2>
        <NearBand visitOn={forty} />
        <p>This mark sits past the band. The job does not file the near sentence, and it does not file the contact sentence either.</p>
      </section>
      <section className="card">
        <h2>The second sentence</h2>
        <p className="sentence">{CONTACT_LINE}</p>
        <p>It is added only when the visit is already near and the note contains fever or bleeding. The sentence points to a clinic or emergency services. It is not a treatment step.</p>
      </section>
      <Disclaimer />
    </article>
  );
}
