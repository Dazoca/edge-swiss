-- Admin step 2: prizes archive + poster copy, public prize-images bucket (PNG/JPEG, 10 MB)
alter table public.prizes add column if not exists archived_at timestamptz;
alter table public.prizes add column if not exists field_word text;
alter table public.prizes add column if not exists field_tone text;
create index if not exists prizes_archived_at_idx on public.prizes (archived_at);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('prize-images', 'prize-images', true, 10485760, array['image/png','image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
