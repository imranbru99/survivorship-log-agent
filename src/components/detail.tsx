import Link from "next/link";
import { Disclaimer, NearBand, NearPill } from "@/components/ui";
import { CONTACT_LINE, DISCLAIMER, NEAR_LINE } from "@/lib/constants";
import { formatDay, formatWhen } from "@/lib/format";
import type { VisitCard } from "@/lib/visits";
import { classify, noteHasUrgentWord, windowLabel } from "@/lib/window";
import { deleteVisit, setFilingState, setVisitStatus } from "@/server/visit-actions";

export function VisitDetail({
  visit,
  enabled,
  canWrite,
  canDelete,
  canFile,
  returnTo,
}: {
  visit: VisitCard;
  enabled: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canFile: boolean;
  returnTo: string;
}) {
  const view = classify(visit.visitOn);
  const urgent = noteHasUrgentWord(visit.note);
  const headline =
    visit.status === "kept"
      ? "Marked kept"
      : view.inWindow
        ? "Within 14 days"
        : view.kind === "later"
          ? "Later than 14 days"
          : "Outside the near band";
  return (
    <article className="stack">
      <header className="page-head">
        <p className="kicker">{headline}</p>
        <h1>{visit.label}</h1>
        <p className="lede">Follow-up {formatDay(visit.visitOn)}. {windowLabel(view.kind, view.days)}. Symptom word: {visit.symptomWord}.</p>
      </header>
      <NearBand visitOn={visit.visitOn} />
      <p><NearPill visitOn={visit.visitOn} status={visit.status} /></p>
      <p className="confirm">{DISCLAIMER}</p>
      {!enabled ? (
        <p className="banner warn">visitEnabled is off. VISIT_NEAR will not file a new sentence until the flag is on. The date stays on the book.</p>
      ) : null}
      {visit.status === "kept" ? (
        <p>This visit is marked kept, so an open sentence for this date closes on the next VISIT_NEAR run.</p>
      ) : view.inWindow ? (
        <p>Today is within 14 days of this date, so the job files “{NEAR_LINE}” while the visit stays scheduled.</p>
      ) : (
        <p>Today is not within 14 days of this date, so the job does not file the near sentence.</p>
      )}
      {urgent && view.inWindow && visit.status === "scheduled" ? (
        <p>The note contains fever or bleeding, so the job also files “{CONTACT_LINE}”</p>
      ) : (
        <p className="hint">The extra sentence is filed only when the note contains fever or bleeding and the date is within 14 days.</p>
      )}
      <section className="card">
        <h2>Date book entry</h2>
        <p>Status: {visit.status}</p>
        <p>Symptom word: {visit.symptomWord}</p>
        <p>Person: {visit.holder ? `${visit.holder.name} · ${visit.holder.email}` : "Unassigned"}</p>
        <p>Entered by: {visit.enteredBy?.name || "Unknown"}</p>
        <p>Updated {formatWhen(visit.updatedAt)}</p>
        {visit.note ? <p>{visit.note}</p> : <p className="hint">No note on this row.</p>}
      </section>
      <section className="stack">
        <h2>Filed sentences</h2>
        {visit.filings.length ? visit.filings.map((filing) => (
          <article className="card" key={filing.id}>
            <p><span className="pill">{filing.state}</span> · {filing.kind} · {formatDay(filing.visitOn)}</p>
            <p className="sentence">{filing.line}</p>
            {canFile && filing.state !== "closed" ? (
              <form className="cluster" action={setFilingState}>
                <input type="hidden" name="id" value={filing.id} />
                <input type="hidden" name="returnTo" value={returnTo} />
                {filing.state !== "acknowledged" ? <button className="btn" name="state" value="acknowledged" type="submit">Acknowledge</button> : null}
                <button className="btn btn-ghost" name="state" value="closed" type="submit">Close</button>
              </form>
            ) : null}
            {canFile ? <Link href={`/desk/filings/${filing.id}`}>Open sentence</Link> : null}
          </article>
        )) : <p>No sentence yet. A scheduled date inside 14 days gets one when visitEnabled is on and VISIT_NEAR runs.</p>}
      </section>
      {canWrite ? (
        <div className="cluster">
          <Link className="btn btn-primary" href={`/desk/visits/${visit.id}/edit`}>Edit date and word</Link>
          {visit.status === "scheduled" ? (
            <form action={setVisitStatus}>
              <input type="hidden" name="id" value={visit.id} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <input type="hidden" name="status" value="kept" />
              <button className="btn" type="submit">Mark kept</button>
            </form>
          ) : (
            <form action={setVisitStatus}>
              <input type="hidden" name="id" value={visit.id} />
              <input type="hidden" name="returnTo" value={returnTo} />
              <input type="hidden" name="status" value="scheduled" />
              <button className="btn" type="submit">Mark scheduled</button>
            </form>
          )}
        </div>
      ) : null}
      {canDelete ? (
        <form className="card stack" action={deleteVisit}>
          <input type="hidden" name="id" value={visit.id} />
          <input type="hidden" name="returnTo" value={returnTo} />
          <label className="check"><input type="checkbox" name="confirm" /> Remove this visit from the book</label>
          <button className="btn btn-danger" type="submit">Remove visit</button>
        </form>
      ) : null}
      <Disclaimer />
    </article>
  );
}
