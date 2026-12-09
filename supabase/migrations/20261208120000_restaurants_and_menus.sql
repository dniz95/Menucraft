-- MenuForge restaurants, menus, and owner membership.
--
-- Guests can read a restaurant's public profile and the dishes that are not
-- hidden. Hidden categories, hidden dishes, and the owner link stay private.
--
-- Owners write through create_restaurant and save_menu. Those functions check
-- the signed-in user against restaurant_members. Direct table writes are
-- revoked so a browser that only has the anon key cannot skip the checks.

create table public.restaurants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  neighborhood text not null default '',
  hours text not null default '',
  revision integer not null default 0,
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint restaurants_name_length check (char_length(name) between 1 and 80),
  constraint restaurants_slug_length check (char_length(slug) between 1 and 80),
  constraint restaurants_revision_nonnegative check (revision >= 0)
);

create index restaurants_updated_idx on public.restaurants (updated_at desc);

create table public.restaurant_members (
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'owner' check (role = 'owner'),
  created_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);

create index restaurant_members_user_idx on public.restaurant_members (user_id);

comment on table public.restaurant_members is
  'Links an owner (auth.users) to a restaurant. One owner can have many restaurants.';

create table public.menu_categories (
  id text primary key,
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  name text not null,
  description text not null default '',
  hidden boolean not null default false,
  sort_order integer not null default 0,
  unique (id, restaurant_id),
  constraint menu_categories_name_length check (char_length(name) between 1 and 80),
  constraint menu_categories_description_length check (char_length(description) <= 160),
  constraint menu_categories_sort_nonnegative check (sort_order >= 0)
);

create index menu_categories_restaurant_idx on public.menu_categories (restaurant_id, sort_order);

create table public.menu_items (
  id text primary key,
  restaurant_id uuid not null references public.restaurants (id) on delete cascade,
  category_id text not null,
  name text not null,
  description text not null default '',
  price_cents integer not null,
  available boolean not null default true,
  hidden boolean not null default false,
  sort_order integer not null default 0,
  constraint menu_items_category_fk
    foreign key (category_id, restaurant_id)
    references public.menu_categories (id, restaurant_id)
    on delete cascade,
  constraint menu_items_name_length check (char_length(name) between 1 and 80),
  constraint menu_items_description_length check (char_length(description) <= 280),
  constraint menu_items_price_range check (price_cents between 0 and 999999),
  constraint menu_items_sort_nonnegative check (sort_order >= 0)
);

create index menu_items_restaurant_idx
  on public.menu_items (restaurant_id, category_id, sort_order);

alter table public.restaurants enable row level security;
alter table public.restaurant_members enable row level security;
alter table public.menu_categories enable row level security;
alter table public.menu_items enable row level security;

-- True when the signed-in user is an owner of this restaurant.
-- security definer so policies can look at membership without looping.
create or replace function public.is_restaurant_member(target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.restaurant_members
    where restaurant_id = target
      and user_id = auth.uid()
  );
$$;

revoke all on function public.is_restaurant_member(uuid) from public, anon, authenticated;
grant execute on function public.is_restaurant_member(uuid) to anon, authenticated;

-- Same rules as lib/slug.ts. "Juniper & Rye" becomes "juniper-rye".
create or replace function public.slugify(value text)
returns text
language plpgsql
immutable
set search_path = public
as $$
declare
  base text;
begin
  base := lower(coalesce(value, ''));
  base := regexp_replace(base, '[^a-z0-9]+', '-', 'g');
  base := trim(both '-' from base);
  base := left(base, 60);
  base := trim(both '-' from base);
  if base = '' then
    base := 'restaurant';
  end if;
  return base;
end;
$$;

revoke all on function public.slugify(text) from public, anon, authenticated;

-- The guest page shows the restaurant's name, tagline, neighborhood, and hours.
create policy "public read restaurants"
  on public.restaurants
  for select
  to anon, authenticated
  using (true);

-- An owner can see their own link, not someone else's.
create policy "read own membership"
  on public.restaurant_members
  for select
  to authenticated
  using (user_id = auth.uid());

-- Hidden categories stay on the owner's menu only.
create policy "read categories"
  on public.menu_categories
  for select
  to anon, authenticated
  using (
    hidden = false
    or public.is_restaurant_member(restaurant_id)
  );

