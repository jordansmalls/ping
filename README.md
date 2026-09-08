# Ping

A personal QR code that opens a prefilled email. Next.js App Router, TypeScript, Tailwind CSS, Supabase Auth/Postgres, and qrcode.react. Valley Sans is self-hosted with its OFL license.

## Local development

Use Node.js 22.18 or later in the Node 22 series.

```sh
npm ci
cp .env.example .env.local
# Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local.
npm run dev
```

This workspace already has `.env.local` configured for project `qvuqadspjjyserpyhhab`. It is ignored by Git. The app uses live Supabase data. Old local demo profiles are ignored.

```sh
npm test
npm run typecheck
npm run build
npm start
```

Production builds use Webpack because the local sandbox cannot start a Turbopack worker. Next.js handles deployment as a server application, not a static export.

## Authentication and profiles

Signup uses email and password. Email confirmation is disabled for the initial release at the owner's request. Email addresses are unverified. Password resets are intentionally omitted; the signup form tells users to save their password. Supabase owns password hashing and sessions. Ping never saves passwords in profiles or localStorage.

The browser and server use `@supabase/ssr` cookies. `proxy.ts` refreshes sessions; the server page verifies users and enforces route/onboarding guards. Supabase RLS enforces database access independently of UI guards. Unknown routes return 404.

`supabase/schema.sql` is the initial migration, already applied to this project. Do not rerun it on the same database. It creates the profile table, a transactional signup trigger, username uniqueness, field limits, owner-only SELECT/UPDATE policies, and a boolean username availability RPC. Authenticated users may update only their contact email and templates. They cannot change profile IDs or usernames. Anonymous users cannot read profiles.

`supabase/verify.sql` checks the trigger, constraints, column permissions, anonymous denial, and cross-user isolation inside a rolled-back transaction. It creates no lasting accounts.

Routes: `/signup`, `/login`, `/onboarding/contact`, `/onboarding/message`, `/home`. `/` directs visitors to signup or their current onboarding/home page. `/auth/callback` supports confirmation if email verification is enabled later; password recovery would need to be added separately.

## Deploy to Vercel

1. Import this repository into a Vercel project. Choose Next.js, Node.js 22.x, and the repository root. Use `npm run build` and the default Next.js output directory.
2. Add the following environment variables to Production and Preview before building:
   - `NEXT_PUBLIC_SUPABASE_URL`: `https://qvuqadspjjyserpyhhab.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: copy the value from local `.env.local` or Supabase's API Keys page. This is a browser-safe publishable key, not a service-role or secret key.
3. Add `ping.jsmalls.net` in Vercel's project domain settings. Add exactly the DNS record Vercel displays at your DNS provider.
4. Deploy. Supabase's Site URL is configured as `https://ping.jsmalls.net`.
5. Create an account on the deployed URL, finish onboarding, edit the email, sign out, and sign back in. Scan the QR on a phone and verify its recipient, subject, and body. Sending the resulting email requires the scanner's own email app.

No hosting deployment or DNS change has been made by this workspace. The application needs no privileged Supabase keys and no Vercel-specific APIs.

If email confirmation is enabled later, first configure a custom SMTP sender and allow `https://ping.jsmalls.net/auth/callback` in Supabase's redirect URLs. Preview deployments also need their exact callback URL allowlisted to use confirmation links.

## QR behavior

The QR contains a mailto URI directly, including URL-encoded subject and body. Download exports a scannable SVG. Copy exports the URI. Edits update the current QR, but previously downloaded or printed codes retain the original email and message. Subject/body limits are 100/500 characters. No email is sent automatically.
