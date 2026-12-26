# PlateUpMods community backend setup

The desktop app supports real email/password accounts, a live approved mod catalog, creator uploads, private package storage, signed downloads, and a moderation queue. It uses Supabase Auth, Postgres Row Level Security, and private Supabase Storage.

## 1. Create the backend (required once)

1. Create a project at https://supabase.com/dashboard.
2. Open **SQL Editor -> New query**.
3. Paste and run the entire file `supabase/migrations/001_community_backend.sql`.
4. Open **Project Settings -> API** (or the Connect panel) and copy the project URL and the **publishable** key. Older projects may call it the anon key. Never use a service-role or secret key in the app.
5. Start PlateUpMods, open **Settings**, paste the URL and publishable/anon key, and save. This is stored locally on that PC.

The publishable key is intended for client apps. Database and storage access is restricted by the SQL Row Level Security policies. Do not paste a service-role key.

## 2. Accounts and uploads

- Create an account with an email and password, then sign in.
- Email confirmation is controlled in Supabase **Authentication -> Providers -> Email**. For a first private test, confirmation can be disabled. Before a public launch, configure SMTP and keep confirmation enabled.
- Upload a ZIP package (maximum 100 MB), fill in title, summary, full description, category, version, supported game version and changelog.
- Every upload enters the **pending** queue. It is not public until an administrator approves it.
- To approve: in Supabase Table Editor -> `mods`, inspect the submission and change `status` from `pending` to `approved`. To reject, set `rejected` and optionally add `moderation_note`.
- Only approved packages appear in Discover and can be downloaded. Package objects stay in a private bucket and downloads use short-lived signed URLs.

## 3. Package rules and security

- ZIP only, max 100 MB. The launcher checks extension, size and SHA-256 checksum before upload.
- The server does not execute uploaded mod code.
- Supabase Row Level Security restricts creators to their own drafts and package folders. The public catalog only exposes approved mods.
- The publishable key is not a secret; never add a service-role key to Vite variables, the desktop app, or Git.
- Review every uploaded package before approval. A ZIP can contain executable code; only approve packages you trust.

## 4. Build

```bash
npm install
npm run electron:dev
npm run build
npm run dist:win
```

The backend settings are entered in the app, so GitHub Actions does not need your Supabase credentials. Preview mode works without a backend, but sign-in, uploads and downloads remain unavailable until configured.

## 5. What's included

Implemented: email/password accounts, live approved catalog, creator upload queue, private ZIP storage, SHA-256, signed downloads, and per-version download counts.

Manual first-launch setup is required for the Supabase project, email delivery, and moderation. The app cannot create a Supabase project or configure billing/ownership on your behalf.
