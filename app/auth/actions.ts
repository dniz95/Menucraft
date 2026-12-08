"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { RESTAURANT_COOKIE } from "@/lib/restaurant-cookie";
import { safeNextPath } from "@/lib/safe-next";
import { isSupabaseConfigured } from "@/lib/store-mode";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = { message: string } | null;

async function requestOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  if (!host) return "http://localhost:3000";
  return `${proto}://${host}`;
}

function cleanEmail(value: string): string | null {
  const email = value.trim().toLowerCase();
  if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

export async function authenticate(
  _previous: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  if (!isSupabaseConfigured()) {
    return { message: "Supabase is not configured, so sign-in is off." };
  }

  const intent = String(formData.get("intent") ?? "password");
  const email = cleanEmail(String(formData.get("email") ?? ""));
  const password = String(formData.get("password") ?? "");
  const next = safeNextPath(formData.get("next"));

  if (!email) return { message: "Enter the email address you want to sign in with." };

  const origin = await requestOrigin();
  const callback = `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const supabase = await createClient();

  if (intent === "magic") {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: callback },
    });
    if (error) return { message: "The sign-in email could not be sent. Try again in a minute." };
    return { message: "Check your email for a sign-in link." };
  }

  if (password.length < 8) return { message: "Use a password of at least 8 characters." };

  if (intent === "signup") {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: callback },
    });
    if (error) {
      return {
        message: "The account could not be created. If you already signed up, try signing in.",
      };
    }
    if (!data.session) {
      return { message: "Check your email to confirm the account, then sign in." };
    }
    redirect(next);
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    return {
      message:
        "That email and password did not match. Try again, or email yourself a sign-in link.",
    };
  }
  redirect(next);
}

export async function signOutAction() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  const jar = await cookies();
  jar.delete(RESTAURANT_COOKIE);
  redirect("/");
}
