-- Add provider contact details to community service listings.
alter table public.listings
  add column if not exists contact_phone text,
  add column if not exists whatsapp_phone text;

-- Keep the existing authenticated listing workflow; these columns are
-- readable with the public published-listing policy and writable by owners
-- through the existing insert policy.
grant select on public.listings to anon, authenticated;
grant insert (user_id,title,description,category,location,listing_type,status,contact_phone,whatsapp_phone)
  on public.listings to authenticated;
grant update (title,description,category,location,listing_type,status,contact_phone,whatsapp_phone)
  on public.listings to authenticated;
