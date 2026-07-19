const keys = {
  users: "pathpilot-users",
  session: "pathpilot-session",
  profile: "pathpilot-profile",
  roadmap: "pathpilot-roadmap",
  messages: "pathpilot-messages"
};

const tabs = ["Roadmap", "Careers", "Internships", "Hackathons", "Mentor"];

function apiUrl(path) {
  const base = (window.PATHPILOT_API_BASE || "").replace(/\/$/, "");
  return `${base}${path}`;
}

const demoProfile = {
  name: "Sarah Mensah",
  email: "sarah@example.com",
  university: "University of Ghana",
  country: "Ghana",
  program: "Computer Science",
  graduationYear: "2030",
  interests: "AI, backend engineering, data science, campus tech communities",
  careerGoal: "Become a machine learning engineer after graduation"
};

let activeTab = "Roadmap";
let messages = read(keys.messages) || [
  {
    role: "assistant",
    content: "Once your roadmap is generated, ask about courses, internships, projects, or study plans."
  }
];

document.addEventListener("DOMContentLoaded", () => {
  wireForms();
  wireActions();
  window.addEventListener("hashchange", renderRoute);
  renderRoute();
});

function wireForms() {
  document.querySelector("#signup-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const users = read(keys.users) || [];
    const email = String(form.get("email")).trim().toLowerCase();
    if (users.some((user) => user.email.toLowerCase() === email)) {
      showError("signup-error", "An account already exists for that email.");
      return;
    }
    const user = {
      id: crypto.randomUUID(),
      name: String(form.get("name")).trim(),
      email,
      password: String(form.get("password")),
      createdAt: new Date().toISOString()
    };
    write(keys.users, [...users, user]);
    write(keys.session, stripUser(user));
    write(keys.profile, emptyProfile(user));
    location.hash = "onboarding";
  });

  document.querySelector("#login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase();
    const password = String(form.get("password"));
    const user = (read(keys.users) || []).find((item) => item.email.toLowerCase() === email);
    if (!user || user.password !== password) {
      showError("login-error", "Email or password is incorrect.");
      return;
    }
    write(keys.session, stripUser(user));
    location.hash = completeProfile(read(keys.profile)) ? "dashboard" : "onboarding";
  });

  document.querySelector("#profile-form").addEventListener("submit", saveProfileFromForm);
}

function wireActions() {
  document.querySelectorAll("[data-action='demo']").forEach((button) => {
    button.addEventListener("click", () => {
      const user = {
        id: "demo-student",
        name: demoProfile.name,
        email: demoProfile.email,
        password: "pathpilot-demo",
        createdAt: new Date().toISOString()
      };
      const users = (read(keys.users) || []).filter((item) => item.id !== user.id);
      write(keys.users, [...users, user]);
      write(keys.session, stripUser(user));
      write(keys.profile, demoProfile);
      location.hash = "dashboard";
    });
  });

  document.querySelectorAll("[data-action='signout']").forEach((button) => {
    button.addEventListener("click", () => {
      localStorage.removeItem(keys.session);
      location.hash = "home";
      renderRoute();
    });
  });
}

function renderRoute() {
  const session = read(keys.session);
  const route = (location.hash || "#home").replace("#", "");
  const protectedRoutes = ["onboarding", "dashboard"];
  if (protectedRoutes.includes(route) && !session) {
    location.hash = "login";
    return;
  }
  if (route === "dashboard" && !completeProfile(read(keys.profile))) {
    location.hash = "onboarding";
    return;
  }

  document.querySelectorAll(".view").forEach((view) => {
    view.hidden = !view.id.startsWith(route);
  });
  document.querySelector(".feature-band").hidden = route !== "home";
  document.querySelectorAll("[data-auth-visible]").forEach((item) => (item.hidden = !session));
  document.querySelectorAll("[data-auth-hidden]").forEach((item) => (item.hidden = Boolean(session)));

  if (route === "onboarding") renderOnboarding();
  if (route === "dashboard") renderDashboard();
}

function renderOnboarding() {
  const profile = read(keys.profile) || emptyProfile(read(keys.session));
  fillForm(document.querySelector("#profile-form"), profile);
}

