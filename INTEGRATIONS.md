# PathPilot AI Integrations Checklist

Use this as a safe credential-gathering checklist. Add real values only to `.env.local`, Vercel project environment variables, or the provider dashboard. Keep `.env.example` as placeholders.

## Current Implementation Status

Only these variables are consumed by the app today:

| Variable | Used in | Status |
| --- | --- | --- |
| `OPENAI_API_KEY` | `app/api/generate-roadmap/route.ts`, `app/api/mentor/route.ts` | Enables live AI generation. Without it, the app uses fallback demo data. |
| `OPENAI_MODEL` | `app/api/generate-roadmap/route.ts`, `app/api/mentor/route.ts` | Optional model override. |

Everything else in `.env.example` is a planned integration hook. Add those values as you decide which feature to implement next.

Run this any time you update `.env.local`:

```bash
pnpm check:env
```

## Highest Priority

| Service | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| OpenAI API | `OPENAI_API_KEY`, `OPENAI_MODEL` | Roadmap generation, mentor chat, structured JSON responses | Turns profile data into personalized academic plans and follow-up guidance. |
| Vercel | Project link, `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` if using CLI automation | Hosting and public demo URL | Gives judges a live app URL instead of local setup only. |
| GitHub | Repository URL, optional `GITHUB_TOKEN` for automation | Code hosting and Devpost repo link | Required for judging and makes setup transparent. |
| Auth secret | `AUTH_SECRET`, `SESSION_SECRET` | Secure sessions when replacing browser demo auth | Lets us move from localStorage demo auth to server-backed sessions. |

## Database And Auth

| Service | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| Supabase | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Auth, Postgres profiles, saved roadmaps, chat history | Fastest route to production-grade login and persistent student data. |
| MongoDB Atlas | `MONGODB_URI`, `MONGODB_DB` | Store profiles, roadmaps, prompt runs, resources, chat history | Good fit if you prefer flexible JSON documents for AI-generated roadmaps. |
| Google OAuth | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Sign in with Google | Reduces sign-up friction for students and improves demo polish. |

Choose one primary database path for the MVP. Supabase is best if you want built-in auth quickly. MongoDB is best if you want flexible roadmap documents and already have Atlas ready.

## Discovery And Recommendation Quality

| Service | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| Google Custom Search | `GOOGLE_API_KEY`, `GOOGLE_CUSTOM_SEARCH_ENGINE_ID` | Search official university pages and program handbooks | Makes curriculum estimates more grounded in public sources. |
| YouTube Data API | `YOUTUBE_DATA_API_KEY` | Find reputable course channels and playlists | Improves learning-resource recommendations with current videos. |
| Tavily | `TAVILY_API_KEY` | Web research for AI apps | Useful for source-backed curriculum, resource, and internship retrieval. |
| Brave Search | `BRAVE_SEARCH_API_KEY` | General web search | Alternative search provider for public program and resource lookup. |
| SerpAPI | `SERPAPI_API_KEY` | Search result APIs | Useful if you already have it and want Google-like results. |
| Exa | `EXA_API_KEY` | Semantic web search | Helps find high-quality resources by meaning rather than exact keywords. |

## Internships, Jobs, And Hackathons

| Service | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| Adzuna | `ADZUNA_APP_ID`, `ADZUNA_APP_KEY` | Job and internship search | Adds real opportunity listings by role and location. |
| The Muse | `THE_MUSE_API_KEY` if required by your account | Jobs and companies | Adds career exploration and company discovery. |
| RapidAPI | `RAPIDAPI_KEY` plus chosen API host names | Access to job, salary, or education APIs | Lets us integrate niche data sources quickly if you already subscribe. |
| Devpost | Account access, project URL, hackathon slug, demo video URL | Submission and hackathon discovery | Supports final submission workflow and hackathon recommendations. |

## Communication And Student UX

| Service | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| Resend | `RESEND_API_KEY`, `EMAIL_FROM` | Transactional email | Send welcome emails, roadmap summaries, and saved-plan links. |
| SendGrid | `SENDGRID_API_KEY`, `EMAIL_FROM` | Transactional email alternative | Same use case as Resend if you already have SendGrid. |
| Google Calendar API | Google Cloud project, OAuth consent settings, Calendar scopes | Export roadmap milestones | Lets students add internship deadlines and study milestones to calendars. |

## Storage And Generated Files

