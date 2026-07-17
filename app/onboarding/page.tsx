"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import {
  clearRoadmap,
  emptyProfileFromUser,
  getCurrentUser,
  getSavedProfile,
  saveProfile,
  signOut
} from "../lib/demo-auth";
import type { AuthUser, Profile } from "../lib/types";

export default function OnboardingPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    const currentUser = getCurrentUser();
    if (!currentUser) {
      router.replace("/login");
      return;
    }
    setUser(currentUser);
    setProfile(getSavedProfile() || emptyProfileFromUser(currentUser));
  }, [router]);

  function updateProfile(field: keyof Profile, value: string) {
    setProfile((current) => (current ? { ...current, [field]: value } : current));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!profile) return;
    saveProfile(profile);
    clearRoadmap();
    router.push("/dashboard");
  }

  function logout() {
    signOut();
    router.push("/");
  }

  if (!profile || !user) {
    return (
      <main className="empty-route">
        <p>Loading profile...</p>
      </main>
    );
  }

  return (
    <main className="app-shell route-shell">
      <header className="top-bar">
        <Link className="brand brand-link" href="/">
          <span className="brand-mark">P</span>
          <span>PathPilot AI</span>
        </Link>
        <button className="ghost-button" onClick={logout} type="button">
          Sign out
        </button>
      </header>

      <section className="onboarding-layout">
        <div className="route-copy">
          <span className="feature-kicker">Student profile</span>
          <h1>Tell PathPilot where you are headed.</h1>
          <p>
            This profile becomes the context for your roadmap, learning resources, internships,
            hackathon suggestions, and mentor answers.
          </p>
        </div>

        <form className="panel onboarding-panel" onSubmit={submit}>
          <div className="field-grid">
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
            <div className="field two-col">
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
            <button className="primary-button" type="submit">
              Save Profile
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
