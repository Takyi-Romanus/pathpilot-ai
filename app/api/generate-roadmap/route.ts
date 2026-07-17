import OpenAI from "openai";
import { NextResponse } from "next/server";

type Profile = {
  name: string;
  email: string;
  university: string;
  country: string;
  program: string;
  graduationYear: string;
  interests: string;
  careerGoal: string;
};

const roadmapSchema = {
  type: "object",
  additionalProperties: false,
  required: [
    "studentSummary",
    "assumptions",
    "semesters",
    "careerPaths",
    "internships",
    "hackathons",
    "nextActions"
  ],
  properties: {
    studentSummary: { type: "string" },
    assumptions: { type: "array", items: { type: "string" } },
    semesters: {
      type: "array",
      minItems: 6,
      maxItems: 8,
      items: {
        type: "object",
        additionalProperties: false,
        required: ["term", "focus", "courses", "skills", "milestones", "resources"],
        properties: {
          term: { type: "string" },
          focus: { type: "string" },
          courses: { type: "array", items: { type: "string" } },
          skills: { type: "array", items: { type: "string" } },
          milestones: { type: "array", items: { type: "string" } },
          resources: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["title", "type", "reason", "url"],
              properties: {
                title: { type: "string" },
                type: { type: "string" },
                reason: { type: "string" },
                url: { type: "string" }
              }
            }
          }
        }
      }
    },
    careerPaths: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["role", "whyFit", "skills", "projects"],
        properties: {
          role: { type: "string" },
          whyFit: { type: "string" },
          skills: { type: "array", items: { type: "string" } },
          projects: { type: "array", items: { type: "string" } }
        }
      }
    },
    internships: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["category", "whenToApply", "sources", "prepSteps"],
        properties: {
          category: { type: "string" },
          whenToApply: { type: "string" },
          sources: { type: "array", items: { type: "string" } },
          prepSteps: { type: "array", items: { type: "string" } }
        }
      }
    },
    hackathons: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["theme", "fit", "projectIdea"],
        properties: {
          theme: { type: "string" },
          fit: { type: "string" },
          projectIdea: { type: "string" }
        }
      }
    },
    nextActions: { type: "array", items: { type: "string" } }
  }
} as const;

export async function POST(request: Request) {
  const profile = (await request.json()) as Profile;

  if (!profile.university || !profile.program || !profile.country) {
    return NextResponse.json({ error: "University, country, and program are required." }, { status: 400 });
  }

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({ roadmap: fallbackRoadmap(profile), mode: "demo" });
  }

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      input: [
        {
          role: "system",
          content:
            "You are an academic advisor and career navigator. Produce realistic estimates, clearly state assumptions, recommend reputable resources, and avoid pretending to know official curriculum details when uncertain."
        },
        {
          role: "user",
          content: `Create a personalized academic and career roadmap for this student:\n${JSON.stringify(profile, null, 2)}`
        }
      ],
      text: {
        format: {
          type: "json_schema",
          name: "pathpilot_roadmap",
          strict: true,
          schema: roadmapSchema
        }
      }
    } as OpenAI.Responses.ResponseCreateParamsNonStreaming);

    const text = response.output_text;
    if (!text) throw new Error("The model returned an empty roadmap.");
    return NextResponse.json({ roadmap: JSON.parse(text), mode: "openai" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Roadmap generation failed.";
    return NextResponse.json({ error: message, roadmap: fallbackRoadmap(profile), mode: "fallback" }, { status: 200 });
  }
}

