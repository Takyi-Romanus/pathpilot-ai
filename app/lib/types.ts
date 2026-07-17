export type Profile = {
  name: string;
  email: string;
  university: string;
  country: string;
  program: string;
  graduationYear: string;
  interests: string;
  careerGoal: string;
};

export type Semester = {
  term: string;
  focus: string;
  courses: string[];
  skills: string[];
  milestones: string[];
  resources: { title: string; type: string; reason: string; url?: string }[];
};

export type Roadmap = {
  studentSummary: string;
  assumptions: string[];
  semesters: Semester[];
  careerPaths: { role: string; whyFit: string; skills: string[]; projects: string[] }[];
  internships: { category: string; whenToApply: string; sources: string[]; prepSteps: string[] }[];
  hackathons: { theme: string; fit: string; projectIdea: string }[];
  nextActions: string[];
};

export type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  createdAt: string;
};