| Service | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| Cloudinary | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Store avatars, screenshots, generated share images | Adds visual profile polish and shareable roadmap artifacts. |
| AWS S3 | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_REGION`, `S3_BUCKET` | Store exports, PDFs, uploads | Useful if generating downloadable roadmap PDFs later. |
| Supabase Storage | Supabase credentials above plus bucket name | Store files in the same Supabase stack | Simpler than S3 if using Supabase already. |

## Analytics, Monitoring, And Reliability

| Service | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| Sentry | `SENTRY_DSN` | Error tracking | Catches API and UI errors during judging and demos. |
| PostHog | `NEXT_PUBLIC_POSTHOG_KEY`, `NEXT_PUBLIC_POSTHOG_HOST` | Product analytics | Shows funnel usage: sign up, onboarding, roadmap generation, mentor questions. |
| Vercel Analytics | Enable in Vercel dashboard | Page analytics | Lightweight traffic metrics for the deployed demo. |

## Security And Operations

| Item | Credentials/config to gather | Purpose | How it improves PathPilot |
| --- | --- | --- | --- |
| App URL | `NEXT_PUBLIC_APP_URL` | Canonical URL for redirects and links | Keeps OAuth, emails, and deployment redirects consistent. |
| Cron secret | `CRON_SECRET` | Protect scheduled endpoints | Useful for later scheduled opportunity refreshes. |
| Encryption key | Add `ENCRYPTION_KEY` if we store sensitive tokens | Encrypt provider tokens at rest | Needed only if users connect third-party accounts. |

## Recommended MVP Integration Order

1. OpenAI API for real roadmap and mentor responses.
2. Supabase Auth/Postgres or MongoDB plus an auth library for persistent accounts.
3. Google OAuth to make sign-in feel production-ready.
4. Google Custom Search or Tavily for source-backed curriculum lookup.
5. YouTube Data API for stronger learning-resource recommendations.
6. Vercel deployment plus GitHub repo for Devpost.
7. Sentry for crash visibility during demo week.
8. Resend for roadmap email delivery if time permits.

## Manual Secret Setup

1. Copy `.env.example` to `.env.local`.
2. Replace only the providers you plan to use now.
3. Leave unused integrations as placeholders or delete them from `.env.local`.
4. Add the same variables in Vercel under Project Settings -> Environment Variables before deploying.
5. Never paste real secrets into chat, screenshots, Git commits, or Devpost public fields.

## Where To Retrieve Credentials

Use this section when you already have an account but do not remember where each key lives.

### OpenAI

- Go to [OpenAI API Keys](https://platform.openai.com/api-keys).
- Create a new secret key or use a project/service-account key if your organization requires it.
- Copy it immediately into `.env.local` as `OPENAI_API_KEY`.
- Set `OPENAI_MODEL` to the model you want to use for roadmap and mentor responses.
- Safety: OpenAI only shows the full secret key when it is created. If you lose it, create a new one and replace the old value.

### Supabase

- Go to [Supabase Dashboard](https://supabase.com/dashboard), open your project, then open Project Settings -> API Keys.
- Copy the project URL into `NEXT_PUBLIC_SUPABASE_URL`.
- Copy the publishable or anon client key into `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Copy the secret or service role key into `SUPABASE_SERVICE_ROLE_KEY` only if we need server-side admin operations.
- Safety: never expose the service role or secret key in browser code. Only variables prefixed with `NEXT_PUBLIC_` are intended for the client.

### MongoDB Atlas

