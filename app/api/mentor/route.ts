import OpenAI from "openai";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  let payload: {
    profile?: { program?: string; careerGoal?: string };
    roadmap?: {
      studentSummary?: string;
      nextActions?: string[];
      careerPaths?: { role: string }[];
    };
    messages?: { role: "user" | "assistant"; content: string }[];
  };

  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "A valid mentor request body is required." }, { status: 400 });
  }

  const { roadmap, messages } = payload;
  const profile = payload.profile || {};
  const latest = messages?.at?.(-1)?.content || "";

  if (!latest) {
    return NextResponse.json({ error: "A mentor question is required." }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      answer: fallbackMentorAnswer(latest, profile)
    });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      input: [
        {
          role: "system",
          content:
            "You are PathPilot AI Mentor Mode. Give concise, warm, practical academic and career advice personalized to the student's profile and roadmap. Mention when official university guidance should be checked."
        },
        {
          role: "user",
          content: JSON.stringify(
            {
              profile,
              roadmapSummary: roadmap
                ? {
                    studentSummary: roadmap.studentSummary,
                    nextActions: roadmap.nextActions,
                    careerPaths: roadmap.careerPaths?.map((career: { role: string }) => career.role)
                  }
                : null,
              conversation: messages
            },
            null,
            2
          )
        }
      ]
    });

    return NextResponse.json({ answer: response.output_text || fallbackMentorAnswer(latest, profile) });
  } catch {
    return NextResponse.json({ answer: fallbackMentorAnswer(latest, profile) });
  }
}

function fallbackMentorAnswer(question: string, profile: { program?: string; careerGoal?: string }) {
  const program = profile?.program || "your program";
  const goal = profile?.careerGoal || "your career goal";
  return `For ${program}, I would turn "${question}" into one small action this week. Review the official course expectations, choose one trusted resource, and make a tiny portfolio artifact that points toward ${goal}. If this is about a difficult class, focus first on prerequisites, weekly practice, and asking a senior student or teaching assistant for the common failure points.`;
}