function saveProfileFromForm(event) {
  event.preventDefault();
  const profile = formToProfile(event.currentTarget);
  write(keys.profile, profile);
  localStorage.removeItem(keys.roadmap);
  location.hash = "dashboard";
}

function renderDashboard() {
  const profile = read(keys.profile) || demoProfile;
  const roadmap = read(keys.roadmap);
  renderDashboardForm(profile);
  renderSummary(roadmap);
  renderTabs();
  renderTabContent(profile, roadmap);
}

function renderDashboardForm(profile) {
  const form = document.querySelector("#dashboard-profile-form");
  form.innerHTML = profileFields(profile).join("") + `<button class="button primary" type="submit">Generate Roadmap</button>`;
  form.addEventListener("submit", generateRoadmap, { once: true });
}

async function generateRoadmap(event) {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button");
  button.textContent = "Generating...";
  button.disabled = true;
  const profile = formToProfile(event.currentTarget);
  write(keys.profile, profile);

  try {
    const response = await fetch(apiUrl("/api/generate-roadmap"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(profile)
    });
    if (!response.ok) throw new Error("Backend unavailable");
    const payload = await response.json();
    write(keys.roadmap, payload.roadmap);
  } catch {
    write(keys.roadmap, fallbackRoadmap(profile));
  }

  messages = [
    {
      role: "assistant",
      content: `I built a roadmap for ${profile.program} at ${profile.university}. Ask me what to study first or how to prepare for internships.`
    }
  ];
  write(keys.messages, messages);
  activeTab = "Roadmap";
  renderDashboard();
}

function renderSummary(roadmap) {
  const strip = document.querySelector("#summary-strip");
  const semesters = roadmap?.semesters?.length || 0;
  const courses = roadmap?.semesters?.reduce((sum, item) => sum + item.courses.length, 0) || 0;
  const careers = roadmap?.careerPaths?.length || 0;
  strip.innerHTML = metric(semesters, "semester blocks") + metric(courses, "course recommendations") + metric(careers, "career pathways");

  const summary = document.querySelector("#plan-summary");
  if (!roadmap) {
    summary.innerHTML = `<h2>Generate a personalized plan.</h2><p>Use the profile form to create the roadmap. If the backend is not running, this frontend uses demo fallback data.</p>`;
    return;
  }
  summary.innerHTML = `
    <h2>${escapeHtml(read(keys.profile).name)}'s Plan</h2>
    <p>${escapeHtml(roadmap.studentSummary)}</p>
    <div class="badge-row">${roadmap.assumptions.map((item) => badge(item, "gold")).join("")}</div>
  `;
}

function renderTabs() {
  document.querySelector("#tabs").innerHTML = tabs
    .map((tab) => `<button class="tab ${tab === activeTab ? "active" : ""}" type="button" data-tab="${tab}">${tab}</button>`)
    .join("");
  document.querySelectorAll("[data-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      activeTab = button.dataset.tab;
      renderDashboard();
    });
  });
}

function renderTabContent(profile, roadmap) {
  const content = document.querySelector("#tab-content");
  if (!roadmap) {
    content.innerHTML = "";
    return;
  }
  if (activeTab === "Roadmap") content.innerHTML = grid(roadmap.semesters.map(renderSemester));
  if (activeTab === "Careers") content.innerHTML = grid(roadmap.careerPaths.map(renderCareer));
  if (activeTab === "Internships") content.innerHTML = grid(roadmap.internships.map(renderInternship));
  if (activeTab === "Hackathons") content.innerHTML = grid(roadmap.hackathons.map(renderHackathon) + [renderNextActions(roadmap.nextActions)]);
  if (activeTab === "Mentor") renderMentor(content, profile, roadmap);
}

