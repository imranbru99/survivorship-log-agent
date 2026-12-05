import Link from "next/link";
import { CONTACT_LINE, DISCLAIMER, NEAR_LINE } from "@/lib/constants";
import { classify, windowLabel } from "@/lib/window";
import { formatDay } from "@/lib/format";
import type { VisitCard } from "@/lib/visits";

export function Flash({ error, notice }: { error?: string; notice?: string }) {
  if (error) return <p className="banner bad" role="alert">{error}</p>;
  if (notice) return <p className="banner good" role="status">{notice}</p>;
  return null;
}

export function PageHead({ kicker, title, lede }: { kicker?: string; title: string; lede?: string }) {
  return (
    <header className="page-head">
      {kicker ? <p className="kicker">{kicker}</p> : null}
      <h1>{title}</h1>
      {lede ? <p className="lede">{lede}</p> : null}
    </header>
  );
}

export function Disclaimer() {
  return <p className="note">{DISCLAIMER}</p>;
}

export function SentencePair() {
  return (
    <div className="stack">
      <p className="sentence">{NEAR_LINE}</p>
      <p className="sentence quiet">{CONTACT_LINE}</p>
    </div>
  );
}

export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      {text.split(/\n\n+/).map((paragraph) => (
        <p key={paragraph.slice(0, 64)}>{paragraph}</p>
      ))}
    </div>
  );
}

export function EmptyState({ title, body, href, label }: { title: string; body: string; href?: string; label?: string }) {
  return (
    <div className="card">
      <h2>{title}</h2>
      <p>{body}</p>
      {href && label ? <Link className="btn btn-primary" href={href}>{label}</Link> : null}
    </div>
  );
}

export function TodaySlip({ date }: { date: Date }) {
  return (
    <div className="slip" aria-hidden>
      <span>{date.toLocaleDateString("en-US", { month: "short" })}</span>
      <strong>{date.getDate()}</strong>
      <em>{date.getFullYear()}</em>
    </div>
  );
}

export function NearPill({ visitOn, status }: { visitOn: Date; status?: string }) {
  if (status === "kept") return <span className="pill pill-kept">kept</span>;
  const view = classify(visitOn);
  const tone = view.kind === "near" ? "pill-near" : view.kind === "later" ? "pill-later" : "pill-off";
  return <span className={`pill ${tone}`}>{windowLabel(view.kind, view.days)}</span>;
}

export function NearBand({ visitOn }: { visitOn: Date }) {
  const days = classify(visitOn).days;
  const min = -21;
  const max = 56;
  const span = max - min;
  const pos = (value: number) => `${((Math.max(min, Math.min(max, value)) - min) / span) * 100}%`;
  const start = ((-14 - min) / span) * 100;
  const end = ((14 - min) / span) * 100;
  return (
    <div>
      <div className="band" aria-hidden>
        <div className="band-near" style={{ left: `${start}%`, width: `${end - start}%` }} />
        <div className="band-today" style={{ left: pos(0) }} />
        <div className="band-mark" style={{ left: pos(days) }} />
      </div>
      <div className="band-caption">
        <span>21 days ago</span>
        <span>14-day near band</span>
        <span>56 days ahead</span>
      </div>
    </div>
  );
}

export function BarList({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <div className="bars">
      {rows.map((row) => (
        <div className="bar-row" key={row.label}>
          <span>{row.label}</span>
          <div className="bar-track" aria-hidden>
            <div className="bar-fill" style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
          <strong>{row.value}</strong>
        </div>
      ))}
    </div>
  );
}

export function NearChart({ points }: { points: { id: string; name: string; days: number; href: string }[] }) {
  const width = 640;
  const height = 180;
  const xFor = (days: number) => ((Math.max(-14, Math.min(14, days)) + 14) / 28) * (width - 48) + 24;
  return (
    <svg className="near-chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Scheduled visits inside 14 days">
      <line className="axis" x1="24" y1="100" x2={width - 24} y2="100" />
      <line className="today" x1={xFor(0)} y1="36" x2={xFor(0)} y2="148" />
      <text x={xFor(0)} y="26" textAnchor="middle">Today</text>
      <text x="24" y="168">-14</text>
      <text x={width - 40} y="168">+14</text>
      {points.map((point, index) => (
        <Link key={point.id} href={point.href}>
          <circle cx={xFor(point.days)} cy={78 - (index % 3) * 16} r="6" />
          <text x={xFor(point.days) + 10} y={82 - (index % 3) * 16}>{point.name}</text>
        </Link>
      ))}
    </svg>
  );
}

export function VisitTable({ rows, hrefBase }: { rows: VisitCard[]; hrefBase: string }) {
  if (!rows.length) return <p className="hint">No visits in this list.</p>;
  return (
    <div className="table-wrap card">
      <table>
        <thead>
          <tr>
            <th>Card label</th>
            <th>Follow-up</th>
            <th>Symptom word</th>
            <th>Window</th>
            <th>Holder</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className={row.status === "scheduled" && classify(row.visitOn).inWindow ? "near" : ""}>
              <td><Link href={`${hrefBase}/${row.id}`}>{row.label}</Link></td>
              <td>{formatDay(row.visitOn)}</td>
              <td>{row.symptomWord}</td>
              <td><NearPill visitOn={row.visitOn} status={row.status} /></td>
              <td>{row.holder?.name || "Unassigned"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
