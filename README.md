# Teachers Connect

Production Next.js (App Router) website with Supabase-managed content, authenticated editing, and Cloudinary image hosting.

## Primitives

- Public routes: `/`, `/conclave`, `/initiatives`, `/updates`, `/post/[id]`
- Admin routes: `/edit` and `/edit/login`
- Content is read from Supabase and cached with ISR; saves call on-demand revalidation.
- Supabase RLS exposes only published posts publicly. Authenticated users can manage all content.
- Cloudinary credentials are server-only. Upload signatures are issued by an authenticated API route.

## 1. Create the Supabase project

1. Create a Supabase project.
2. In **SQL Editor**, run [`supabase/schema.sql`](./supabase/schema.sql).
3. In **Authentication → Users**, create the admin user manually. Public sign-ups remain disabled by default.
4. Copy the project URL and keys from **Project Settings → API**.

## 2. Configure Cloudinary

1. Create a Cloudinary account and copy the cloud name, API key, and API secret.
2. Create a signed upload preset only if your account requires one; this project signs uploads server-side and uses the API key/secret directly.

## 2A. Configure Google Sheets registrations

1. Create a Google Sheet named **Teachers Connect Registrations**.
2. Add a tab named `Registrations` and set row 1 to:
   `Timestamp | Name | Email ID | Phone number | Organization | State | City`
3. Open [Google Cloud Console](https://console.cloud.google.com/) and create a project.
4. Enable **Google Sheets API**.
5. Create a **Service Account**, then create a JSON key.
6. Share the sheet with the service account email and grant **Editor** access.
7. Copy the spreadsheet ID from the sheet URL (`https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit`).
8. Add these values to `.env.local`:

```env
GOOGLE_SHEET_ID=SPREADSHEET_ID
GOOGLE_SERVICE_ACCOUNT_EMAIL=service-account@project-id.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
```

Each public-site visit opens the registration popup. Every valid submission is appended to the sheet immediately.

## 3. Configure the local project

```bash
cp .env.example .env.local
npm install
```

Fill `.env.local` with the Supabase and Cloudinary values. Never expose `SUPABASE_SERVICE_ROLE_KEY` or `CLOUDINARY_API_SECRET` to browser code.

Run the database migration and then migrate the embedded images:

```bash
npm run migrate-images
```

Upload the Guru Vandanam 2026 photos and promo video:

```bash
npm run migrate-update-media
```

Upload the two initiative images:

```bash
npm run migrate-initiative-images
```

Upload the three National Education Conclave 2027 images:

```bash
npm run migrate-conclave-promo-images
```

Set the three featured National Education Conclave 2027 images:

```bash
npm run migrate-conclave-featured-images
```

Set the homepage and conclave cover image:

```bash
npm run migrate-cover-image
```

The script accepts an alternate HTML path:

```bash
npm run migrate-images -- "C:\path\to\Teachers_Connect_Website.html"
```

Start the site:

```bash
npm run dev
```

Open `http://localhost:3000/edit/login`, sign in with the manually created admin, and edit `/edit`.

## 4. Validate

```bash
npm run typecheck
npm run build
```

## Stage checkpoints

After each implementation stage, run:

1. Public site: `npm run dev`, then open `/`, `/conclave`, `/initiatives`, `/updates`, and `/post/teacher-recruitment`.
2. Database: run `supabase/schema.sql`, then confirm the four tables and seed rows in Supabase.
3. Auth/editor: open `/edit/login`, sign in with the dashboard-created admin, and verify `/edit`.
4. Cloudinary: upload and remove a test image in `/edit`; confirm the asset appears and is deleted in Cloudinary.
5. Migration: run `npm run migrate-images`, then verify the three original images in Supabase and on the public pages.
6. Final: run `npm run typecheck` and `npm run build`.

## 5. Deploy to Vercel

1. Push the project to a Git provider.
2. Import it in Vercel, keep **Root Directory** set to the repository root, and use the Next.js framework preset.
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**. Add the Cloudinary credentials if enabling image uploads.
4. Deploy.
5. In Supabase **Authentication → URL Configuration**, add `https://your-domain.vercel.app/**` to redirect URLs and set the site URL to the production origin.
6. Sign in at `/edit/login` and verify that saving updates the public pages.

## Content and image behavior

- `/edit` supports site settings, event details, programme topics, initiatives, updates, publishing, ordering, JSON export, and image replacement/removal.
- Image uploads are signed by `/api/images/signature`, uploaded directly to Cloudinary, and old Cloudinary assets are deleted after a successful save.
- Content is server-validated with the same limits and HTTPS/link rules used in the original static editor.
- Public pages use ISR with a 60-second fallback and immediate on-demand revalidation after saves.
