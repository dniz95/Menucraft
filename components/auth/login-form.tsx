"use client";

import { useActionState } from "react";

import { authenticate, type AuthFormState } from "@/app/auth/actions";

const fieldClass =
  "w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink outline-none";

const buttonClass =
  "rounded-full px-4 py-2 text-sm font-medium disabled:opacity-50";

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(authenticate, null);

  return (
    <form action={action} className="mt-8 space-y-4">
      <input type="hidden" name="next" value={next} />
      <label className="block text-sm">
        <span className="mb-1 block text-ink-soft">Email</span>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          className={fieldClass}
        />
      </label>
      <label className="block text-sm">
        <span className="mb-1 block text-ink-soft">Password</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          className={fieldClass}
        />
        <span className="mt-1 block text-xs text-ink-soft">
          At least 8 characters. Leave it blank if you only want a sign-in link.
        </span>
      </label>
      {state?.message ? (
        <p role="status" className="rounded-xl bg-paper px-3 py-2 text-sm text-ink">
          {state.message}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          name="intent"
          value="password"
          disabled={pending}
          className={`${buttonClass} bg-ink text-cream`}
        >
          Sign in
        </button>
        <button
          type="submit"
          name="intent"
          value="signup"
          disabled={pending}
          className={`${buttonClass} border border-line bg-cream`}
        >
          Create account
        </button>
        <button
          type="submit"
          name="intent"
          value="magic"
          disabled={pending}
          className={`${buttonClass} text-ink-soft`}
        >
          Email me a link
        </button>
      </div>
    </form>
  );
}
