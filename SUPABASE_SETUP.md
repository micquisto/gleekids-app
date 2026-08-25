# Gleekids Supabase Setup

The admin panel and dynamic landing content are powered by Supabase (Postgres + Auth).
You can either run a **local** stack (recommended for development) or use a
**hosted** Supabase project. The Supabase CLI is bundled as a dev dependency, so
no global install is required.

## Option 0: Local development with the CLI (fastest)

Requires Docker Desktop to be running.

```bash
npm install            # installs deps incl. the Supabase CLI
npm run db:start       # boots local Postgres/Auth/Studio and applies migrations
npm run db:status      # shows local URLs and keys
```

Then create `.env.local` (already done if present) pointing at the local stack:

```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<PUBLISHABLE_KEY from `npm run db:status`>
```

Available CLI scripts:

| Script | Purpose |
| --- | --- |
| `npm run db:start` | Start the local Supabase stack (auto-applies migrations) |
| `npm run db:stop` | Stop the local stack |
| `npm run db:status` | Print local URLs and API keys |
| `npm run db:reset` | Drop & recreate the local DB, re-run all migrations + seed |
| `npm run db:migrate` | Apply any pending migrations to the local DB |
| `npm run db:new <name>` | Create a new empty migration file |
| `npm run db:diff` | Generate a migration from local schema changes |
| `npm run db:push` | Push local migrations to the linked hosted project |

To deploy the same schema to a hosted project:

```bash
npx supabase login
npx supabase link --project-ref <your-project-ref>
npm run db:push
```

The steps below cover the **hosted** setup if you are not using the local CLI.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Wait for provisioning to finish.
3. Open **Project Settings -> API** and copy:
   - **Project URL**
   - **anon public** key

## 2. Configure the frontend

1. In the project root, copy the example env file:
   ```bash
   cp .env.example .env.local
   ```
2. Paste your values into `.env.local`:
   ```
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```
3. Restart `npm run dev` so Vite picks up the new env vars.

> If these are not set, the public site still works using bundled placeholder
> content, but the admin panel cannot sign in or read/write data.

## 3. Create the database schema

Open **SQL Editor** in the Supabase dashboard, paste the contents of
[supabase/migrations/0001_init.sql](supabase/migrations/0001_init.sql), and run it.

This creates all tables (profiles, courses, teachers, testimonials, faqs,
site_settings, schedules, bookings), row-level security policies, the new-user
trigger, and seeds the landing content.

## 4. Create the first admin user

Supabase Auth signs in with an **email**, not a username. The default admin
account below uses `admin001@gleekids.com` as the login email and stores
`admin001` as a username in the account metadata. Roles supported by the panel:
`superadmin`, `admin` (both have full access), `teacher`, `client`.

### Option A: one command (recommended)

1. In the dashboard, open **Project Settings -> API** and copy the
   **service_role** secret key (keep it private, never commit it).
2. Run:
   ```bash
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key npm run create-admin
   ```
   This creates:
   - login email: `admin001@gleekids.com`
   - password: `P@55W0rd`
   - username: `admin001`
   - role: `superadmin`

   Override any of these with `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_USERNAME`,
   or `ADMIN_ROLE` environment variables. Re-running updates the same account.

### Option B: manual (dashboard)

1. Go to **Authentication -> Users -> Add user**.
2. Email `admin001@gleekids.com`, password `P@55W0rd`, tick **Auto Confirm User**.
3. Open **SQL Editor** and set the role:
   ```sql
   update public.profiles
   set role = 'superadmin'
   where email = 'admin001@gleekids.com';
   ```

Then sign in at `/admin` with the email and password.

## 5. (Optional) Create additional users

- **Clients** can be added from the admin panel (Clients module) or self sign up.
- To make another admin, repeat the `update ... set role = 'admin'` query.

## Notes

- Content tables are publicly readable so the landing page can render them.
- All writes require an authenticated **admin** (enforced by RLS).
- The `.env.local` file is gitignored; never commit real keys.
