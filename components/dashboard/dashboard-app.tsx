"use client";

import Link from "next/link";
import { useState, useTransition, type DragEvent, type FormEvent } from "react";

import { signOutAction } from "@/app/auth/actions";
import {
  moveCategories,
  moveItems,
  removeCategory,
  removeItem,
  resetSampleMenu,
  saveCategory,
  saveItem,
  saveNewCategory,
  saveNewItem,
} from "@/app/dashboard/actions";
import { AiSuggest } from "@/components/dashboard/ai-suggest";
import { NewRestaurantForm, RestaurantSwitcher } from "@/components/dashboard/restaurant-switcher";
import { Logo } from "@/components/logo";
import { useLiveMenu } from "@/components/menu/use-live-menu";
import { cx } from "@/lib/cx";
import { categoriesInOrder, itemsInCategory, type EditResult, type ItemInput } from "@/lib/menu-edits";
import type { OwnerAccount } from "@/lib/menu-repository";
import { centsToDollarInput, dollarsToCents, formatPrice } from "@/lib/money";
import type { Menu, MenuCategory, MenuItem } from "@/lib/types";

type ItemForm = {
  id: string | null;
  categoryId: string;
  name: string;
  description: string;
  price: string;
  available: boolean;
  hidden: boolean;
};

const fieldClass =
  "w-full rounded-xl border border-line bg-paper px-3 py-2 text-sm text-ink outline-none";

function toForm(item: MenuItem): ItemForm {
  return {
    id: item.id,
    categoryId: item.categoryId,
    name: item.name,
    description: item.description,
    price: centsToDollarInput(item.priceCents),
    available: item.available,
    hidden: item.hidden,
  };
}

function blankForm(categoryId: string): ItemForm {
  return {
    id: null,
    categoryId,
    name: "",
    description: "",
    price: "",
    available: true,
    hidden: false,
  };
}

function isDirty(form: ItemForm, source: Menu): boolean {
  if (!form.id) return true;
  const item = source.items.find((entry) => entry.id === form.id);
  if (!item) return true;
  const saved = toForm(item);
  return (
    form.categoryId !== saved.categoryId ||
    form.name !== saved.name ||
    form.description !== saved.description ||
    form.price !== saved.price ||
    form.available !== saved.available ||
    form.hidden !== saved.hidden
  );
}

function moveId(ids: string[], id: string, direction: -1 | 1): string[] | null {
  const index = ids.indexOf(id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= ids.length) return null;
  const next = [...ids];
  const moved = next.splice(index, 1)[0];
  if (!moved) return null;
  next.splice(target, 0, moved);
  return next;
}

function placeId(ids: string[], fromId: string, toId: string): string[] | null {
  if (fromId === toId) return null;
  const from = ids.indexOf(fromId);
  const to = ids.indexOf(toId);
  if (from < 0 || to < 0) return null;
  const next = [...ids];
  const moved = next.splice(from, 1)[0];
  if (!moved) return null;
  next.splice(to, 0, moved);
  return next;
}

function Grip() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4">
      <circle cx="6" cy="4" r="1" fill="currentColor" />
      <circle cx="10" cy="4" r="1" fill="currentColor" />
      <circle cx="6" cy="8" r="1" fill="currentColor" />
      <circle cx="10" cy="8" r="1" fill="currentColor" />
      <circle cx="6" cy="12" r="1" fill="currentColor" />
      <circle cx="10" cy="12" r="1" fill="currentColor" />
    </svg>
  );
}

