# Devpost Submission Draft

## Project Name

PathPilot AI

## Tagline

Your AI-powered academic and career navigator.

## Inspiration

New university students often know their degree title but not what the next four years actually demand. Course plans, career expectations, internships, learning resources, and hackathons are scattered across many websites. PathPilot AI gives students a single personalized starting point.

## What It Does

PathPilot AI lets a student enter their university, country, degree program, interests, graduation year, and career goal. It generates a semester-by-semester academic roadmap, recommends learning resources, suggests career pathways, explains internship preparation steps, proposes hackathon project ideas, and offers a personalized AI Mentor Mode for follow-up questions.

## How We Built It

- Next.js and React for the app experience
- OpenAI Responses API for structured roadmap generation
- OpenAI Responses API for mentor follow-up guidance
- Local browser storage for hackathon-speed account/profile persistence
- A fallback demo mode so the live presentation still works without an API key

## OpenAI Usage

PathPilot AI uses the OpenAI Responses API on the server to generate a structured JSON roadmap from a student's academic profile. Mentor Mode sends the student's profile, roadmap summary, and conversation to the model so follow-up advice is personalized to their academic stage and goals.

## Challenges

The largest challenge was keeping the scope realistic for a hackathon. Instead of building a full university curriculum database or scraping live internship listings, the MVP focuses on the core "wow" moment: turning a student's profile into a useful roadmap in under a minute while clearly labeling assumptions.

## Accomplishments

- Working end-to-end academic roadmap generator
- Personalized career and internship guidance
- Mentor chat that understands the student's generated roadmap
- Responsive, demo-ready interface
- Safe fallback mode for judging reliability

## What We Learned

The strongest education products do not just provide more resources. They help students decide what matters now, what can wait, and how today's courses connect to future opportunities.

## What's Next

- Supabase authentication and cloud profile storage
- Official curriculum lookup tools
- Live internship and hackathon discovery
- Calendar export for milestones
- Resume and portfolio feedback
- University advisor dashboard

## Category

Education

## Required Devpost Fields

- Submitter Type: Individual
- Country of Residence: United States
- Category: Education
- Code repo URL: add GitHub repository URL after pushing
- Project/testing URL: add Vercel URL if deployed, otherwise include local setup instructions from README
- /feedback Session ID: add from the Codex `/feedback` flow
- Demo video: add a public YouTube or Vimeo URL under 3 minutes

## Demo Script

1. Start with the prefilled student profile.
2. Generate a roadmap.
3. Show semester recommendations and assumptions.
4. Open career paths and internship suggestions.
5. Ask Mentor Mode: "I'm struggling with Calculus this semester. What should I do?"
6. Explain that the MVP helps first-year students get a credible starting plan while validating official curriculum information separately.
