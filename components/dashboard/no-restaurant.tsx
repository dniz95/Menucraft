import { signOutAction } from "@/app/auth/actions";
import { NewRestaurantForm } from "@/components/dashboard/restaurant-switcher";
import { Logo } from "@/components/logo";

export function NoRestaurant({ email }: { email: string | null }) {
  return (
    <main id="content" className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-5 py-16">
      <Logo />
      <h1 className="mt-8 font-display text-5xl tracking-tight">Create your first restaurant.</h1>
      <p className="mt-4 text-sm leading-6 text-ink-soft">
        You are signed in{email ? ` as ${email}` : ""}. Each restaurant has its own menu. You can
        add another later and switch between them.
      </p>
      <div className="mt-6">
        <NewRestaurantForm />
      </div>
      <form action={signOutAction} className="mt-6">
        <button type="submit" className="text-sm text-ink-soft">
          Sign out
        </button>
      </form>
    </main>
  );
}
