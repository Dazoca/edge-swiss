-- Admin step 1: competition title + soft remove (archive)
alter table public.competitions add column if not exists title text;
alter table public.competitions add column if not exists archived_at timestamptz;
create index if not exists competitions_archived_at_idx on public.competitions (archived_at);
