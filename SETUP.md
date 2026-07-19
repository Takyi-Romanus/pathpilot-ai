# PathPilot AI Setup Guide

This setup is intentionally staged. You can run a convincing demo with only OpenAI configured, then add persistent auth, database, discovery, and deployment services as time allows.

## 1. Minimum Local Demo

Use this when you want the app running quickly.

```bash
pnpm install
cp .env.example .env.local
pnpm check:env
pnpm dev
```

Then open http://localhost:3000.

The Next.js app serves the main UI and the `/api/generate-roadmap` and `/api/mentor` endpoints. The standalone HTML demo in `frontend/` is wired to those same API routes, so keep the Next.js dev server running if you open that file directly.

The app will still work without `OPENAI_API_KEY`, but it will use built-in fallback roadmap data. For live AI output, add this to `.env.local`:

```bash
OPENAI_API_KEY=replace-with-your-real-key
OPENAI_MODEL=gpt-5
```

Then check your setup:

```bash
pnpm check:env
```

## 2. Recommended Hackathon Setup

Fill these first:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
OPENAI_API_KEY=replace-with-your-real-key
OPENAI_MODEL=gpt-5
AUTH_SECRET=replace-with-random-32-plus-character-secret
SESSION_SECRET=replace-with-random-32-plus-character-secret
```

Then choose one data/auth path:

```bash
# Supabase path
NEXT_PUBLIC_SUPABASE_URL=replace-with-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=replace-with-anon-key
SUPABASE_SERVICE_ROLE_KEY=replace-with-service-role-key
```

or:

```bash
# MongoDB path
MONGODB_URI=replace-with-mongodb-atlas-connection-string
MONGODB_DB=pathpilot
```

Supabase is the smoother choice if you want real auth quickly. MongoDB is a good fit if you want to store roadmap JSON documents first and keep auth separate.

## 3. Source-Backed Recommendations

Add one search provider before adding several:

```bash
TAVILY_API_KEY=replace-with-tavily-key
```

or:

```bash
GOOGLE_API_KEY=replace-with-google-api-key
GOOGLE_CUSTOM_SEARCH_ENGINE_ID=replace-with-search-engine-id
```

Add YouTube only when you are ready to make learning-resource recommendations more dynamic:

```bash
YOUTUBE_DATA_API_KEY=replace-with-youtube-data-api-key
```

## 4. Deployment Setup

Before submitting on Devpost:

1. Push the repo to GitHub.
2. Deploy to Vercel.
3. Add the same `.env.local` values in Vercel Project Settings -> Environment Variables.
4. Set `NEXT_PUBLIC_APP_URL` to the deployed Vercel URL.
5. Redeploy after adding or changing environment variables.

Optional automation variables:

```bash
VERCEL_TOKEN=replace-with-vercel-token
VERCEL_ORG_ID=replace-with-vercel-org-id
VERCEL_PROJECT_ID=replace-with-vercel-project-id
GITHUB_TOKEN=replace-with-github-token
```

## 5. Secret Safety Rules

- Do not paste real secrets into chat.
- Do not commit `.env.local`.
- Keep `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_CLIENT_SECRET`, `OPENAI_API_KEY`, database URIs, and cloud provider secrets server-side.
- Only expose variables prefixed with `NEXT_PUBLIC_` to browser code.
- Prefer short-lived or fine-grained tokens for GitHub, Vercel, AWS, and other automation services.

## 6. Useful Commands

If PowerShell cannot find pnpm, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-pnpm.ps1
```

Then run:

```bash
pnpm check:env
pnpm dev
pnpm build
```