export function DashboardApp({ initial, account }: { initial: Menu; account: OwnerAccount }) {
  const { menu, connection, pulse, push } = useLiveMenu(
    initial,
    "/api/menu/events?scope=editor",
    "/api/menu?scope=editor",
  );
  const categories = categoriesInOrder(menu);
  const [selectedId, setSelectedId] = useState(categories[0]?.id ?? "");
  const selected = categories.find((category) => category.id === selectedId) ?? categories[0] ?? null;
  const [draft, setDraft] = useState<ItemForm | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [newCategory, setNewCategory] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [itemDeleteFor, setItemDeleteFor] = useState<string | null>(null);
  const [categoryDeleteFor, setCategoryDeleteFor] = useState<string | null>(null);
  const [categoryDraft, setCategoryDraft] = useState({
    id: selected?.id ?? "",
    name: selected?.name ?? "",
    description: selected?.description ?? "",
  });
  const [isPending, startTransition] = useTransition();

  if (selected && categoryDraft.id !== selected.id) {
    setCategoryDraft({
      id: selected.id,
      name: selected.name,
      description: selected.description,
    });
  }

  if (draft?.id && !menu.items.some((item) => item.id === draft.id)) {
    setDraft(null);
  }

  const items = selected ? itemsInCategory(menu, selected.id) : [];
  const categoryName =
    categories.find((category) => category.id === draft?.categoryId)?.name ?? selected?.name ?? "";

  function run(
    action: () => Promise<EditResult>,
    after?: (result: Extract<EditResult, { ok: true }>) => void,
  ) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (!result.ok) {
          setError(result.message);
          return;
        }
        push(result.menu);
        if (result.focusCategoryId) setSelectedId(result.focusCategoryId);
        after?.(result);
      } catch {
        setError("The menu could not be saved. Try again.");
      }
    });
  }

  function submitCategory(event: FormEvent) {
    event.preventDefault();
    const name = newCategory;
    run(
      () => saveNewCategory(name),
      () => setNewCategory(""),
    );
  }

  function submitCategoryDetails(event: FormEvent) {
    event.preventDefault();
    if (!selected) return;
    run(() =>
      saveCategory(selected.id, {
        name: categoryDraft.name,
        description: categoryDraft.description,
      }),
    );
  }

  function submitDraft(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    const priceCents = dollarsToCents(draft.price);
    if (priceCents === null) {
      setError("Enter a price like 14 or 14.50.");
      return;
    }
    const input: ItemInput = {
      categoryId: draft.categoryId,
      name: draft.name,
      description: draft.description,
      priceCents,
      available: draft.available,
      hidden: draft.hidden,
    };
    const id = draft.id;
    run(
      () => (id ? saveItem(id, input) : saveNewItem(input)),
      (result) => {
        if (!result.focusItemId) return;
        const saved = result.menu.items.find((item) => item.id === result.focusItemId);
        if (!saved) return;
        setSelectedId(saved.categoryId);
        setDraft(toForm(saved));
      },
    );
  }

  function toggleAvailable(item: MenuItem) {
    const nextAvailable = !item.available;
    if (draft?.id === item.id && isDirty(draft, menu)) {
      setDraft({ ...draft, available: !draft.available });
      return;
    }
    if (draft?.id === item.id) setDraft({ ...draft, available: nextAvailable });
    run(() =>
      saveItem(item.id, {
        categoryId: item.categoryId,
        name: item.name,
        description: item.description,
        priceCents: item.priceCents,
        available: nextAvailable,
        hidden: item.hidden,
      }),
    );
  }

  function reorderCategory(id: string, direction: -1 | 1) {
    const next = moveId(
      categories.map((category) => category.id),
      id,
      direction,
    );
    if (!next) return;
    run(() => moveCategories(next));
  }

  function dropCategory(targetId: string, event: DragEvent) {
    event.preventDefault();
    const raw = event.dataTransfer.getData("text/plain");
    if (!raw.startsWith("category:")) return;
    const next = placeId(
      categories.map((category) => category.id),
      raw.slice("category:".length),
      targetId,
    );
    if (!next) return;
    run(() => moveCategories(next));
  }

  function reorderItem(id: string, direction: -1 | 1) {
    if (!selected) return;
    const next = moveId(
      items.map((item) => item.id),
      id,
      direction,
    );
    if (!next) return;
    const categoryId = selected.id;
    run(() => moveItems(categoryId, next));
  }

  function dropItem(targetId: string, event: DragEvent) {
    event.preventDefault();
    if (!selected) return;
    const raw = event.dataTransfer.getData("text/plain");
    if (!raw.startsWith("item:")) return;
    const next = placeId(
      items.map((item) => item.id),
      raw.slice("item:".length),
      targetId,
    );
    if (!next) return;
    const categoryId = selected.id;
    run(() => moveItems(categoryId, next));
  }

  return (
    <div
      data-testid="dashboard"
      className="min-h-screen lg:grid lg:h-dvh lg:grid-cols-[17rem_minmax(0,1fr)_23rem] lg:grid-rows-[auto_minmax(0,1fr)] lg:overflow-hidden"
    >
      <header className="border-b border-line bg-cream/90 lg:col-span-3">
        <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div>
            <Logo />
            <p className="mt-1 text-xs text-ink-soft" data-testid="dashboard-status">
              {connection === "live" ? "Live" : "Reconnecting"}
              {pulse ? " · saved" : ""} · revision {menu.revision} ·{" "}
              {account.mode === "supabase" ? "Supabase" : "local file"}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {confirmReset ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    run(
                      () => resetSampleMenu(),
                      (result) => {
                        const first = categoriesInOrder(result.menu)[0];
                        setConfirmReset(false);
                        setDraft(null);
                        setSelectedId(first?.id ?? "");
                      },
                    )
                  }
                  className="rounded-full bg-sold px-3 py-2 text-sm font-medium text-cream"
                >
                  Reset sample
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="rounded-full px-3 py-2 text-sm text-ink-soft"
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="rounded-full px-3 py-2 text-sm text-ink-soft hover:text-ink"
              >
                Reset sample menu
              </button>
            )}
            {account.email ? (
              <form action={signOutAction}>
                <button type="submit" className="rounded-full px-3 py-2 text-sm text-ink-soft hover:text-ink">
                  Sign out
                </button>
              </form>
            ) : null}
            <Link
              href={`/menu/${menu.restaurant.slug}`}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-cream"
            >
              Guest menu
            </Link>
          </div>
        </div>
        {account.mode === "supabase" ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line px-4 py-3 sm:px-6">
            <RestaurantSwitcher restaurants={account.restaurants} currentId={menu.restaurant.id} />
            <NewRestaurantForm compact />
            {account.email ? <p className="text-xs text-ink-soft">{account.email}</p> : null}
          </div>
        ) : null}
        {error ? (
          <p role="alert" data-testid="dashboard-error" className="bg-sold/10 px-4 py-2 text-sm text-sold sm:px-6">
            {error}
          </p>
        ) : null}
        {isPending ? <div className="h-0.5 bg-copper" /> : null}
      </header>

      <aside className="border-b border-line lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex gap-2 overflow-x-auto px-3 py-3 lg:flex-col lg:overflow-visible lg:px-3 lg:py-4">
          {categories.map((category, index) => (
            <CategoryRow
              key={category.id}
              category={category}
              count={itemsInCategory(menu, category.id).length}
              selected={category.id === selected?.id}
              first={index === 0}
              last={index === categories.length - 1}
              disabled={isPending}
              onSelect={() => setSelectedId(category.id)}
              onMove={(direction) => reorderCategory(category.id, direction)}
              onDrop={(event) => dropCategory(category.id, event)}
            />
          ))}
        </div>
        <form onSubmit={submitCategory} className="flex gap-2 px-3 pb-4">
          <input
            aria-label="New category name"
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="New category"
            className={fieldClass}
          />
          <button
            type="submit"
            disabled={isPending}
            className="shrink-0 rounded-xl bg-sage px-3 text-sm font-medium text-cream disabled:opacity-50"
          >
            Add
          </button>
        </form>
      </aside>

      <section className="lg:overflow-y-auto" aria-busy={isPending}>
        <div className="px-4 py-5 sm:px-6">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-copper-dark">
            Owner dashboard
          </p>
          <h1 className="mt-1 font-display text-4xl tracking-tight">{menu.restaurant.name}</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-ink-soft">
            {menu.restaurant.neighborhood ? `${menu.restaurant.neighborhood}. ` : null}
            Changes here show up on the guest menu without a refresh.{" "}
            {account.mode === "supabase"
              ? "This restaurant is stored in Supabase. Other restaurants on your account stay separate."
              : "This demo has no login, and the menu is stored in a JSON file on this server."}
          </p>

          {selected ? (
            <form onSubmit={submitCategoryDetails} className="mt-6 rounded-3xl border border-line bg-cream p-4">
              {selected.hidden ? (
                <p className="mb-3 rounded-xl bg-paper px-3 py-2 text-sm text-ink-soft">
                  This category is hidden. Guests do not see it or the dishes inside it.
                </p>
              ) : null}
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                <label className="block text-sm">
                  <span className="mb-1 block text-ink-soft">Category</span>
                  <input
                    value={categoryDraft.name}
                    onChange={(event) =>
                      setCategoryDraft((current) => ({ ...current, name: event.target.value }))
                    }
                    className={fieldClass}
                  />
                </label>
                <label className="block text-sm">
                  <span className="mb-1 block text-ink-soft">Note on the guest menu</span>
                  <input
                    value={categoryDraft.description}
                    onChange={(event) =>
                      setCategoryDraft((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                    className={fieldClass}
                  />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-full bg-ink px-3 py-1.5 text-sm font-medium text-cream disabled:opacity-50"
                >
                  Save category
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => run(() => saveCategory(selected.id, { hidden: !selected.hidden }))}
                  className="rounded-full border border-line px-3 py-1.5 text-sm disabled:opacity-50"
                >
                  {selected.hidden ? "Show category" : "Hide category"}
                </button>
                {categoryDeleteFor === selected.id ? (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        run(
                          () => removeCategory(selected.id),
                          () => {
                            setCategoryDeleteFor(null);
                            setDraft(null);
                          },
                        )
                      }
                      className="rounded-full bg-sold px-3 py-1.5 text-sm font-medium text-cream"
                    >
                      Remove category and its dishes
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategoryDeleteFor(null)}
                      className="rounded-full px-3 py-1.5 text-sm text-ink-soft"
                    >
                      Keep
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setCategoryDeleteFor(selected.id)}
                    className="rounded-full px-3 py-1.5 text-sm text-sold"
                  >
                    Delete category
                  </button>
                )}
              </div>
            </form>
          ) : (
            <p className="mt-6 text-sm text-ink-soft">Add a category to start a menu.</p>
          )}

          <div className="mt-6 flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl tracking-tight">
              {selected ? selected.name : "Dishes"}
            </h2>
            {selected ? (
              <button
                type="button"
                onClick={() => {
                  setDraft(blankForm(selected.id));
                  setItemDeleteFor(null);
                }}
                className="rounded-full bg-copper px-3 py-1.5 text-sm font-semibold text-cream"
              >
                Add dish
              </button>
            ) : null}
          </div>

          <ul className="mt-3 space-y-2 pb-16">
            {items.map((item, index) => {
              const rowDirty = draft?.id === item.id && isDirty(draft, menu);
              return (
                <li
                  key={item.id}
                  data-testid={`item-row-${item.id}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => dropItem(item.id, event)}
                  className={cx(
                    "rounded-2xl border bg-cream px-3 py-3",
                    draft?.id === item.id ? "border-copper" : "border-line",
                  )}
                >
                  <div className="flex items-start gap-2">
                    <button
                      type="button"
                      draggable
                      aria-label={`Drag to reorder ${item.name}`}
                      onDragStart={(event) => {
                        event.dataTransfer.setData("text/plain", `item:${item.id}`);
                        event.dataTransfer.effectAllowed = "move";
                      }}
                      className="mt-1 cursor-grab text-ink-soft"
                    >
                      <Grip />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(toForm(item));
                        setItemDeleteFor(null);
                      }}
                      className="min-w-0 flex-1 text-left"
                    >
                      <span className="flex flex-wrap items-baseline gap-2">
                        <span className="font-medium">{item.name}</span>
                        <span className="text-sm tabular-nums text-ink-soft">
                          {formatPrice(item.priceCents)}
                        </span>
                        {!item.available ? (
                          <span className="rounded-full bg-sold/10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-sold">
                            Sold out
                          </span>
                        ) : null}
                        {item.hidden ? (
                          <span className="rounded-full bg-paper-deep px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-ink-soft">
                            Hidden
                          </span>
                        ) : null}
                      </span>
                      {item.description ? (
                        <span className="mt-1 block text-sm leading-6 text-ink-soft">
                          {item.description}
                        </span>
                      ) : null}
                    </button>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        aria-label={`Move ${item.name} up`}
                        disabled={isPending || index === 0}
                        onClick={() => reorderItem(item.id, -1)}
                        className="rounded-lg px-2 py-1 text-sm text-ink-soft disabled:opacity-30"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        aria-label={`Move ${item.name} down`}
                        disabled={isPending || index === items.length - 1}
                        onClick={() => reorderItem(item.id, 1)}
                        className="rounded-lg px-2 py-1 text-sm text-ink-soft disabled:opacity-30"
                      >
                        ↓
                      </button>
                    </div>
                  </div>
                  <div className="mt-2 pl-6">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={item.available}
                      disabled={isPending}
                      title={rowDirty ? "You have unsaved edits. The switch updates those edits." : undefined}
                      onClick={() => toggleAvailable(item)}
                      className="text-sm font-medium text-sage"
                    >
                      {item.available ? "Mark sold out" : "Mark available"}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <aside
        className={cx(
          "bg-cream lg:sticky lg:top-0 lg:z-auto lg:block lg:h-full lg:overflow-y-auto lg:border-l lg:border-line",
          draft ? "fixed inset-0 z-40 overflow-y-auto" : "hidden",
        )}
      >
        {draft ? (
          <form onSubmit={submitDraft} className="px-4 py-5 sm:px-5">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-3xl tracking-tight">
                {draft.id ? "Edit dish" : "New dish"}
              </h2>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="rounded-full px-3 py-1.5 text-sm text-ink-soft lg:hidden"
              >
                Close
              </button>
            </div>

            <label className="mt-5 block text-sm">
              <span className="mb-1 block text-ink-soft">Name</span>
              <input
                data-testid="item-name"
                value={draft.name}
                onChange={(event) => setDraft({ ...draft, name: event.target.value })}
                className={fieldClass}
                required
              />
            </label>

            <label className="mt-3 block text-sm">
              <span className="mb-1 flex justify-between text-ink-soft">
                Description
                <span>{draft.description.length}/280</span>
              </span>
              <textarea
                data-testid="item-description"
                value={draft.description}
                onChange={(event) => setDraft({ ...draft, description: event.target.value })}
                rows={3}
                className={fieldClass}
              />
            </label>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <label className="block text-sm">
                <span className="mb-1 block text-ink-soft">Price (USD)</span>
                <input
                  data-testid="item-price"
                  inputMode="decimal"
                  value={draft.price}
                  onChange={(event) => setDraft({ ...draft, price: event.target.value })}
                  placeholder="24.00"
                  className={fieldClass}
                />
              </label>
              <label className="block text-sm">
                <span className="mb-1 block text-ink-soft">Category</span>
                <select
                  value={draft.categoryId}
                  onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })}
                  className={fieldClass}
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 space-y-2">
              <Switch
                testId="availability-switch"
                checked={draft.available}
                label="Available"
                hint="Turn this off when the kitchen 86s the dish. Guests still see it, marked sold out."
                onClick={() => setDraft({ ...draft, available: !draft.available })}
              />
              <Switch
                checked={!draft.hidden}
                label="Shown on the guest menu"
                hint="Hidden dishes stay in this dashboard and disappear from the public page."
                onClick={() => setDraft({ ...draft, hidden: !draft.hidden })}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                data-testid="save-item"
                disabled={isPending}
                className="rounded-full bg-copper px-4 py-2 text-sm font-semibold text-cream disabled:opacity-50"
              >
                {isPending ? "Saving…" : "Save dish"}
              </button>
              <button
                type="button"
                onClick={() => setDraft(null)}
                className="rounded-full px-4 py-2 text-sm text-ink-soft"
              >
                Cancel
              </button>
              {draft.id && itemDeleteFor === draft.id ? (
                <button
                  type="button"
                  onClick={() => {
                    const id = draft.id;
                    if (!id) return;
                    run(
                      () => removeItem(id),
                      () => {
                        setDraft(null);
                        setItemDeleteFor(null);
                      },
                    );
                  }}
                  className="rounded-full bg-sold px-4 py-2 text-sm font-medium text-cream"
                >
                  Delete dish
                </button>
              ) : null}
              {draft.id && itemDeleteFor !== draft.id ? (
                <button
                  type="button"
                  onClick={() => setItemDeleteFor(draft.id)}
                  className="rounded-full px-4 py-2 text-sm text-sold"
                >
                  Delete
                </button>
              ) : null}
            </div>

            <div className="mt-4">
              <AiSuggest
                name={draft.name}
                description={draft.description}
                price={draft.price}
                categoryName={categoryName}
                onDescription={(description) => setDraft({ ...draft, description })}
                onPrice={(cents) => setDraft({ ...draft, price: centsToDollarInput(cents) })}
              />
            </div>
          </form>
        ) : (
          <div className="px-5 py-8">
            <h2 className="font-display text-3xl tracking-tight">Dish editor</h2>
            <p className="mt-3 text-sm leading-6 text-ink-soft">
              Select a dish to change the price, the description, or whether the kitchen can still
              make it. Grok can suggest the words. You decide what gets saved.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}

function CategoryRow({
  category,
  count,
  selected,
  first,
  last,
  disabled,
  onSelect,
  onMove,
  onDrop,
}: {
  category: MenuCategory;
  count: number;
  selected: boolean;
  first: boolean;
  last: boolean;
  disabled: boolean;
  onSelect: () => void;
  onMove: (direction: -1 | 1) => void;
  onDrop: (event: DragEvent) => void;
}) {
  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={onDrop}
      className={cx(
        "flex min-w-[12rem] items-center gap-1 rounded-2xl px-2 py-2 lg:min-w-0",
        selected ? "bg-sage text-cream" : "bg-transparent",
      )}
    >
      <button
        type="button"
        draggable
        aria-label={`Drag to reorder ${category.name}`}
        onDragStart={(event) => {
          event.dataTransfer.setData("text/plain", `category:${category.id}`);
          event.dataTransfer.effectAllowed = "move";
        }}
        className={cx("cursor-grab px-1", selected ? "text-cream/70" : "text-ink-soft")}
      >
        <Grip />
      </button>
      <button type="button" onClick={onSelect} className="min-w-0 flex-1 text-left">
        <span className="block truncate text-sm font-medium">{category.name}</span>
        <span className={cx("block text-xs", selected ? "text-cream/70" : "text-ink-soft")}>
          {count} {count === 1 ? "dish" : "dishes"}
          {category.hidden ? " · hidden" : ""}
        </span>
      </button>
      <button
        type="button"
        aria-label={`Move ${category.name} up`}
        disabled={disabled || first}
        onClick={() => onMove(-1)}
        className="rounded-lg px-1.5 py-1 text-sm disabled:opacity-30"
      >
        ↑
      </button>
      <button
        type="button"
        aria-label={`Move ${category.name} down`}
        disabled={disabled || last}
        onClick={() => onMove(1)}
        className="rounded-lg px-1.5 py-1 text-sm disabled:opacity-30"
      >
        ↓
      </button>
    </div>
  );
}

function Switch({
  checked,
  label,
  hint,
  onClick,
  testId,
}: {
  checked: boolean;
  label: string;
  hint: string;
  onClick: () => void;
  testId?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-testid={testId}
      onClick={onClick}
      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line bg-paper px-4 py-3 text-left"
    >
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="mt-0.5 block text-xs leading-5 text-ink-soft">{hint}</span>
      </span>
      <span className={cx("relative h-6 w-11 shrink-0 rounded-full", checked ? "bg-sage" : "bg-line")}>
        <span
          className={cx(
            "absolute top-0.5 h-5 w-5 rounded-full bg-cream",
            checked ? "left-5" : "left-0.5",
          )}
        />
      </span>
    </button>
  );
}
