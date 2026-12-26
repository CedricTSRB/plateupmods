-- PlateUpMods community backend
-- Run the entire file in Supabase Dashboard -> SQL Editor.
-- Uses a private storage bucket. Only approved mod packages can be downloaded.

create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Community Chef',
  created_at timestamptz not null default now()
);

create table if not exists public.mods (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique,
  title text not null check (char_length(title) between 3 and 70),
  summary text not null check (char_length(summary) between 10 and 180),
  description text not null check (char_length(description) between 20 and 5000),
  category text not null check (category in ('Gameplay','Libraries','Cosmetics','UI','Utilities')),
  icon_emoji text not null default '🍲',
  status text not null default 'draft' check (status in ('draft','pending','approved','rejected')),
  moderation_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  approved_at timestamptz
);

create table if not exists public.mod_versions (
  id uuid primary key default gen_random_uuid(),
  mod_id uuid not null references public.mods(id) on delete cascade,
  version text not null check (char_length(version) between 1 and 32),
  game_version text not null default 'Any',
  changelog text not null default '',
  package_path text not null unique,
  checksum_sha256 text not null,
  package_size bigint not null check (package_size > 0 and package_size <= 104857600),
  download_count bigint not null default 0,
  created_at timestamptz not null default now(),
  unique (mod_id, version)
);

create index if not exists mods_status_created_idx on public.mods(status, created_at desc);
create index if not exists mods_owner_idx on public.mods(owner_id);
create index if not exists mod_versions_mod_idx on public.mod_versions(mod_id, created_at desc);

create or replace function public.create_profile_for_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''), split_part(new.email, '@', 1), 'Community Chef')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created_plateupmods on auth.users;
create trigger on_auth_user_created_plateupmods
after insert on auth.users
for each row execute procedure public.create_profile_for_new_user();

alter table public.profiles enable row level security;
alter table public.mods enable row level security;
alter table public.mod_versions enable row level security;

drop policy if exists "Profiles are publicly readable" on public.profiles;
create policy "Profiles are publicly readable" on public.profiles for select using (true);
drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "Approved mods and own mods are readable" on public.mods;
create policy "Approved mods and own mods are readable" on public.mods for select using (status = 'approved' or owner_id = auth.uid());
drop policy if exists "Creators create own draft mods" on public.mods;
create policy "Creators create own draft mods" on public.mods for insert to authenticated with check (owner_id = auth.uid() and status = 'draft');
drop policy if exists "Creators update own unapproved mods" on public.mods;
create policy "Creators update own unapproved mods" on public.mods for update to authenticated using (owner_id = auth.uid() and status in ('draft','rejected')) with check (owner_id = auth.uid() and status in ('draft','pending','rejected'));
drop policy if exists "Creators delete own unapproved mods" on public.mods;
create policy "Creators delete own unapproved mods" on public.mods for delete to authenticated using (owner_id = auth.uid() and status in ('draft','rejected'));

drop policy if exists "Approved versions and own versions are readable" on public.mod_versions;
create policy "Approved versions and own versions are readable" on public.mod_versions for select using (
  exists (select 1 from public.mods m where m.id = mod_id and (m.status = 'approved' or m.owner_id = auth.uid()))
);
drop policy if exists "Creators add versions to own draft" on public.mod_versions;
create policy "Creators add versions to own draft" on public.mod_versions for insert to authenticated with check (
  exists (select 1 from public.mods m where m.id = mod_id and m.owner_id = auth.uid() and m.status = 'draft')
);

-- Package storage is private. Object names begin with the authenticated user's UUID.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('mod-packages', 'mod-packages', false, 104857600, array['application/zip','application/x-zip-compressed','application/octet-stream'])
on conflict (id) do update set public = false, file_size_limit = 104857600,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Creators upload to own package folder" on storage.objects;
create policy "Creators upload to own package folder" on storage.objects
for insert to authenticated with check (
  bucket_id = 'mod-packages' and (storage.foldername(name))[1] = auth.uid()::text
);
drop policy if exists "Owners and approved mods can read packages" on storage.objects;
create policy "Owners and approved mods can read packages" on storage.objects
for select to anon, authenticated using (
  bucket_id = 'mod-packages' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or exists (
      select 1 from public.mod_versions v
      join public.mods m on m.id = v.mod_id
      where v.package_path = name and m.status = 'approved'
    )
  )
);
drop policy if exists "Creators remove own package files" on storage.objects;
create policy "Creators remove own package files" on storage.objects
for delete to authenticated using (
  bucket_id = 'mod-packages' and (storage.foldername(name))[1] = auth.uid()::text
);

create or replace function public.record_mod_download(p_version_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare package_key text;
begin
  select v.package_path into package_key
  from public.mod_versions v
  join public.mods m on m.id = v.mod_id
  where v.id = p_version_id and m.status = 'approved';
  if package_key is null then
    raise exception 'This mod version is not available for download.';
  end if;
  update public.mod_versions set download_count = download_count + 1 where id = p_version_id;
  return package_key;
end;
$$;
revoke all on function public.record_mod_download(uuid) from public;
grant execute on function public.record_mod_download(uuid) to anon, authenticated;

grant select on public.profiles, public.mods, public.mod_versions to anon, authenticated;
grant update on public.profiles to authenticated;
grant insert, update, delete on public.mods to authenticated;
grant insert, select on public.mod_versions to authenticated;
