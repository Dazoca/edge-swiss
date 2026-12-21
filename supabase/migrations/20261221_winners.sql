-- Step 5: winners (photos, copy, consent, handover) + public winner-images bucket.
create table if not exists public.winners (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null unique references public.competitions(id) on delete cascade,
  result_id uuid not null unique references public.results(id) on delete cascade,
  ticket_id uuid references public.tickets(id) on delete set null,
  user_id uuid references public.users(id) on delete set null,
  display_name text not null default '',
  headline text not null default '',
  story text not null default '',
  town text not null default '',
  publicity_consent boolean not null default false,
  photos jsonb not null default '[]'::jsonb check (jsonb_typeof(photos) = 'array'),
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','failed')),
  prize_choice text check (prize_choice in ('prize','cash')),
  fulfilment_status text not null default 'pending' check (fulfilment_status in ('pending','in_progress','delivered','cash_paid')),
  fulfilled_at timestamptz,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Service role only: the public site reads published winners server-side, filtered on results.published_at.
alter table public.winners enable row level security;
revoke all on public.winners from anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('winner-images', 'winner-images', true, 10485760, array['image/png','image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
