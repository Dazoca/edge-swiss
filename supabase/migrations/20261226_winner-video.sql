-- Winner handover video + gallery order.
-- The winner page hosts photos, the story copy and one handover video (the gadget the
-- prize was handed over on). Stored as a public URL in the winner-images bucket.
alter table public.winners
  add column if not exists video_url text not null default '',
  add column if not exists video_poster text not null default '',
  add column if not exists video_caption text not null default '';

-- The bucket now also takes an MP4 (25 MB cap) so a short handover clip can be uploaded
-- next to the photos.
update storage.buckets
set file_size_limit = 26214400,
    allowed_mime_types = array['image/png','image/jpeg','video/mp4']
where id = 'winner-images';
