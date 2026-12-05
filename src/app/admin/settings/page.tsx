import type { Metadata } from "next";
import { Flash, PageHead } from "@/components/ui";
import { hasPerm } from "@/lib/access";
import { one, type Query } from "@/lib/query";
import { requireAdmin } from "@/lib/session";
import { clinicProfile, visitEnabled } from "@/lib/settings";
import { updateSettings } from "@/server/admin-actions";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const [actor, clinic, enabled] = await Promise.all([requireAdmin(), clinicProfile(), visitEnabled()]);
  const canWrite = hasPerm(actor, "settings.write");
  return (
    <>
      <PageHead kicker="Settings" title="visitEnabled and the desk card." lede="The flag decides whether VISIT_NEAR writes sentences. Dates stay on the book either way." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      {canWrite ? (
        <form className="card stack" action={updateSettings}>
          <label>Clinic name<input name="clinicName" required minLength={2} maxLength={80} defaultValue={clinic.name} /></label>
          <label>Phone<input name="clinicPhone" maxLength={40} defaultValue={clinic.phone} /></label>
          <label>Address<input name="clinicAddress" maxLength={160} defaultValue={clinic.address} /></label>
          <label>Hours<input name="clinicHours" maxLength={160} defaultValue={clinic.hours} /></label>
          <label className="check"><input type="checkbox" name="visitEnabled" defaultChecked={enabled} /> visitEnabled</label>
          <button className="btn btn-primary" type="submit">Save settings</button>
        </form>
      ) : (
        <p>visitEnabled is {enabled ? "on" : "off"}. Your role cannot change settings.</p>
      )}
    </>
  );
}
