import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

const envPath = resolve(process.cwd(), ".env.local");
const examplePath = resolve(process.cwd(), ".env.example");
const allowedExampleDefaults = new Set([
  "NEXT_PUBLIC_APP_URL",
  "APP_ENV",
  "OPENAI_MODEL",
  "MONGODB_DB",
  "AWS_REGION",
  "NEXT_PUBLIC_POSTHOG_HOST"
]);

const groups = [
  {
    title: "MVP runtime",
    note: "Used by the app today.",
    requiredAny: [],
    vars: [
      ["OPENAI_API_KEY", "recommended", "Live roadmap and mentor generation; the app falls back to demo data if absent"],
      ["OPENAI_MODEL", "optional", "Model override; defaults to gpt-5 in API routes"]
    ]
  },
  {
    title: "Production auth and app URL",
    note: "Needed when replacing browser demo auth with server-backed auth.",
    requiredAny: [],
    vars: [
      ["NEXT_PUBLIC_APP_URL", "recommended", "Canonical local or deployed app URL"],
      ["AUTH_SECRET", "recommended", "Server auth signing secret"],
      ["SESSION_SECRET", "recommended", "Session encryption/signing secret"],
      ["GOOGLE_CLIENT_ID", "optional", "Google sign-in client ID"],
      ["GOOGLE_CLIENT_SECRET", "optional", "Google sign-in server secret"]
    ]
  },
  {
    title: "Database choice",
    note: "Pick Supabase or MongoDB first; both are not required for the MVP.",
    requiredAny: [
      ["Supabase", ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]],
      ["MongoDB", ["MONGODB_URI", "MONGODB_DB"]]
    ],
    vars: [
      ["NEXT_PUBLIC_SUPABASE_URL", "optional", "Supabase project URL"],
      ["NEXT_PUBLIC_SUPABASE_ANON_KEY", "optional", "Supabase browser client key"],
      ["SUPABASE_SERVICE_ROLE_KEY", "server-only", "Supabase admin key; keep server-side"],
      ["MONGODB_URI", "optional", "MongoDB Atlas connection string"],
      ["MONGODB_DB", "optional", "MongoDB database name"]
    ]
  },
  {
    title: "Discovery and resources",
    note: "Optional providers for source-backed curriculum, resources, jobs, and hackathons.",
    requiredAny: [],
    vars: [
      ["GOOGLE_API_KEY", "optional", "Google Custom Search"],
      ["GOOGLE_CUSTOM_SEARCH_ENGINE_ID", "optional", "Programmable Search Engine ID"],
      ["YOUTUBE_DATA_API_KEY", "optional", "YouTube resource discovery"],
      ["TAVILY_API_KEY", "optional", "Web research"],
      ["BRAVE_SEARCH_API_KEY", "optional", "Search API"],
      ["SERPAPI_API_KEY", "optional", "Search API"],
      ["EXA_API_KEY", "optional", "Semantic web search"],
      ["ADZUNA_APP_ID", "optional", "Internship/job listings"],
      ["ADZUNA_APP_KEY", "optional", "Internship/job listings"],
      ["RAPIDAPI_KEY", "optional", "Marketplace APIs"]
    ]
  },
  {
    title: "Deployment, email, storage, analytics",
    note: "Nice-to-have services once the core app is stable.",
    requiredAny: [],
    vars: [
      ["VERCEL_TOKEN", "optional", "Deployment automation"],
      ["VERCEL_ORG_ID", "optional", "Deployment automation"],
      ["VERCEL_PROJECT_ID", "optional", "Deployment automation"],
      ["GITHUB_TOKEN", "optional", "Repo automation"],
      ["RESEND_API_KEY", "optional", "Transactional email"],
      ["SENDGRID_API_KEY", "optional", "Transactional email"],
      ["CLOUDINARY_API_SECRET", "server-only", "Media storage"],
      ["AWS_SECRET_ACCESS_KEY", "server-only", "S3 storage"],
      ["SENTRY_DSN", "optional", "Error tracking"],
      ["NEXT_PUBLIC_POSTHOG_KEY", "optional", "Browser analytics"]
    ]
  }
];

if (!existsSync(envPath)) {
  console.log("No .env.local found.");
  console.log("Create one from .env.example, then replace placeholders manually:");
  console.log("  cp .env.example .env.local");
  process.exitCode = 1;
}

const env = existsSync(envPath) ? parseEnv(readFileSync(envPath, "utf8")) : {};
const example = existsSync(examplePath) ? parseEnv(readFileSync(examplePath, "utf8")) : {};

console.log("PathPilot environment check");
console.log(`Using: ${envPath}`);

for (const group of groups) {
  console.log(`\n${group.title}`);
  console.log(`  ${group.note}`);

  for (const [name, level, purpose] of group.vars) {
    const status = statusFor(name, env, example);
    const marker = status.configured ? "OK" : level === "required" ? "MISSING" : "TODO";
    console.log(`  [${marker}] ${name} (${level}) - ${purpose}`);
    if (status.reason) console.log(`       ${status.reason}`);
  }

  for (const [label, names] of group.requiredAny) {
    const complete = names.every((name) => statusFor(name, env, example).configured);
    console.log(`  [${complete ? "OK" : "TODO"}] ${label} set: ${names.join(", ")}`);
  }
}

const openai = statusFor("OPENAI_API_KEY", env, example);
if (!openai.configured) {
  console.log("\nOpenAI is optional for the local demo. The app will use built-in fallback data if OPENAI_API_KEY is absent.");
} else {
  console.log("\nMVP env is ready for live OpenAI generation.");
}

function parseEnv(contents) {
  const values = {};
  for (const line of contents.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const index = trimmed.indexOf("=");
    if (index === -1) continue;
    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, "");
    values[key] = value;
  }
  return values;
}

function statusFor(name, env, example) {
  const value = env[name];
  if (!value) return { configured: false, reason: "not set" };
  if (isPlaceholder(value) || (value === example[name] && !allowedExampleDefaults.has(name))) {
    return { configured: false, reason: "still looks like a placeholder" };
  }
  return { configured: true };
}

function isPlaceholder(value) {
  const lower = value.toLowerCase();
  return (
    lower.includes("replace-with") ||
    lower.includes("your-") ||
    lower.includes("placeholder") ||
    lower.includes("example.com")
  );
}