function fallbackRoadmap(profile: Profile) {
  const program = profile.program || "Computer Science";
  const university = profile.university || "your university";
  const careerGoal = profile.careerGoal || "a technology career";

  return {
    studentSummary: `${profile.name || "This student"} is planning ${program} at ${university} and wants a practical path toward ${careerGoal}. This roadmap blends likely foundational coursework with portfolio projects, career exploration, and early internship preparation.`,
    assumptions: [
      "Curriculum is estimated from common program structures",
      "Verify courses with the official department handbook",
      "Resources prioritize accessible, reputable learning paths"
    ],
    semesters: [
      {
        term: "Year 1 - Semester 1",
        focus: "Build university study habits and strengthen technical foundations.",
        courses: ["Introduction to Programming", "Calculus I", "Discrete Mathematics", "Academic Writing"],
        skills: ["Python", "Problem solving", "Study systems"],
        milestones: ["Join a computing society", "Publish first GitHub project"],
        resources: [
          {
            title: "CS50x",
            type: "MOOC",
            reason: "Broad computer science foundation",
            url: "https://cs50.harvard.edu/x/"
          },
          {
            title: "Khan Academy Calculus",
            type: "Practice",
            reason: "Supports first-year math confidence",
            url: "https://www.khanacademy.org/math/calculus-1"
          }
        ]
      },
      {
        term: "Year 1 - Semester 2",
        focus: "Move from syntax to computational thinking and small applications.",
        courses: ["Data Structures", "Calculus II", "Digital Logic", "Communication Skills"],
        skills: ["Algorithms", "Git", "Debugging"],
        milestones: ["Build a command-line planner", "Attend one hackathon or tech meetup"],
        resources: [
          {
            title: "NeetCode Roadmap",
            type: "Practice platform",
            reason: "Structured algorithm practice",
            url: "https://neetcode.io/roadmap"
          },
          {
            title: "Pro Git Book",
            type: "Book",
            reason: "Professional version-control basics",
            url: "https://git-scm.com/book/en/v2"
          }
        ]
      },
      {
        term: "Year 2 - Semester 1",
        focus: "Understand systems, databases, and how software is deployed.",
        courses: ["Object-Oriented Programming", "Computer Architecture", "Database Systems", "Linear Algebra"],
        skills: ["SQL", "Java or TypeScript", "Data modeling"],
        milestones: ["Create a CRUD web app", "Start a portfolio site"],
        resources: [
          {
            title: "SQLBolt",
            type: "Interactive tutorial",
            reason: "Fast database practice",
            url: "https://sqlbolt.com/"
          },
          {
            title: "Full Stack Open",
            type: "MOOC",
            reason: "Modern web application skills",
            url: "https://fullstackopen.com/en/"
          }
        ]
      },
      {
        term: "Year 2 - Semester 2",
        focus: "Connect theory to real software products and collaborative work.",
        courses: ["Algorithms", "Operating Systems", "Software Engineering", "Probability and Statistics"],
        skills: ["Testing", "APIs", "Team collaboration"],
        milestones: ["Ship a team project", "Apply for first summer programs"],
        resources: [
          {
            title: "The Missing Semester",
            type: "Course",
            reason: "Developer tooling and shell fluency",
            url: "https://missing.csail.mit.edu/"
          },
          {
            title: "Google Technical Writing",
            type: "Course",
            reason: "Clear engineering communication",
            url: "https://developers.google.com/tech-writing"
          }
        ]
      },
      {
        term: "Year 3 - Semester 1",
        focus: "Choose a specialization and build evidence for internships.",
        courses: ["Artificial Intelligence", "Computer Networks", "Human-Computer Interaction", "Research Methods"],
        skills: ["Machine learning basics", "Cloud fundamentals", "Product thinking"],
        milestones: ["Complete a specialization project", "Practice technical interviews weekly"],
        resources: [
          {
            title: "Machine Learning Specialization",
            type: "MOOC",
            reason: "Strong introduction to ML concepts",
            url: "https://www.coursera.org/specializations/machine-learning-introduction"
          },
          {
            title: "AWS Skill Builder",
            type: "Certification prep",
            reason: "Cloud literacy for internships",
            url: "https://skillbuilder.aws/"
          }
        ]
      },
      {
        term: "Year 3 - Semester 2",
        focus: "Convert classroom learning into applied, public work.",
        courses: ["Data Mining", "Distributed Systems", "Cybersecurity Basics", "Technical Elective"],
        skills: ["Model evaluation", "Security hygiene", "System design"],
        milestones: ["Apply to internships", "Ask two mentors for portfolio feedback"],
        resources: [
          {
            title: "Kaggle Learn",
            type: "Practice platform",
            reason: "Hands-on data science projects",
            url: "https://www.kaggle.com/learn"
          },
          {
            title: "OWASP Top 10",
            type: "Documentation",
            reason: "Security awareness for software roles",
            url: "https://owasp.org/www-project-top-ten/"
          }
        ]
      },
      {
        term: "Year 4 - Semester 1",
        focus: "Prepare final-year work and sharpen job-market readiness.",
        courses: ["Final Year Project I", "Advanced Databases", "Ethics in Computing", "Specialization Elective"],
        skills: ["Research planning", "Technical writing", "Interview readiness"],
        milestones: ["Finalize capstone scope", "Run mock interviews"],
        resources: [
          {
            title: "Papers with Code",
            type: "Research index",
            reason: "Find reproducible project ideas",
            url: "https://paperswithcode.com/"
          },
          {
            title: "Pramp",
            type: "Interview practice",
            reason: "Practice interviews with peers",
            url: "https://www.pramp.com/"
          }
        ]
      },
      {
        term: "Year 4 - Semester 2",
        focus: "Finish strong with a clear story, portfolio, and launch plan.",
        courses: ["Final Year Project II", "Entrepreneurship", "Professional Practice", "Special Topics"],
        skills: ["Presentation", "Deployment", "Career storytelling"],
        milestones: ["Demo capstone publicly", "Submit applications with tailored project evidence"],
        resources: [
          {
            title: "OpenAI Cookbook",
            type: "Documentation",
            reason: "Practical AI app examples",
            url: "https://cookbook.openai.com/"
          },
          {
            title: "GitHub Docs",
            type: "Documentation",
            reason: "Portfolio and project publishing",
            url: "https://docs.github.com/"
          }
        ]
      }
    ],
    careerPaths: [
      {
        role: "Machine Learning Engineer",
        whyFit: "Fits the student's AI interest and can grow from math, programming, and data projects.",
        skills: ["Python", "Linear algebra", "Model evaluation", "MLOps basics"],
        projects: ["Campus FAQ assistant", "Scholarship recommender", "Local-language document classifier"]
      },
      {
        role: "Backend Engineer",
        whyFit: "A strong route for students who enjoy systems, APIs, databases, and reliable products.",
        skills: ["APIs", "SQL", "Testing", "Cloud deployment"],
        projects: ["Course review API", "Student club management app", "Internship tracker"]
      },
      {
        role: "Data Analyst",
        whyFit: "A practical early-career pathway that uses statistics and communication skills.",
        skills: ["SQL", "Dashboards", "Statistics", "Data storytelling"],
        projects: ["Campus transport dashboard", "Student budget analysis", "Graduation outcome report"]
      }
    ],
    internships: [
      {
        category: "Software Engineering Internship",
        whenToApply: "Begin searching 6 to 9 months before the long vacation period.",
        sources: ["LinkedIn", "Wellfound", "Google Careers", "Microsoft Careers", "Local startups"],
        prepSteps: ["Build two deployed projects", "Practice data structures weekly", "Ask faculty and alumni for referrals"]
      },
      {
        category: "AI or Data Internship",
        whenToApply: "Start after completing statistics, databases, and at least one ML project.",
        sources: ["Kaggle", "DataCamp Jobs", "Research labs", "University innovation hubs"],
        prepSteps: ["Publish notebooks", "Explain model tradeoffs", "Prepare a concise project walkthrough"]
      }
    ],
    hackathons: [
      {
        theme: "AI for Education",
        fit: "Directly aligned with the student's academic planning interests.",
        projectIdea: "Build a course prerequisite explainer for first-year students."
      },
      {
        theme: "Civic Tech",
        fit: "Turns computing skills into visible community impact.",
        projectIdea: "Create a local opportunity finder for students seeking scholarships and internships."
      },
      {
        theme: "Developer Productivity",
        fit: "Great for backend and AI portfolio depth.",
        projectIdea: "Build a study-plan generator that turns syllabi into weekly tasks."
      }
    ],
    nextActions: [
      "Verify the first-year course list on the official university website",
      "Choose one resource for programming and one for math this week",
      "Create a public portfolio repository before the first hackathon",
      "Schedule a monthly roadmap review with a mentor or senior student"
    ]
  };
}
