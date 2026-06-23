# Market Sense OS

Market Sense OS is a mobile-first market sense training dashboard built with Next.js, React, TypeScript, and Tailwind CSS.

It currently uses local mock market data and browser `localStorage` for user-created daily drills, causal chains, trade ideas, and interview answers. No authentication, database, Supabase, external market data API, or PWA layer is included yet.

## Tech Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Local mock data first
- Optional server-side AI Coach route placeholders

## Local Development

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Environment Variables

Create a local `.env.local` only if you want to test real AI Coach responses:

```bash
cp .env.example .env.local
```

Available variables:

```text
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4.1-mini
```

`OPENAI_API_KEY` is optional. If it is not set, the app returns mock AI feedback. Do not commit real `.env` files or API keys.

## Production Checks

Run the full local check:

```bash
npm run check
```

Run a production build:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deploy to Vercel

1. Push this project to a GitHub, GitLab, or Bitbucket repository.
2. In Vercel, choose **Add New Project** and import the repository.
3. Keep the framework preset as **Next.js**.
4. Use the default install and build settings:
   - Install command: `npm install` or Vercel default
   - Build command: `npm run build`
   - Output directory: leave empty for Next.js
5. Optional: add environment variables in Vercel Project Settings:
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL`
6. Deploy.

The app works without `OPENAI_API_KEY`; AI Coach endpoints return mock feedback until a key is configured.

## Current Persistence Model

User-created records are stored in each browser's `localStorage`.

This means:

- Inputs persist after refresh on the same browser and device.
- A deployed Vercel URL can be opened on any device.
- User records do not sync across devices yet.

Cross-device sync will require a future backend/database layer. Authentication, Supabase, and PWA support are intentionally not included in this deployment-ready pass.
