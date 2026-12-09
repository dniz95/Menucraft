"use client";

import { useActionState } from "react";

import {
  createRestaurantAction,
  switchRestaurantAction,
  type RestaurantActionState,
} from "@/app/dashboard/actions";
import type { RestaurantSummary } from "@/lib/menu-repository";

const fieldClass =
  "w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink outline-none";

export function RestaurantSwitcher({
  restaurants,
  currentId,
}: {
  restaurants: RestaurantSummary[];
  currentId: string;
}) {
  return (
    <form action={switchRestaurantAction} className="flex items-center gap-2">
      <label htmlFor="restaurantId" className="text-xs font-medium uppercase tracking-[0.14em] text-ink-soft">
        Restaurant
      </label>
      <select
        id="restaurantId"
        name="restaurantId"
        defaultValue={currentId}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className="rounded-full border border-line bg-paper px-3 py-2 text-sm text-ink"
      >
        {restaurants.map((restaurant) => (
          <option key={restaurant.id} value={restaurant.id}>
            {restaurant.name}
          </option>
        ))}
      </select>
    </form>
  );
}

export function NewRestaurantForm({ compact = false }: { compact?: boolean }) {
  const [state, action, pending] = useActionState<RestaurantActionState, FormData>(
    createRestaurantAction,
    null,
  );

  if (compact) {
    return (
      <form action={action} className="flex flex-wrap items-center gap-2">
        <input
          name="name"
          aria-label="New restaurant name"
          placeholder="New restaurant"
          required
          maxLength={80}
          className="w-40 rounded-full border border-line bg-paper px-3 py-2 text-sm text-ink outline-none"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-full bg-sage px-3 py-2 text-sm font-medium text-cream disabled:opacity-50"
        >
          Add
        </button>
        {state?.message ? (
          <p role="alert" className="text-sm text-sold">
            {state.message}
          </p>
        ) : null}
      </form>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <label className="block text-sm">
        <span className="mb-1 block text-ink-soft">Restaurant name</span>
        <input name="name" required maxLength={80} className={fieldClass} placeholder="Juniper & Rye" />
      </label>
      {state?.message ? (
        <p role="alert" className="text-sm text-sold">
          {state.message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream disabled:opacity-50"
      >
        Create restaurant
      </button>
    </form>
  );
}
