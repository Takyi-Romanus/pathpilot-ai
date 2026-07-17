"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  defaultProfile,
  getCurrentUser,
  getSavedProfile,
  isProfileComplete,
  saveProfile,
  signOut
} from "../lib/demo-auth";
import type { AuthUser, ChatMessage, Profile, Roadmap } from "../lib/types";

const tabs = ["Roadmap", "Careers", "Internships", "Hackathons", "Mentor"] as const;

export default function Dashboard() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [profile, setProfile] = useState<Profile>(defaultProfile);
  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [activeTab, setActiveTab] = useState<(typeof tabs)[number]>("Roadmap");
  const [isLoading, setIsLoading] = useState(false);
  const [isChatting, setIsChatting] = useState(false);
  const [error, setError] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Once your roadmap is generated, ask me about courses, internships, projects, or how to recover when a semester feels heavy."
    }
  ]);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.replace("/login");
      return;
    }

    const savedProfile = getSavedProfile();
    if (!isProfileComplete(savedProfile)) {
      router.replace("/onboarding");
      return;
    }

    setUser(currentUser);
    setProfile(savedProfile);
    const savedRoadmap = window.localStorage.getItem("pathpilot-roadmap");
    if (savedRoadmap) setRoadmap(JSON.parse(savedRoadmap));
    setIsCheckingAuth(false);
  }, [router]);

  const completionStats = useMemo(() => {
    const semesters = roadmap?.semesters.length ?? 0;
    const courses = roadmap?.semesters.reduce((sum, term) => sum + term.courses.length, 0) ?? 0;
    const careers = roadmap?.careerPaths.length ?? 0;
    return { semesters, courses, careers };
  }, [roadmap]);

  function updateProfile(field: keyof Profile, value: string) {
    setProfile((current) => ({ ...current, [field]: value }));
  }

  function logout() {
    signOut();
    router.push("/");
  }

  async function generateRoadmap(event: FormEvent) {
    event.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile)
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Unable to generate roadmap.");
      setRoadmap(payload.roadmap);
      saveProfile(profile);
      window.localStorage.setItem("pathpilot-roadmap", JSON.stringify(payload.roadmap));
      setMessages([
        {
          role: "assistant",
          content: `I built a roadmap for ${profile.program} at ${profile.university}. Ask me where to start, what to study first, or how to aim for ${profile.careerGoal || "your career goal"}.`
        }
      ]);
      setActiveTab("Roadmap");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  }

  async function askMentor(event: FormEvent) {
    event.preventDefault();
    if (!chatInput.trim()) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: chatInput.trim() }];
    setMessages(nextMessages);
    setChatInput("");
    setIsChatting(true);

    try {
      const response = await fetch("/api/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, roadmap, messages: nextMessages })
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || "Mentor mode is unavailable.");
      setMessages([...nextMessages, { role: "assistant", content: payload.answer }]);
    } catch (err) {
      setMessages([
        ...nextMessages,
        {
          role: "assistant",
          content:
            err instanceof Error
              ? err.message
              : "I could not answer that just now, but your generated roadmap is still available."
        }
      ]);
    } finally {
      setIsChatting(false);
    }
  }

  if (isCheckingAuth) {
    return (
      <main className="empty-route">
        <p>Loading dashboard...</p>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <section className="hero">
        <div className="nav">
          <Link className="brand brand-link" href="/">
            <span className="brand-mark">P</span>
            <span>PathPilot AI</span>
          </Link>
          <div className="nav-actions">
            <span className="nav-pill">{user?.name || "Student"}</span>
            <Link className="nav-link" href="/onboarding">
              Edit profile
            </Link>
            <button className="nav-button" onClick={logout} type="button">
              Sign out
            </button>
          </div>
        </div>
        <div className="hero-inner">
          <h1>PathPilot AI</h1>
          <p>
            An AI academic and career navigator that turns a student&apos;s university program,
            interests, and goals into a semester-by-semester plan with resources, internships,
            hackathon ideas, and mentor guidance.
          </p>
        </div>
      </section>

      <section className="main-grid">
        <aside className="panel">
          <h2>Student Profile</h2>
          <form className="field-grid" onSubmit={generateRoadmap}>
            <div className="field">
              <label htmlFor="name">Name</label>
              <input id="name" value={profile.name} onChange={(event) => updateProfile("name", event.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                value={profile.email}
                onChange={(event) => updateProfile("email", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="university">University</label>
              <input
                id="university"
                value={profile.university}
                onChange={(event) => updateProfile("university", event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="country">Country</label>
              <input
                id="country"
                value={profile.country}
                onChange={(event) => updateProfile("country", event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="program">Degree or Program</label>
              <input
                id="program"
                value={profile.program}
                onChange={(event) => updateProfile("program", event.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="graduationYear">Graduation Year</label>
              <input
                id="graduationYear"
                value={profile.graduationYear}
                onChange={(event) => updateProfile("graduationYear", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="interests">Interests</label>
              <textarea
                id="interests"
                value={profile.interests}
                onChange={(event) => updateProfile("interests", event.target.value)}
              />
            </div>
            <div className="field">
              <label htmlFor="careerGoal">Career Goal</label>
              <input
                id="careerGoal"
                value={profile.careerGoal}
                onChange={(event) => updateProfile("careerGoal", event.target.value)}
              />
            </div>
            <button className="primary-button" disabled={isLoading} type="submit">
              <span>{isLoading ? "Generating" : "Generate Roadmap"}</span>
              <span aria-hidden="true">-&gt;</span>
            </button>
            <p className="hint">
              Profiles are saved in this browser for demo speed. Recommendations are estimates and
              should be verified with official university guidance.
            </p>
          </form>
        </aside>

        <div className="roadmap-shell">
          {error ? <div className="error">{error}</div> : null}

          {!roadmap ? (
            <div className="empty-state">
              <div>
                <h2>Generate a personalized plan in under a minute.</h2>
                <p>
                  The demo is prefilled with a realistic first-year student. Change the details or
                  press generate to create a four-year academic and career roadmap.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="summary">
                <div className="metric">
                  <strong>{completionStats.semesters}</strong>
                  <span>semester blocks</span>
                </div>
                <div className="metric">
                  <strong>{completionStats.courses}</strong>
                  <span>course recommendations</span>
                </div>
                <div className="metric">
                  <strong>{completionStats.careers}</strong>
                  <span>career pathways</span>
                </div>
              </div>

              <div className="card">
                <h2 className="section-title">{profile.name}&apos;s Plan</h2>
                <p>{roadmap.studentSummary}</p>
                <div className="badge-row">
                  {roadmap.assumptions.map((assumption) => (
                    <span className="badge gold" key={assumption}>
                      {assumption}
                    </span>
                  ))}
                </div>
              </div>

              <div className="tab-row" aria-label="Dashboard sections">
                {tabs.map((tab) => (
                  <button
                    className={`tab ${activeTab === tab ? "active" : ""}`}
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    type="button"
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab === "Roadmap" ? (
                <div className="card-grid">
                  {roadmap.semesters.map((semester) => (
                    <article className="card" key={semester.term}>
                      <h3>{semester.term}</h3>
                      <p>{semester.focus}</p>
                      <div className="badge-row">
                        {semester.skills.map((skill) => (
                          <span className="badge" key={skill}>
                            {skill}
                          </span>
                        ))}
                      </div>
                      <ul>
                        {semester.courses.map((course) => (
                          <li key={course}>{course}</li>
                        ))}
                      </ul>
                      <ul>
                        {semester.resources.map((resource) => (
                          <li key={resource.title}>
                            {resource.title} - {resource.type} - {resource.reason}
                          </li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              ) : null}

              {activeTab === "Careers" ? (
                <div className="card-grid">
                  {roadmap.careerPaths.map((career) => (
                    <article className="card" key={career.role}>
                      <h3>{career.role}</h3>
                      <p>{career.whyFit}</p>
                      <div className="badge-row">
                        {career.skills.map((skill) => (
                          <span className="badge blue" key={skill}>
                            {skill}
                          </span>
                        ))}
                      </div>
                      <ul>
                        {career.projects.map((project) => (
                          <li key={project}>{project}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              ) : null}

              {activeTab === "Internships" ? (
                <div className="card-grid">
                  {roadmap.internships.map((internship) => (
                    <article className="card" key={internship.category}>
                      <h3>{internship.category}</h3>
                      <p>{internship.whenToApply}</p>
                      <div className="badge-row">
                        {internship.sources.map((source) => (
                          <span className="badge coral" key={source}>
                            {source}
                          </span>
                        ))}
                      </div>
                      <ul>
                        {internship.prepSteps.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
              ) : null}

              {activeTab === "Hackathons" ? (
                <div className="card-grid">
                  {roadmap.hackathons.map((hackathon) => (
                    <article className="card" key={hackathon.theme}>
                      <h3>{hackathon.theme}</h3>
                      <p>{hackathon.fit}</p>
                      <p>
                        <strong>Project idea:</strong> {hackathon.projectIdea}
                      </p>
                    </article>
                  ))}
                  <article className="card">
                    <h3>Next Actions</h3>
                    <ul>
                      {roadmap.nextActions.map((action) => (
                        <li key={action}>{action}</li>
                      ))}
                    </ul>
                  </article>
                </div>
              ) : null}

              {activeTab === "Mentor" ? (
                <section className="mentor">
                  <h2 className="section-title">AI Mentor Mode</h2>
                  <div className="chat-log">
                    {messages.map((message, index) => (
                      <div className={`message ${message.role}`} key={`${message.role}-${index}`}>
                        {message.content}
                      </div>
                    ))}
                  </div>
                  <form className="chat-form" onSubmit={askMentor}>
                    <input
                      aria-label="Ask the AI mentor"
                      value={chatInput}
                      onChange={(event) => setChatInput(event.target.value)}
                      placeholder="Ask about Calculus, internships, projects, or study plans"
                    />
                    <button className="ghost-button" disabled={isChatting} type="submit">
                      {isChatting ? "Thinking" : "Ask"}
                    </button>
                  </form>
                </section>
              ) : null}
            </>
          )}
        </div>
      </section>
    </main>
  );
}
