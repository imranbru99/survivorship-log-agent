import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/components/forms";
import { Disclaimer, Flash, PageHead } from "@/components/ui";
import { one, type Query } from "@/lib/query";

export const metadata: Metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  return (
    <article className="wrap narrow section">
      <PageHead kicker="Register" title="A page for dates linked to you." lede="Registration creates a visit-holder login. It does not create a staff account, and it does not enter a follow-up date." />
      <Flash error={one(query.error)} notice={one(query.notice)} />
      <RegisterForm />
      <p>Already have a login? <Link href="/login">Sign in</Link>.</p>
      <Disclaimer />
    </article>
  );
}
