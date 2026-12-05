import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/forms";
import { Disclaimer, Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Sign in" title="Open the desk or your dates." lede="Administrators and staff land on the desk. A visit holder lands on their own page." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <LoginForm next={one(query.next)} />
      <ul>
        <li>admin@afterclinic.test / Admin12345!</li>
        <li>staff@afterclinic.test / Staff12345!</li>
        <li>user@afterclinic.test / User12345!</li>
      </ul>
      <p>Need a holder login? <Link href="/register">Create one</Link>.</p>
      <Disclaimer />
    </article>
  );
}
