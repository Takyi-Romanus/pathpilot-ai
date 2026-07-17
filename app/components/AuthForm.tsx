"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { continueAsDemo, getSavedProfile, isProfileComplete, signIn, signUp } from "../lib/demo-auth";

type AuthFormProps = {
  mode: "login" | "signup";
};

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(mode === "login" ? "sarah@example.com" : "");
  const [password, setPassword] = useState(mode === "login" ? "pathpilot-demo" : "");
  const [error, setError] = useState("");
  const isSignup = mode === "signup";

  function routeAfterAuth(forceOnboarding = false) {
    const profile = getSavedProfile();
    router.push(!forceOnboarding && isProfileComplete(profile) ? "/dashboard" : "/onboarding");
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setError("");

    try {
      if (isSignup) {
        signUp(name.trim(), email.trim(), password);
        routeAfterAuth(true);
      } else {
        signIn(email.trim(), password);
        routeAfterAuth();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    }
  }

  function useDemoAccount() {
    continueAsDemo();
    router.push("/dashboard");
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link className="brand brand-link auth-brand" href="/">
          <span className="brand-mark">P</span>
          <span>PathPilot AI</span>
        </Link>
        <h1>{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p>
          {isSignup
            ? "Start with a lightweight student account, then complete your academic profile."
            : "Log in to continue your roadmap, resources, internships, and AI mentor chat."}
        </p>

        <form className="field-grid" onSubmit={submit}>
          {isSignup ? (
            <div className="field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </div>
          ) : null}
          <div className="field">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              autoComplete="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              autoComplete={isSignup ? "new-password" : "current-password"}
              minLength={6}
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error ? <div className="error">{error}</div> : null}
          <button className="primary-button" type="submit">
            {isSignup ? "Create Account" : "Log In"}
          </button>
        </form>

        <button className="ghost-button auth-demo" onClick={useDemoAccount} type="button">
          Continue with demo student
        </button>

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "New to PathPilot?"}{" "}
          <Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create one"}</Link>
        </p>
      </section>
      <section className="auth-aside" aria-hidden="true">
        <div>
          <span className="feature-kicker">MVP flow</span>
          <h2>Authenticate, complete a profile, generate a roadmap.</h2>
          <p>
            The demo account keeps the judging walkthrough fast while the route structure mirrors a
            production auth flow.
          </p>
        </div>
      </section>
    </main>
  );
}