- Go to [MongoDB Atlas](https://cloud.mongodb.com/), select your project, then open Database -> Clusters.
- Click Connect on the cluster, choose Drivers, and copy the connection string.
- Create or select a database user and replace the username/password placeholders in the connection string.
- Add the full connection string to `MONGODB_URI` and your database name to `MONGODB_DB`.
- Safety: the database user's password is part of the URI. Use a least-privilege app user, not your personal admin account.

### Google Cloud API Key, YouTube Data API, And Custom Search

- Go to [Google Cloud Credentials](https://console.cloud.google.com/apis/credentials).
- Select or create the right Google Cloud project.
- Use Create credentials -> API key for `GOOGLE_API_KEY` and `YOUTUBE_DATA_API_KEY`.
- Restrict each key by API and, where possible, by HTTP referrer or server IP.
- Enable the relevant APIs first, such as YouTube Data API v3 or Custom Search JSON API.
- For `GOOGLE_CUSTOM_SEARCH_ENGINE_ID`, go to [Programmable Search Engine](https://programmablesearchengine.google.com/controlpanel/all), create or open a search engine, and copy its Search engine ID.

### Google OAuth

- Go to [Google Cloud Credentials](https://console.cloud.google.com/apis/credentials).
- Configure the OAuth consent screen if Google prompts you.
- Use Create credentials -> OAuth client ID.
- Choose Web application.
- Add local redirect URLs such as `http://localhost:3000/api/auth/callback/google` when we add server auth.
- Add production redirect URLs after deployment.
- Copy the values into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.
- Safety: the client ID can be visible, but the client secret must stay server-side.

### Vercel

- For a project deployment, go to [Vercel Dashboard](https://vercel.com/dashboard), open the project, then Settings -> Environment Variables.
- Add the `.env.local` values there for Production, Preview, and Development as needed.
- For CLI/API automation, go to [Vercel Account Tokens](https://vercel.com/account/tokens) and create a token for `VERCEL_TOKEN`.
- Find `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID` in the project settings or by linking the project with the Vercel CLI.
- Safety: environment variable changes apply to new deployments, so redeploy after updating secrets.

### GitHub

- Create the repository in [GitHub](https://github.com/new) and use its URL for Devpost.
- If we need automation, go to [GitHub Personal Access Tokens](https://github.com/settings/personal-access-tokens), create a fine-grained token, and scope it to the repo.
- Store the token as `GITHUB_TOKEN` only if we are using scripts or deployment automation.
- Safety: prefer fine-grained tokens with short expiration and minimal permissions.

### Tavily

- Go to [Tavily Platform](https://app.tavily.com/), sign in, and open API Keys from the dashboard/sidebar.
- Copy a key into `TAVILY_API_KEY`.
- Use this for source-backed web research when generating curriculum assumptions and resource recommendations.

### Brave Search API

- Go to [Brave Search API Dashboard](https://api-dashboard.search.brave.com/).
- Subscribe to or select a plan, then open API Keys.
- Create/copy a subscription token into `BRAVE_SEARCH_API_KEY`.
- Safety: Brave uses the key in an `X-Subscription-Token` header, so keep it server-side.

### SerpApi

- Go to [SerpApi Dashboard](https://serpapi.com/dashboard) or your account page.
- Copy the private API key into `SERPAPI_API_KEY`.
- Use this only if we decide SerpApi is the preferred search provider.

### Exa

- Go to [Exa Dashboard](https://dashboard.exa.ai/), open API Keys, and create or copy a key.
- Add it to `.env.local` as `EXA_API_KEY`.
- Use this for semantic resource discovery and high-quality web retrieval.

### Adzuna

- Go to [Adzuna Developer](https://developer.adzuna.com/), register or log in.
- Copy the app ID into `ADZUNA_APP_ID`.
- Copy the app key into `ADZUNA_APP_KEY`.
- Use this for job and internship discovery by country, role, and keyword.

### The Muse

- Check your The Muse developer/account dashboard or API documentation for whether your plan requires a key.
- If you have one, store it as `THE_MUSE_API_KEY`.
- If your access is keyless, leave this variable blank and we can call public endpoints where allowed.

### RapidAPI

- Go to [RapidAPI Developer Dashboard](https://rapidapi.com/developer/apps).
- Select or create an app, then open Authorization.
- Copy the app key into `RAPIDAPI_KEY`.
- For each API we use, also record its `X-RapidAPI-Host` value from the API endpoint page.
- Safety: RapidAPI keys can unlock multiple subscribed APIs, so keep them server-side.

### Resend

- Go to [Resend API Keys](https://resend.com/api-keys).
- Create an API key for this project and copy it into `RESEND_API_KEY`.
- Add a verified sender or domain in Resend, then set `EMAIL_FROM`.
- Use this to email saved roadmap summaries or onboarding messages.

### SendGrid

- Go to [SendGrid API Keys](https://app.sendgrid.com/settings/api_keys).
- Create a key with the smallest permissions needed, usually Mail Send for this app.
- Copy it into `SENDGRID_API_KEY`.
- Configure a verified sender/domain and set `EMAIL_FROM`.

### Cloudinary

- Go to [Cloudinary Console Settings -> API Keys](https://console.cloudinary.com/settings/api-keys).
- Copy Cloud Name into `CLOUDINARY_CLOUD_NAME`.
- Copy API Key into `CLOUDINARY_API_KEY`.
- Copy API Secret into `CLOUDINARY_API_SECRET`.
- Safety: Cloud Name and API Key can be used in some client-side contexts, but API Secret must stay server-side.

### AWS S3

- Prefer an IAM user or role dedicated to this app, not root credentials.
- In AWS, open IAM -> Users -> your app user -> Security credentials -> Create access key.
- Copy Access key ID into `AWS_ACCESS_KEY_ID`.
- Copy Secret access key into `AWS_SECRET_ACCESS_KEY`.
- Set `AWS_REGION` and `S3_BUCKET`.
- Safety: AWS only shows the secret access key at creation time. If lost, create a new key and delete the old one.

### Sentry

- Go to [Sentry](https://sentry.io/), open the project, then Settings -> Client Keys (DSN).
- Copy the DSN into `SENTRY_DSN`.
- Use this for runtime error monitoring in the deployed app.

### PostHog

- Go to [PostHog](https://app.posthog.com/) and open the correct project.
- For browser analytics, open Project Settings -> Project Variables or Project API Key and copy it into `NEXT_PUBLIC_POSTHOG_KEY`.
- Set `NEXT_PUBLIC_POSTHOG_HOST` to the correct region, such as `https://us.i.posthog.com` or `https://eu.i.posthog.com`.
- For server-side querying or admin automation, create a Personal API Key in Account Settings -> Personal API Keys. Do not put personal API keys in `NEXT_PUBLIC_` variables.

### Auth And Cron Secrets

- Generate `AUTH_SECRET`, `SESSION_SECRET`, and `CRON_SECRET` locally with a password manager or a random generator.
- Use at least 32 characters.
- Example PowerShell generation:

```powershell
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

- Store each generated value only in `.env.local` and deployment environment variables.
