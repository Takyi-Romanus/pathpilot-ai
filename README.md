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

## Local Setup

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Set `OPENAI_API_KEY` in `.env.local` for live OpenAI generation. Without an API key, the app uses polished demo fallback data so the judging walkthrough still works. See [INTEGRATIONS.md](./INTEGRATIONS.md) for the full API and service checklist.

On this Windows Codex workspace, use the bundled runtime if Node is not on your global `PATH`:

```powershell
$env:PATH='C:\Users\takyi\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;C:\Users\takyi\.cache\codex-runtimes\codex-primary-runtime\dependencies\bin;' + $env:PATH
pnpm dev
```

## Build

```bash
pnpm build
```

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
