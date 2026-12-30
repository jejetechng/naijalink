# NaijaLink — Complete Directory Upgrade Package

This package adds a searchable public directory and a business-owner portal to the supplied NaijaLink Next.js App Router project. The original homepage files from `NaijaLink-V2-Homepage-Files.zip` are included unchanged.

## Included files

- `app/page.tsx` and `app/globals.css` — original homepage files, preserved unchanged.
- `app/directory/page.tsx` and `app/directory/directory.css` — public directory at `/directory`, with name search and category/state/city filters.
- `app/business-owner/page.tsx` and `app/business-owner/owner.css` — owner registration/sign-in, new listing submission, existing listing claim request, and owner profile editing at `/business-owner`.
- `public/businesses.csv` — 1,000 source records, IDs 1–1,000, with all description fields populated; website URLs remain blank where not supplied.
- `supabase/migrations/202612290001_naijalink_business_directory.sql` — business, claims and admin tables; indexes; RLS policies; admin review functions.
- `dataset-manifest.json` — dataset counts, fields and extraction notes.

## Install into the existing GitHub project

1. Download and extract this ZIP.
2. In your existing repository, copy `app/directory/` and `app/business-owner/` into the matching `app/` folder.
3. Copy `public/businesses.csv` into the repository's `public/` folder (create it if missing).
4. Copy the migration file into `supabase/migrations/` (create the folders if missing).
5. Keep your existing `app/page.tsx` and `app/globals.css`. The copies in this ZIP match the supplied homepage ZIP and are included as references; do not overwrite newer homepage edits you have made since that upload.
6. Commit the changes to the Git branch connected to Vercel.

## Supabase setup

1. Open your Supabase project → SQL Editor.
2. Run the SQL in `supabase/migrations/202612290001_naijalink_business_directory.sql`.
3. In Table Editor, open `businesses` and import `public/businesses.csv`, matching the CSV columns to the corresponding table columns. Do not map `id`, `owner_id`, approval timestamps or other database-generated columns. The database defaults keep imported listings `unverified` and unpublished.
4. To appoint an administrator, first create that person's account in the app, then obtain their Auth user UUID from Supabase Authentication → Users. In the SQL Editor, run:

   `insert into public.directory_admins (user_id) values ('YOUR-ADMIN-USER-UUID');`

5. An administrator reviews records using the SQL functions described in the migration. Approval is what changes a listing to verified and published. Never put a Supabase service-role/secret key in browser code.

## Vercel environment variables

Set these in Vercel → Project → Settings → Environment Variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (or the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY`)

Redeploy after saving the environment variables. The project must have `@supabase/supabase-js` installed. If it is not already in `package.json`, install it with `npm install @supabase/supabase-js` and commit the package changes.

## Routes after deployment

- Public directory: `/directory`
- Owner portal: `/business-owner`

## Important limitations / current status

- This ZIP is a code-and-data package. It does not push commits to GitHub, run SQL in your Supabase project, set Vercel environment variables, or deploy the website.
- The directory reads from Supabase and intentionally shows only verified + published businesses. It will show no source listings until the CSV is imported and listings are approved.
- The owner portal supports sign-up/sign-in, submitting a new business, requesting a claim by business UUID, and editing owned profiles. Claim approval is administrator-controlled.
- The CSV descriptions are neutral AI-written summaries based on the supplied business name/category/location; they are not independently verified. The PDFs also caution that business details and phone numbers are not verified.
