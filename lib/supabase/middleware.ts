import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { isSupabaseConfigured, supabasePublicEnv } from "@/lib/store-mode";

function carrySession(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  for (const key of ["cache-control", "expires", "pragma"]) {
    const value = from.headers.get(key);
    if (value) to.headers.set(key, value);
  }
}

/**
 * Refreshes the Supabase session cookie and sends unsigned visitors away
 * from the dashboard. When Supabase is not configured this does nothing,
 * so the JSON demo stays open.
 */
export async function updateSession(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.next({ request });

  let supabaseResponse = NextResponse.next({ request });
  const { url, anonKey } = supabasePublicEnv();

  try {
    const supabase = createServerClient(url, anonKey, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options);
          });
          Object.entries(headers).forEach(([key, value]) => {
            supabaseResponse.headers.set(key, value);
          });
        },
      },
    });

    const { data } = await supabase.auth.getUser();
    const user = data.user;
    const path = request.nextUrl.pathname;
    const isDashboard = path === "/dashboard" || path.startsWith("/dashboard/");

    if (!user && isDashboard) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = "/login";
      redirectUrl.searchParams.set("next", path);
      const redirectResponse = NextResponse.redirect(redirectUrl);
      carrySession(supabaseResponse, redirectResponse);
      return redirectResponse;
    }

    return supabaseResponse;
  } catch {
    const path = request.nextUrl.pathname;
    const isDashboard = path === "/dashboard" || path.startsWith("/dashboard/");
    if (!isDashboard) return NextResponse.next({ request });
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set("error", "config");
    return NextResponse.redirect(redirectUrl);
  }
}
