-- PWA sign-in handoff: a signed-in browser tab mints a one-time code that the
-- installed app redeems for its own session. Codes are short-lived and single use.

create extension if not exists pgcrypto;

create table if not exists public.handoff_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  code_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '2 minutes',
  used_at timestamptz
);

create index if not exists handoff_codes_expiry_idx on public.handoff_codes (expires_at);

alter table public.handoff_codes enable row level security;
revoke all on table public.handoff_codes from public, anon, authenticated;

-- Only the signed-in bearer may mint a code for their own account.
create or replace function public.mint_handoff_code() returns text
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_code text;
begin
  if v_uid is null then
    raise exception 'not authenticated' using errcode = '28000';
  end if;

  delete from public.handoff_codes
   where expires_at < now() or used_at is not null;

  v_code := encode(gen_random_bytes(24), 'hex');
  insert into public.handoff_codes (user_id, code_hash)
  values (v_uid, encode(digest(v_code, 'sha256'), 'hex'));

  return v_code;
end $$;

revoke all on function public.mint_handoff_code() from public;
grant execute on function public.mint_handoff_code() to authenticated;

-- Redeem a code for its owning user id. One use, two-minute life. Service role only.
create or replace function public.redeem_handoff_code(p_code text) returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid;
begin
  update public.handoff_codes
     set used_at = now()
   where code_hash = encode(digest(p_code, 'sha256'), 'hex')
     and used_at is null
     and expires_at > now()
  returning user_id into v_uid;

  return v_uid;
end $$;

revoke all on function public.redeem_handoff_code(text) from public, anon, authenticated;
grant execute on function public.redeem_handoff_code(text) to service_role;