-- A dish is public only when the dish and its category are both visible.
create policy "read items"
  on public.menu_items
  for select
  to anon, authenticated
  using (
    public.is_restaurant_member(restaurant_id)
    or (
      hidden = false
      and exists (
        select 1
        from public.menu_categories as category
        where category.id = menu_items.category_id
          and category.restaurant_id = menu_items.restaurant_id
          and category.hidden = false
      )
    )
  );

revoke all on table public.restaurants from anon, authenticated;
revoke all on table public.restaurant_members from anon, authenticated;
revoke all on table public.menu_categories from anon, authenticated;
revoke all on table public.menu_items from anon, authenticated;

grant select on public.restaurants, public.menu_categories, public.menu_items to anon, authenticated;
grant select on public.restaurant_members to authenticated;

create or replace function public.save_menu(
  target uuid,
  expected_revision integer,
  payload jsonb
)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  current_revision integer;
  next_name text;
  next_tagline text;
  next_neighborhood text;
  next_hours text;
  category_count integer;
  item_count integer;
begin
  if auth.uid() is null then
    raise exception 'Sign in to edit this restaurant.';
  end if;

  if not public.is_restaurant_member(target) then
    raise exception 'That restaurant is not on your account.';
  end if;

  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'That menu could not be read.';
  end if;

  if jsonb_typeof(payload -> 'categories') <> 'array'
     or jsonb_typeof(payload -> 'items') <> 'array' then
    raise exception 'That menu could not be read.';
  end if;

  next_name := trim(regexp_replace(coalesce(payload ->> 'name', ''), '\s+', ' ', 'g'));
  next_tagline := trim(coalesce(payload ->> 'tagline', ''));
  next_neighborhood := trim(coalesce(payload ->> 'neighborhood', ''));
  next_hours := trim(coalesce(payload ->> 'hours', ''));

  if next_name = '' or char_length(next_name) > 80 then
    raise exception 'Give the restaurant a name of 80 characters or fewer.';
  end if;

  if char_length(next_tagline) > 200
     or char_length(next_neighborhood) > 120
     or char_length(next_hours) > 120 then
    raise exception 'That restaurant detail is too long.';
  end if;

  select count(*) into category_count from jsonb_array_elements(payload -> 'categories');
  select count(*) into item_count from jsonb_array_elements(payload -> 'items');

  if category_count > 100 or item_count > 500 then
    raise exception 'That menu is too large to save.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'categories') as category(id text)
    group by trim(category.id)
    having count(*) > 1
  ) then
    raise exception 'That menu could not be read.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'categories') as category(
      id text,
      name text,
      description text,
      hidden boolean,
      "sortOrder" integer
    )
    where category.id is null
      or char_length(trim(category.id)) = 0
      or char_length(trim(category.id)) > 80
      or category.name is null
      or char_length(trim(regexp_replace(category.name, '\s+', ' ', 'g'))) = 0
      or char_length(trim(regexp_replace(category.name, '\s+', ' ', 'g'))) > 80
      or category.hidden is null
      or category."sortOrder" is null
      or category."sortOrder" < 0
  ) then
    raise exception 'Give the category a name.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'categories') as category(description text)
    where char_length(trim(coalesce(category.description, ''))) > 160
  ) then
    raise exception 'Keep the category note under 160 characters.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'categories') as category(name text)
    group by lower(trim(regexp_replace(category.name, '\s+', ' ', 'g')))
    having count(*) > 1
  ) then
    raise exception 'A category with that name is already on the menu.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'items') as item(id text)
    group by trim(item.id)
    having count(*) > 1
  ) then
    raise exception 'That menu could not be read.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'items') as item(
      id text,
      "categoryId" text,
      name text,
      hidden boolean,
      available boolean,
      "priceCents" integer,
      "sortOrder" integer
    )
    where item.id is null
      or char_length(trim(item.id)) = 0
      or char_length(trim(item.id)) > 80
      or item.name is null
      or char_length(trim(regexp_replace(item.name, '\s+', ' ', 'g'))) = 0
      or char_length(trim(regexp_replace(item.name, '\s+', ' ', 'g'))) > 80
      or item.hidden is null
      or item.available is null
      or item."sortOrder" is null
      or item."sortOrder" < 0
  ) then
    raise exception 'Give the dish a name.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'items') as item("priceCents" integer)
    where item."priceCents" is null
      or item."priceCents" < 0
      or item."priceCents" > 999999
  ) then
    raise exception 'Enter a price from $0.00 to $9,999.99.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'items') as item(description text)
    where char_length(trim(coalesce(item.description, ''))) > 280
  ) then
    raise exception 'Keep the description under 280 characters.';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(payload -> 'items') as item("categoryId" text)
    where not exists (
      select 1
      from jsonb_to_recordset(payload -> 'categories') as category(id text)
      where trim(category.id) = trim(item."categoryId")
    )
  ) then
    raise exception 'Pick a category that is still on the menu.';
  end if;

  select revision
    into current_revision
  from public.restaurants
  where id = target
  for update;

  if not found then
    raise exception 'Restaurant not found.';
  end if;

  if current_revision <> expected_revision then
    raise exception 'The menu changed. Reload and try again.';
  end if;

  update public.restaurants
  set
    name = next_name,
    tagline = next_tagline,
    neighborhood = next_neighborhood,
    hours = next_hours,
    revision = current_revision + 1,
    updated_at = now()
  where id = target;

  delete from public.menu_items where restaurant_id = target;
  delete from public.menu_categories where restaurant_id = target;

  insert into public.menu_categories (id, restaurant_id, name, description, hidden, sort_order)
  select
    trim(category.id),
    target,
    trim(regexp_replace(category.name, '\s+', ' ', 'g')),
    trim(coalesce(category.description, '')),
    category.hidden,
    category."sortOrder"
  from jsonb_to_recordset(payload -> 'categories') as category(
    id text,
    name text,
    description text,
    hidden boolean,
    "sortOrder" integer
  );

  insert into public.menu_items (
    id,
    restaurant_id,
    category_id,
    name,
    description,
    price_cents,
    available,
    hidden,
    sort_order
  )
  select
    trim(item.id),
    target,
    trim(item."categoryId"),
    trim(regexp_replace(item.name, '\s+', ' ', 'g')),
    trim(coalesce(item.description, '')),
    item."priceCents",
    item.available,
    item.hidden,
    item."sortOrder"
  from jsonb_to_recordset(payload -> 'items') as item(
    id text,
    "categoryId" text,
    name text,
    description text,
    "priceCents" integer,
    available boolean,
    hidden boolean,
    "sortOrder" integer
  );
