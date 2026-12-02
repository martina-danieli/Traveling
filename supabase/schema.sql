-- Wandr database schema for Supabase.
-- How to use: Supabase dashboard -> SQL Editor -> New query -> paste this whole file -> Run.
-- Safe to read top to bottom: tables first, then security rules (RLS).

-- ============ Tables ============

create table if not exists public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  name         text not null default '',
  initials     text not null default '',
  location     text not null default '',
  role         text not null default '',
  avatar_color text not null default '#534AB7',
  visited      text[] not null default '{}',   -- ISO country codes, e.g. {'JP','IT'}
  created_at   timestamptz not null default now()
);

-- "user_id follows friend_id"
create table if not exists public.friendships (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  friend_id  uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, friend_id),
  check (user_id <> friend_id)
);

create table if not exists public.trips (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  city       text not null default '',
  country    text not null,
  start_date date not null,
  end_date   date not null,
  certainty  text not null check (certainty in ('confirmed', 'likely', 'tentative')),
  note       text check (char_length(note) <= 280),
  created_at timestamptz not null default now(),
  check (end_date >= start_date)
);
create index if not exists trips_user_idx on public.trips (user_id);
create index if not exists trips_dates_idx on public.trips (start_date, end_date);

-- "I might be there too!"
create table if not exists public.reactions (
  trip_id    uuid not null references public.trips (id) on delete cascade,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (trip_id, user_id)
);

-- ============ Security (Row Level Security) ============
-- Rule from the spec: you can read trips only from people you follow
-- (plus your own), and you can only change your own things.

alter table public.profiles    enable row level security;
alter table public.friendships enable row level security;
alter table public.trips       enable row level security;
alter table public.reactions   enable row level security;

-- Helper: can the current user see this person's trips?
create or replace function public.can_see_trips_of(owner uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select owner = auth.uid()
      or exists (select 1 from friendships f where f.user_id = auth.uid() and f.friend_id = owner);
$$;

-- Profiles: any signed-in user can see profiles (needed to find friends); edit only your own.
create policy "profiles readable by signed-in users" on public.profiles
  for select to authenticated using (true);
create policy "edit own profile" on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- Friendships: see follows that involve you; follow/unfollow only as yourself.
create policy "see own follows" on public.friendships
  for select to authenticated using (user_id = auth.uid() or friend_id = auth.uid());
create policy "follow as yourself" on public.friendships
  for insert to authenticated with check (user_id = auth.uid());
create policy "unfollow as yourself" on public.friendships
  for delete to authenticated using (user_id = auth.uid());

-- Trips: read your own and your friends'; write only your own.
create policy "read own and friends trips" on public.trips
  for select to authenticated using (public.can_see_trips_of(user_id));
create policy "create own trips" on public.trips
  for insert to authenticated with check (user_id = auth.uid());
create policy "update own trips" on public.trips
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "delete own trips" on public.trips
  for delete to authenticated using (user_id = auth.uid());

-- Reactions: visible if you can see the trip; add/remove only your own.
create policy "read reactions on visible trips" on public.reactions
  for select to authenticated
  using (exists (select 1 from trips t where t.id = trip_id and public.can_see_trips_of(t.user_id)));
create policy "react as yourself" on public.reactions
  for insert to authenticated
  with check (user_id = auth.uid()
    and exists (select 1 from trips t where t.id = trip_id and public.can_see_trips_of(t.user_id)));
create policy "unreact as yourself" on public.reactions
  for delete to authenticated using (user_id = auth.uid());

-- ============ New users get a profile automatically ============

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  display_name text := coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '');
begin
  insert into public.profiles (id, name, initials)
  values (
    new.id,
    display_name,
    upper(left(split_part(display_name, ' ', 1), 1) || left(split_part(display_name, ' ', 2), 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Live updates for the feed and calendar.
alter publication supabase_realtime add table public.trips, public.reactions;
