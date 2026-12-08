# MediaNext Zirvesi

MediaNext Zirvesi website built with Next.js, with an admin panel for event content and team applications.

## Local development

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and fill in the required values.
3. Apply `database/schema.sql` to the Neon database. For an existing installation, run `database/migrations/2026-12-08-application-departments.sql`.
4. Run `npm run dev` and open `http://localhost:3000`.

The admin panel is available at `/admin`. It requires Clerk credentials and an email in `ADMIN_EMAILS`.

The team application form supports PR, Saha Operasyonları, IT, Finans, and İnsan Kaynakları. Each department has its own required questions; submissions and their answers are visible and filterable in the admin panel.

## Required environment variables

- `DATABASE_URL`: Neon Postgres connection string.
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk publishable key.
- `CLERK_SECRET_KEY`: Clerk secret key.
- `ADMIN_EMAILS`: comma-separated list of administrator email addresses.

Set these variables in the local `.env.local` file and in the Vercel project environments. Never commit `.env.local` or secret keys.

## Instagram embeds

The home page embeds three recent public MediaNext Instagram posts in the phone preview. Update the post URLs in `src/components/public-home.tsx` when the selected posts change. The profile button always links to the Instagram account. Instagram may restrict embedded posts based on its availability, privacy settings, or browser settings.