function renderMentor(content, profile, roadmap) {
  content.innerHTML = `
    <section class="panel">
      <h2>AI Mentor Mode</h2>
      <div class="chat-log">${messages.map((message) => `<div class="message ${message.role}">${escapeHtml(message.content)}</div>`).join("")}</div>
      <form class="chat-form" id="chat-form">
        <input aria-label="Ask mentor" name="question" placeholder="Ask about Calculus, internships, projects, or study plans" required />
        <button class="button secondary" type="submit">Ask</button>
      </form>
    </section>
  `;
  document.querySelector("#chat-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const question = String(new FormData(event.currentTarget).get("question")).trim();
    messages.push({ role: "user", content: question });
    try {
      const response = await fetch(apiUrl("/api/mentor"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, roadmap, messages })
      });
      if (!response.ok) throw new Error("Backend unavailable");
      const payload = await response.json();
      messages.push({ role: "assistant", content: payload.answer });
    } catch {
      messages.push({
        role: "assistant",
        content: `For ${profile.program}, turn "${question}" into one small action this week. Review prerequisites, choose one trusted resource, and ask a senior student or teaching assistant where students usually get stuck.`
      });
    }
    write(keys.messages, messages);
    renderDashboard();
  });
}

function renderSemester(semester) {
  return card(
    semester.term,
    `<p>${escapeHtml(semester.focus)}</p>
     <div class="badge-row">${semester.skills.map((skill) => badge(skill)).join("")}</div>
     ${list(semester.courses)}
     ${list(semester.resources.map((resource) => `${resource.title} - ${resource.type} - ${resource.reason}`))}`
  );
}

function renderCareer(career) {
  return card(career.role, `<p>${escapeHtml(career.whyFit)}</p><div class="badge-row">${career.skills.map((skill) => badge(skill, "blue")).join("")}</div>${list(career.projects)}`);
}

function renderInternship(internship) {
  return card(internship.category, `<p>${escapeHtml(internship.whenToApply)}</p><div class="badge-row">${internship.sources.map((source) => badge(source, "coral")).join("")}</div>${list(internship.prepSteps)}`);
}

function renderHackathon(hackathon) {
  return card(hackathon.theme, `<p>${escapeHtml(hackathon.fit)}</p><p><strong>Project idea:</strong> ${escapeHtml(hackathon.projectIdea)}</p>`);
}

function renderNextActions(actions) {
  return card("Next Actions", list(actions));
}

function fallbackRoadmap(profile) {
  return {
    studentSummary: `${profile.name} is planning ${profile.program} at ${profile.university} and wants a practical path toward ${profile.careerGoal || "a strong early career"}. This roadmap blends likely foundational coursework with portfolio projects, career exploration, and internship preparation.`,
    assumptions: ["Curriculum is estimated from common program structures", "Verify courses with the official department handbook", "Resources prioritize accessible, reputable learning paths"],
    semesters: [
      term("Year 1 - Semester 1", "Build university study habits and strengthen technical foundations.", ["Introduction to Programming", "Calculus I", "Discrete Mathematics", "Academic Writing"], ["Python", "Problem solving", "Study systems"]),
      term("Year 1 - Semester 2", "Move from syntax to computational thinking and small applications.", ["Data Structures", "Calculus II", "Digital Logic", "Communication Skills"], ["Algorithms", "Git", "Debugging"]),
      term("Year 2 - Semester 1", "Understand systems, databases, and how software is deployed.", ["Object-Oriented Programming", "Computer Architecture", "Database Systems", "Linear Algebra"], ["SQL", "Java or TypeScript", "Data modeling"]),
      term("Year 2 - Semester 2", "Connect theory to real software products and collaborative work.", ["Algorithms", "Operating Systems", "Software Engineering", "Probability and Statistics"], ["Testing", "APIs", "Team collaboration"]),
      term("Year 3 - Semester 1", "Choose a specialization and build evidence for internships.", ["Artificial Intelligence", "Computer Networks", "Human-Computer Interaction", "Research Methods"], ["Machine learning basics", "Cloud fundamentals", "Product thinking"]),
      term("Year 3 - Semester 2", "Convert classroom learning into applied, public work.", ["Data Mining", "Distributed Systems", "Cybersecurity Basics", "Technical Elective"], ["Model evaluation", "Security hygiene", "System design"])
    ],
    careerPaths: [
      { role: "Machine Learning Engineer", whyFit: "Fits the student's AI interest and can grow from math, programming, and data projects.", skills: ["Python", "Linear algebra", "Model evaluation"], projects: ["Campus FAQ assistant", "Scholarship recommender"] },
      { role: "Backend Engineer", whyFit: "Strong route for students who enjoy APIs, databases, and reliable products.", skills: ["APIs", "SQL", "Testing"], projects: ["Course review API", "Internship tracker"] },
      { role: "Data Analyst", whyFit: "Practical early-career path using statistics and communication.", skills: ["SQL", "Dashboards", "Statistics"], projects: ["Student budget analysis", "Campus dashboard"] }
    ],
    internships: [
      { category: "Software Engineering Internship", whenToApply: "Begin searching 6 to 9 months before the long vacation period.", sources: ["LinkedIn", "Wellfound", "Local startups"], prepSteps: ["Build two deployed projects", "Practice data structures weekly", "Ask alumni for referrals"] },
      { category: "AI or Data Internship", whenToApply: "Start after completing statistics, databases, and one ML project.", sources: ["Kaggle", "Research labs", "Innovation hubs"], prepSteps: ["Publish notebooks", "Explain model tradeoffs", "Prepare a project walkthrough"] }
    ],
    hackathons: [
      { theme: "AI for Education", fit: "Directly aligned with academic planning.", projectIdea: "Build a course prerequisite explainer for first-year students." },
      { theme: "Civic Tech", fit: "Turns computing skills into visible community impact.", projectIdea: "Create a local opportunity finder for scholarships and internships." }
    ],
    nextActions: ["Verify first-year courses on the official university website", "Choose one programming resource and one math resource", "Create a public portfolio repository", "Schedule a monthly roadmap review"]
  };
}

