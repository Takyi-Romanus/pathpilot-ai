# PathPilot AI

PathPilot AI is an AI-powered academic and career navigator for incoming university students. It turns a student's university, program, graduation year, interests, and career goal into a personalized roadmap with learning resources, career pathways, internship preparation, hackathon ideas, and an AI mentor chat.

## Hackathon Fit

- Track: Education
- Event: OpenAI Build Week
- Submission deadline: July 21, 2026 at 5:00 PM PDT
- Core OpenAI use: Responses API for structured roadmap generation and personalized mentor guidance

## Demo Flow

1. Open the app.
2. Click **Sign up** and create a student account, or use **Continue with demo student**.
3. Complete the onboarding profile with university, country, program, interests, and career goal.
4. Click **Generate Roadmap** from the authenticated dashboard.
5. Review the semester plan, resources, careers, internships, and hackathon ideas.
6. Open **Mentor** and ask a follow-up question like: "I'm struggling with Calculus. What should I do this week?"

## App Routes

- `/` - public landing page
- `/signup` - demo account creation
- `/login` - demo login and quick demo account access
- `/onboarding` - protected student profile setup
- `/dashboard` - protected roadmap and mentor dashboard
- `/api/generate-roadmap` - Next.js route that generates the structured roadmap
- `/api/mentor` - Next.js route that answers follow-up mentor questions

## Local Setup

From the repository root, run:

```bash
pnpm install
cp .env.example .env.local
pnpm check:env
pnpm dev
```

Then open http://localhost:3000.

- The Next.js app serves the main UI and the `/api/generate-roadmap` and `/api/mentor` endpoints.
- The standalone HTML demo in [frontend](./frontend/) is wired to those same API routes. Keep the Next.js dev server running if you open the static frontend file directly.
- Set `OPENAI_API_KEY` in `.env.local` for live OpenAI generation. Without it, the app uses built-in demo fallback data so the judging walkthrough still works.

- See [SETUP.md](./SETUP.md) for staged local, hackathon, and deployment setup.
- See [INTEGRATIONS.md](./INTEGRATIONS.md) for the full API/service checklist and where to retrieve credentials.

On this Windows Codex workspace, use the bundled runtime if Node is not on your global `PATH`:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\setup-pnpm.ps1
pnpm dev
```

## Build

```bash
pnpm build
```

## Environment Check

```bash
pnpm check:env
```

This checks `.env.local` for missing values and placeholders without printing secret values.

## What Is Implemented

- Browser-stored demo account/profile auth flow
- Public landing, sign up, login, onboarding, and protected dashboard paths
- Personalized student profile form
- OpenAI-backed structured roadmap API
- Semester-by-semester roadmap view
- Curated learning resource recommendations
- Career path recommendations
- Internship preparation suggestions
- Hackathon project suggestions
- AI Mentor Mode chat
- Graceful fallback mode when no API key is present

## MVP Notes

The roadmap is an estimate, not an official university curriculum. The app clearly reminds students to verify details with official department guidance.
