import Link from "next/link";

export default function LandingPage() {
  return (
    <main className="app-shell">
      <section className="hero landing-hero">
        <div className="nav">
          <Link className="brand brand-link" href="/">
            <span className="brand-mark">P</span>
            <span>PathPilot AI</span>
          </Link>
          <div className="nav-actions">
            <Link className="nav-link" href="/login">
              Log in
            </Link>
            <Link className="nav-button" href="/signup">
              Sign up
            </Link>
          </div>
        </div>
        <div className="hero-inner landing-copy">
          <span className="nav-pill">Education track demo</span>
          <h1>PathPilot AI</h1>
          <p>
            An AI academic and career navigator that turns a student&apos;s university program into
            a personalized plan for courses, resources, internships, hackathons, and career paths.
          </p>
          <div className="hero-actions">
            <Link className="primary-link" href="/signup">
              Create your roadmap
            </Link>
            <Link className="secondary-link" href="/login">
              Try demo login
            </Link>
          </div>
        </div>
      </section>

      <section className="landing-band">
        <div className="landing-grid">
          <article>
            <span className="feature-kicker">01</span>
            <h2>Student profile</h2>
            <p>Capture university, program, country, graduation year, interests, and career goal.</p>
          </article>
          <article>
            <span className="feature-kicker">02</span>
            <h2>AI roadmap</h2>
            <p>Generate a semester-by-semester plan with assumptions clearly labeled.</p>
          </article>
          <article>
            <span className="feature-kicker">03</span>
            <h2>Mentor mode</h2>
            <p>Ask follow-up questions that use the student profile and generated roadmap.</p>
          </article>
        </div>
      </section>
    </main>
  );
}