function term(termName, focus, courses, skills) {
  return {
    term: termName,
    focus,
    courses,
    skills,
    milestones: [],
    resources: [
      { title: "CS50x", type: "MOOC", reason: "Broad computer science foundation" },
      { title: "Khan Academy", type: "Practice", reason: "Math and study support" }
    ]
  };
}

function profileFields(profile) {
  return [
    field("Name", "name", profile.name),
    field("Email", "email", profile.email, "email"),
    field("University", "university", profile.university),
    field("Country", "country", profile.country),
    field("Degree or program", "program", profile.program),
    field("Graduation year", "graduationYear", profile.graduationYear),
    field("Interests", "interests", profile.interests, "textarea"),
    field("Career goal", "careerGoal", profile.careerGoal)
  ];
}

function field(label, name, value = "", type = "text") {
  if (type === "textarea") return `<label>${label}<textarea name="${name}">${escapeHtml(value)}</textarea></label>`;
  return `<label>${label}<input name="${name}" type="${type}" value="${escapeHtml(value)}" required /></label>`;
}

function formToProfile(form) {
  const data = new FormData(form);
  return {
    name: String(data.get("name") || ""),
    email: String(data.get("email") || ""),
    university: String(data.get("university") || ""),
    country: String(data.get("country") || ""),
    program: String(data.get("program") || ""),
    graduationYear: String(data.get("graduationYear") || ""),
    interests: String(data.get("interests") || ""),
    careerGoal: String(data.get("careerGoal") || "")
  };
}

function fillForm(form, profile) {
  for (const [name, value] of Object.entries(profile)) {
    const input = form.elements.namedItem(name);
    if (input) input.value = value || "";
  }
}

function emptyProfile(user) {
  return { name: user?.name || "", email: user?.email || "", university: "", country: "", program: "", graduationYear: "", interests: "", careerGoal: "" };
}

function completeProfile(profile) {
  return Boolean(profile?.name && profile.email && profile.university && profile.country && profile.program);
}

function stripUser(user) {
  return { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt };
}

function showError(id, message) {
  document.querySelector(`#${id}`).textContent = message;
}

function metric(value, label) {
  return `<div class="metric"><strong>${value}</strong><span>${label}</span></div>`;
}

function grid(items) {
  return `<div class="card-grid">${items.join("")}</div>`;
}

function card(title, body) {
  return `<article class="card"><h3>${escapeHtml(title)}</h3>${body}</article>`;
}

function badge(text, tone = "") {
  return `<span class="badge ${tone}">${escapeHtml(text)}</span>`;
}

function list(items) {
  return `<ul>${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
}

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(value) {
  return String(value || "").replace(/[&<>"']/g, (char) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" };
    return map[char];
  });
}
