-- Вставьте User UID из Authentication > Users вместо OWNER_USER_UID.
-- Повторный запуск сохраняет опубликованное содержание.
begin;

create table if not exists public.guide_publication (
  id smallint primary key default 1 check (id = 1),
  owner_id uuid not null references auth.users (id),
  revision integer not null default 0 check (revision >= 0),
  content jsonb check (
    content is null or (jsonb_typeof(content) = 'object'
      and content ? 'sections' and jsonb_typeof(content -> 'sections') = 'array')
  )
);

alter table public.guide_publication enable row level security;

revoke all on table public.guide_publication from public, anon, authenticated;
grant select on table public.guide_publication to anon, authenticated;
grant update (content) on table public.guide_publication to authenticated;

drop policy if exists "Readers see the published guide" on public.guide_publication;
create policy "Readers see the published guide" on public.guide_publication
  for select to anon, authenticated using (true);

drop policy if exists "The owner publishes changes" on public.guide_publication;
create policy "The owner publishes changes" on public.guide_publication
  for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create or replace function public.guide_next_revision()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.revision := old.revision + 1;
  return new;
end;
$$;

revoke execute on function public.guide_next_revision() from public, anon, authenticated;

drop trigger if exists guide_advance_revision on public.guide_publication;
create trigger guide_advance_revision
  before update on public.guide_publication
  for each row execute function public.guide_next_revision();

do $$
declare
  editor_uid uuid := 'OWNER_USER_UID';
begin
  if not exists (select 1 from auth.users where id = editor_uid) then
    raise exception 'User UID was not found in Authentication > Users';
  end if;

  insert into public.guide_publication (id, owner_id)
    values (1, editor_uid)
    on conflict (id) do update set owner_id = excluded.owner_id
    where guide_publication.owner_id is distinct from excluded.owner_id;
end;
$$;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'guide-screenshots',
  'guide-screenshots',
  true,
  5242880,
  array['image/png', 'image/jpeg', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "The guide owner uploads screenshots" on storage.objects;
create policy "The guide owner uploads screenshots" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'guide-screenshots'
    and name ~ '^[0-9a-f]{64}[.](png|jpg|webp)$'
    and exists (
      select 1 from public.guide_publication as guide
      where guide.id = 1 and guide.owner_id = (select auth.uid())
    )
  );

drop policy if exists "The guide owner checks uploaded screenshots" on storage.objects;
create policy "The guide owner checks uploaded screenshots" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'guide-screenshots'
    and exists (
      select 1 from public.guide_publication as guide
      where guide.id = 1 and guide.owner_id = (select auth.uid())
    )
  );

commit;