end;
$$;

revoke all on function public.save_menu(uuid, integer, jsonb) from public, anon, authenticated;
grant execute on function public.save_menu(uuid, integer, jsonb) to authenticated;

create or replace function public.create_restaurant(
  restaurant_name text,
  payload jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  cleaned text;
  base_slug text;
  new_slug text;
  new_id uuid;
  suffix integer;
  attempt integer;
begin
  if auth.uid() is null then
    raise exception 'Sign in to edit this restaurant.';
  end if;

  if payload is null or jsonb_typeof(payload) <> 'object' then
    raise exception 'That menu could not be read.';
  end if;

  cleaned := trim(regexp_replace(coalesce(restaurant_name, ''), '\s+', ' ', 'g'));
  if cleaned = '' or char_length(cleaned) > 80 then
    raise exception 'Give the restaurant a name of 80 characters or fewer.';
  end if;

  base_slug := public.slugify(cleaned);
  new_slug := base_slug;
  suffix := 2;

  while exists (select 1 from public.restaurants where slug = new_slug) loop
    new_slug := left(base_slug, 60) || '-' || suffix::text;
    suffix := suffix + 1;
    if suffix > 50 then
      new_slug := left(base_slug, 50) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
      exit;
    end if;
  end loop;

  attempt := 0;
  <<insert_restaurant>>
  loop
    attempt := attempt + 1;
    new_id := gen_random_uuid();

    begin
      insert into public.restaurants (
        id,
        slug,
        name,
        tagline,
        neighborhood,
        hours,
        revision,
        created_by
      ) values (
        new_id,
        new_slug,
        cleaned,
        '',
        '',
        '',
        0,
        auth.uid()
      );
      exit insert_restaurant;
    exception
      when unique_violation then
        if attempt >= 5 then
          raise exception 'That restaurant could not be created. Try again.';
        end if;
        new_slug := left(base_slug, 50) || '-' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8);
    end;
  end loop;

  insert into public.restaurant_members (restaurant_id, user_id, role)
  values (new_id, auth.uid(), 'owner');

  perform public.save_menu(
    new_id,
    0,
    payload || jsonb_build_object('name', cleaned)
  );

  return jsonb_build_object(
    'id', new_id,
    'slug', new_slug,
    'name', cleaned
  );
end;
$$;

revoke all on function public.create_restaurant(text, jsonb) from public, anon, authenticated;
grant execute on function public.create_restaurant(text, jsonb) to authenticated;

notify pgrst, 'reload schema';
