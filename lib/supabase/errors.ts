export const SUPABASE_SETUP_MESSAGE =
  "Supabase is configured, but the menu tables are not there yet. Run the SQL migration in docs/supabase-setup.md, then reload.";

const PUBLIC_MESSAGES = [
  "Sign in to edit this restaurant.",
  "That restaurant is not on your account.",
  "Restaurant not found.",
  "The menu changed. Reload and try again.",
  "Give the restaurant a name of 80 characters or fewer.",
  "That restaurant detail is too long.",
  "That menu is too large to save.",
  "That menu could not be read.",
  "A category with that name is already on the menu.",
  "Give the category a name.",
  "Keep the category note under 160 characters.",
  "Give the dish a name.",
  "Keep the description under 280 characters.",
  "Enter a price from $0.00 to $9,999.99.",
  "Pick a category that is still on the menu.",
  "That restaurant could not be created. Try again.",
];

type PostgrestLike = {
  message?: string;
  code?: string;
};

export function isMissingSchemaError(error: PostgrestLike): boolean {
  const code = error.code ?? "";
  const message = (error.message ?? "").toLowerCase();
  return (
    code === "42P01" ||
    code === "42883" ||
    code === "PGRST202" ||
    code === "PGRST204" ||
    code === "PGRST205" ||
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("could not find the function")
  );
}

/** Turns a database error into a sentence we are willing to show an owner. */
export function publicDbMessage(error: PostgrestLike, fallback: string): string {
  const message = error.message ?? "";
  const known = PUBLIC_MESSAGES.find((entry) => message.includes(entry));
  return known ?? fallback;
}
