-- Admin step 3: judges' Spot the Ball game + winner selection
-- No judge accounts yet (admin auth deferred): marks are identified by slot 1-5 + typed name.
alter table public.judge_marks alter column judge_user_id drop not null;
alter table public.judge_marks add column if not exists judge_slot smallint;
alter table public.judge_marks add column if not exists judge_name text;
alter table public.judge_marks drop constraint if exists judge_marks_slot_check;
alter table public.judge_marks add constraint judge_marks_slot_check check (judge_slot between 1 and 5);
create unique index if not exists judge_marks_competition_slot_uq on public.judge_marks (competition_id, judge_slot);

-- One game image per competition.
create unique index if not exists game_images_competition_uq on public.game_images (competition_id);

-- One result per competition: 'provisional' (computed, owner not yet confirmed) -> 'confirmed'.
-- Never public until confirmed AND published_at is set.
alter table public.results add column if not exists status text not null default 'provisional';
alter table public.results drop constraint if exists results_status_check;
alter table public.results add constraint results_status_check check (status in ('provisional','confirmed'));
alter table public.results add column if not exists judged_x numeric(12,4);
alter table public.results add column if not exists judged_y numeric(12,4);
alter table public.results add column if not exists ticket_count integer;
alter table public.results add column if not exists ranking jsonb;          -- top picks with distances at compute time
alter table public.results add column if not exists computed_at timestamptz;
alter table public.results add column if not exists confirmed_at timestamptz;
alter table public.results add column if not exists confirmed_by text;
create unique index if not exists results_competition_uq on public.results (competition_id);
alter table public.results add column if not exists ranking_snapshot_path text; -- CSV of every ticket's distance (game-answers bucket)
alter table public.results add column if not exists ranking_sha256 text;
