-- PhotoGallery initial schema (aligned with PRD.md v1.0.0)
-- Tables: profiles, photos, photo_likes
-- Storage bucket: photos (public read, owner-managed writes, max 5 MB)
--
-- Design notes:
-- * photo_likes has no UNIQUE(photo_id, user_id): a visitor may like a photo
--   more than once, as required by the product.
-- * Likes are written only through the `like_photo` RPC. There is no INSERT
--   policy on photo_likes, so guests and users cannot write rows directly.
--   `user_id` is NULL for guest likes.

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles (one-to-one with auth.users)
-- ---------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name varchar(100) not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(btrim(full_name)) between 1 and 100)
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Creates a profile row for every new Supabase Auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_full_name text;
begin
  v_full_name := left(
    coalesce(
      nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Pengguna'
    ),
    100
  );

  insert into public.profiles (id, full_name)
  values (new.id, v_full_name)
  on conflict (id) do nothing;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy "Profiles are viewable by everyone"
  on public.profiles
  for select
  to anon, authenticated
  using (true);

create policy "Users can insert their own profile"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- ---------------------------------------------------------------------------
-- photos (one-to-many from profiles)
-- ---------------------------------------------------------------------------

create table public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name varchar(150) not null,
  description text not null,
  image_path text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint photos_name_length check (char_length(btrim(name)) between 3 and 150),
  constraint photos_description_length check (char_length(description) between 1 and 1000)
);

create index photos_user_id_idx on public.photos (user_id);
create index photos_created_at_idx on public.photos (created_at desc);

create trigger photos_set_updated_at
  before update on public.photos
  for each row execute function public.set_updated_at();

alter table public.photos enable row level security;

create policy "Photos are viewable by everyone"
  on public.photos
  for select
  to anon, authenticated
  using (true);

create policy "Users can upload their own photos"
  on public.photos
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own photos"
  on public.photos
  for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own photos"
  on public.photos
  for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- photo_likes (one-to-many from photos; user_id NULL = guest like)
-- ---------------------------------------------------------------------------

create table public.photo_likes (
  id uuid primary key default gen_random_uuid(),
  photo_id uuid not null references public.photos (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index photo_likes_photo_id_idx on public.photo_likes (photo_id);
create index photo_likes_user_id_idx
  on public.photo_likes (user_id)
  where user_id is not null;

alter table public.photo_likes enable row level security;

create policy "Photo likes are viewable by everyone"
  on public.photo_likes
  for select
  to anon, authenticated
  using (true);

-- Table privileges: reads are public, writes go through `like_photo` only.
revoke all on public.profiles, public.photos, public.photo_likes
  from anon, authenticated;
grant select on public.profiles to anon, authenticated;
grant insert, update on public.profiles to authenticated;
grant select on public.photos to anon, authenticated;
grant insert, update, delete on public.photos to authenticated;
grant select on public.photo_likes to anon, authenticated;

-- Records one like for the current visitor.
-- * Registered user: user_id = auth.uid().
-- * Guest (no session): user_id = NULL.
-- No per-user limit is enforced here because the PRD allows unlimited likes
-- from visitors. Production should add edge/IP rate limiting in front of the
-- RPC if abuse becomes a concern.
create or replace function public.like_photo(p_photo_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_like_id uuid;
begin
  if not exists (select 1 from public.photos where id = p_photo_id) then
    raise exception 'PHOTO_NOT_FOUND' using errcode = 'P0002';
  end if;

  insert into public.photo_likes (photo_id, user_id)
  values (p_photo_id, auth.uid())
  returning id into v_like_id;

  return v_like_id;
end;
$$;

revoke all on function public.like_photo(uuid) from public;
grant execute on function public.like_photo(uuid) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: bucket `photos` (public read, authenticated owner writes)
-- Files must live under `<user_id>/<file>` so policies can check ownership.
-- Allowed formats per PRD: JPG/JPEG, PNG, WEBP. Max size: 5 MB.
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'photos',
  'photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "PhotoGallery: public read photos bucket"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'photos');

create policy "PhotoGallery: authenticated upload to own folder"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "PhotoGallery: owners update own objects"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "PhotoGallery: owners delete own objects"
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'photos'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
