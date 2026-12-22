-- Spot the Ball mobile rebuild (2026-12-22)
-- 1) Optional admin "mobile focus point" (master px) per game image: where the portrait 4:5 mobile window opens.
alter table public.game_images
  add column if not exists mobile_focus_x integer check (mobile_focus_x is null or mobile_focus_x >= 0),
  add column if not exists mobile_focus_y integer check (mobile_focus_y is null or mobile_focus_y >= 0);

create or replace view public.game_images_public as
  select competition_id, public_image_path, width_px, height_px, sha256_public, mobile_focus_x, mobile_focus_y
  from public.game_images;

-- 2) Master size must be known: picks are integer pixels in master space.
update public.game_images set width_px = 3200 where width_px is null;
update public.game_images set height_px = 2133 where height_px is null;

-- 3) Server clamps every pick to the master image bounds before it becomes an order line (and so a ticket).
create or replace function public._clamp_pick_to_image() returns trigger language plpgsql as $$
declare w int; h int;
begin
  select width_px, height_px into w, h from public.game_images where competition_id = new.competition_id;
  if w is not null and h is not null then
    new.pick_x := least(greatest(new.pick_x, 0), w - 1);
    new.pick_y := least(greatest(new.pick_y, 0), h - 1);
  end if;
  return new;
end $$;
drop trigger if exists order_lines_clamp_pick on public.order_lines;
create trigger order_lines_clamp_pick before insert on public.order_lines
  for each row execute function public._clamp_pick_to_image();

-- 4) N°042: the game image was a 400x500 SVG grid placeholder named .jpg (nothing to see on mobile).
-- Replace with a real 3200x2133 JPEG at the SAME stored master size, so the 6 paid picks keep their exact meaning.
update public.game_images
  set public_image_path = '/game/n042-master.jpg',
      sha256_public = '0a19dad49e3e3494ecb79a6be147a0921368dbfa3a898eb17371895f1bbec03e',
      mobile_focus_x = 1625, mobile_focus_y = 1215
  where public_image_path = '/prizes/polo-gti.jpg' and width_px = 3200 and height_px = 2133;
