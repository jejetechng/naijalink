alter table public.listings
  add column if not exists employer_name text,
  add column if not exists employment_type text,
  add column if not exists salary_range text,
  add column if not exists experience_level text,
  add column if not exists education_level text,
  add column if not exists application_email text,
  add column if not exists application_phone text,
  add column if not exists application_whatsapp text,
  add column if not exists application_url text,
  add column if not exists application_deadline date,
  add column if not exists requirements text,
  add column if not exists poster_role text;

grant insert (user_id,title,description,category,location,listing_type,status,contact_phone,whatsapp_phone,
  employer_name,employment_type,salary_range,experience_level,education_level,application_email,
  application_phone,application_whatsapp,application_url,application_deadline,requirements,poster_role)
on public.listings to authenticated;

grant update (title,description,category,location,listing_type,status,contact_phone,whatsapp_phone,
  employer_name,employment_type,salary_range,experience_level,education_level,application_email,
  application_phone,application_whatsapp,application_url,application_deadline,requirements,poster_role)
on public.listings to authenticated;