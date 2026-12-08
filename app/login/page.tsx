import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { LoginForm } from "@/components/auth/login-form";
import { Logo } from "@/components/logo";
import { safeNextPath } from "@/lib/safe-next";
import { isSupabaseConfigured } from "@/lib/store-mode";
import { getAuthUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Owner sign-in for MenuForge.",
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const errors: Record<string, string> = {
  "missing-code": "That sign-in link is incomplete. Request a new one.",
  link: "That sign-in link expired or was already used. Request a new one.",
  config: "Supabase did not accept the connection. Check the URL and anon key, then restart the server.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const next = safeNextPath(params.next);
  const error = params.error ? errors[params.error] : undefined;

  if (!isSupabaseConfigured()) {
    return (
      <main id="content" className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-16">
        <Logo />
        <h1 className="mt-8 font-display text-5xl tracking-tight">Sign-in is off</h1>
        <p className="mt-4 text-sm leading-6 text-ink-soft">
          This copy of MenuForge is using the local JSON file, so the dashboard is open and there
          is one sample restaurant. Accounts turn on after a Supabase project is connected. The
          steps are in <span className="font-medium text-ink">docs/supabase-setup.md</span>.
        </p>
        <Link
          href="/dashboard"
          className="mt-8 w-fit rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream"
        >
          Open the dashboard
        </Link>
      </main>
    );
  }

  const user = await getAuthUser();
  if (user) redirect(next);

  return (
    <main id="content" className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-16">
      <Logo />
      <h1 className="mt-8 font-display text-5xl tracking-tight">Sign in</h1>
      <p className="mt-4 text-sm leading-6 text-ink-soft">
        Owners sign in to edit their restaurants. A guest can still read a menu without an account.
      </p>
      {error ? (
        <p role="alert" className="mt-4 rounded-xl bg-sold/10 px-3 py-2 text-sm text-sold">
          {error}
        </p>
      ) : null}
      <LoginForm next={next} />
    </main>
  );
}
