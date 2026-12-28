# Parva Academy

Trading education website built with React, React Router and Vite. Deploys on Vercel.

## Run
```bash
npm install
npm run dev
```

## Demo login
`demo@parva.test` / `demo12345` (button on the Log in and Sign up pages).

## Structure
```
src/
  data/        all content as JSON (courses, services, pricing, resources, markets, policies, site)
  services/    the only code that reads or writes data: connect your database here
  context/     logged-in user
  components/  header, footer, cards, carousel, market chart, forms
  pages/       one file per page
  styles/      base.css (design) and app.css (page additions)
database/schema.sql   tables for Neon or Supabase
```

## Edit content
- Videos: `src/data/courses.json`, each lesson has a `video` field (paste a YouTube link).
- Prices: `price` in `courses.json` (0 = free).
- Contact details and social links: `settings` in `src/data/site.json`.

## Connect a database
Run `database/schema.sql`, then change the functions in `src/services/`. Keep their names and return
values. The database calls are network calls, so `currentUser` and `getProgress` will need to become
async, with a small loading state in the pages that use them.

- **Supabase:** install `@supabase/supabase-js`, use Supabase Auth in `services/auth.js`, set the
  values from `.env.example`, and turn on Row Level Security.
- **Neon:** the browser must not connect to Neon directly. Add server functions in an `api/` folder
  (Vercel runs them), keep `DATABASE_URL` there, and call them from `src/services/`. In `vercel.json`,
  change the rewrite source to `/((?!assets/|api/).*)`.

## Before launch
- The current login is a dummy: accounts live in the visitor's browser only. Remove the demo button.
- Enquiries and feedback download as text files; nothing is sent to the academy.
- Replace the sample videos, sample market prices and draft policies, and fill in contact details.
