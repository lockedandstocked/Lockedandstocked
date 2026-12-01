# Locked and Stocked: website + sign-up system

Public site, student & tutor sign-up forms, and a staff dashboard that replaces Google Forms/Sheets.

**Stack:** Next.js (website) · Supabase (database + staff login) · Vercel (hosting)

## Where things live

| What | File |
|---|---|
| Stats, team, nav, email, cities | `src/lib/site.ts` |
| Home page | `src/app/page.tsx` |
| Program pages | `src/app/summer-program`, `boarding-school`, `tutoring`, `team`, `about` |
| Sign-up forms (questions) | `src/components/forms/StudentForm.tsx`, `TutorForm.tsx` |
| Form saving + validation | `src/app/apply/actions.ts` |
| Staff dashboard | `src/app/admin/page.tsx` (at `/admin`) |
| Database tables | `supabase/schema.sql` |
| Colors & fonts | `src/app/globals.css` |

## Run it on your computer

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase keys
npm run dev                  # open http://localhost:3000
```

Without Supabase keys, forms still work locally but only print to the terminal.

## One-time setup

1. **Supabase:** create a project → SQL Editor → run `supabase/schema.sql`, then `supabase/portal.sql`, then `supabase/pairings.sql` (each: paste → Run).
   Copy the URL, anon key and service-role key from Project Settings → API into `.env.local`.
   Authentication → URL Configuration: set Site URL to `https://lockedandstocked.com`
   and add `http://localhost:3000/auth/callback` and `https://lockedandstocked.com/auth/callback` as redirect URLs.
2. **GitHub:** push this folder to a private repo.
3. **Vercel:** import the repo, add the same 4 environment variables, deploy.
4. **Domain:** Vercel → Project → Domains → add `lockedandstocked.com` and follow the DNS
   records it shows. Change those records in GoDaddy (you keep the domain at GoDaddy; you can cancel the GoDaddy *website builder* plan after).
5. **Staff:** add staff emails to `ADMIN_EMAILS` (comma-separated). They sign in at `/admin` with an emailed link.

## Security notes

- `SUPABASE_SERVICE_ROLE_KEY` is a master key. Only put it in `.env.local` and Vercel, never in code or chat.
- Tables have row-level security on with no public access; only the server and signed-in staff see data.
- Student data belongs to minors. Only staff who need it should be in `ADMIN_EMAILS`.
