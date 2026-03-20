# The Daily You

Next.js 14 (App Router) + Claude + Supabase + Tailwind.

Answer six prompts about your day. Claude typesets them into a vintage newspaper front page. Download as PNG or share the unique edition URL.

## Prerequisites

- A Supabase project
- A Claude (Anthropic) API key

## Environment variables

Copy `.env.local.example` to `.env.local` and fill in:

- `ANTHROPIC_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- (optional) `CLAUDE_MODEL`

## Supabase setup

1. Create a table from `supabase/migrations/0001_create_editions.sql`
2. Ensure the `editions` table has RLS enabled (included in the SQL file)
3. Configure Supabase Auth email redirect URL
   - Set the redirect to: `http://localhost:3000/auth/callback`
   - For production: `https://<your-domain>/auth/callback`

The app uses passwordless email OTP links to power the optional “Save your editions” feature.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`

## Deploy on Vercel

Set the same environment variables in Vercel:

- `ANTHROPIC_API_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- (optional) `CLAUDE_MODEL`

Then build and deploy normally.

