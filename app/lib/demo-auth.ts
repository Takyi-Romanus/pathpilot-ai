"use client";

import type { AuthUser, Profile } from "./types";

const usersKey = "pathpilot-users";
const sessionKey = "pathpilot-session";
const profileKey = "pathpilot-profile";
const roadmapKey = "pathpilot-roadmap";

type StoredUser = AuthUser & {
  password: string;
};

export const defaultProfile: Profile = {
  name: "Sarah Mensah",
  email: "sarah@example.com",
  university: "University of Ghana",
  country: "Ghana",
  program: "Computer Science",
  graduationYear: "2030",
  interests: "AI, backend engineering, data science, campus tech communities",
  careerGoal: "Become a machine learning engineer after graduation"
};

export function getCurrentUser(): AuthUser | null {
  const session = read<AuthUser>(sessionKey);
  return session ? stripPassword(session as StoredUser) : null;
}

export function signUp(name: string, email: string, password: string) {
  const users = getStoredUsers();
  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    throw new Error("An account already exists for that email.");
  }

  const user: StoredUser = {
    id: crypto.randomUUID(),
    name,
    email,
    password,
    createdAt: new Date().toISOString()
  };

  write(usersKey, [...users, user]);
  write(sessionKey, stripPassword(user));
  saveProfile({
    ...emptyProfileFromUser(user),
    name: user.name,
    email: user.email
  });

  return stripPassword(user);
}

export function signIn(email: string, password: string) {
  const user = getStoredUsers().find((item) => item.email.toLowerCase() === email.toLowerCase());
  if (!user || user.password !== password) {
    throw new Error("Email or password is incorrect.");
  }

  write(sessionKey, stripPassword(user));
  return stripPassword(user);
}

export function continueAsDemo() {
  const demoUser: StoredUser = {
    id: "demo-student",
    name: defaultProfile.name,
    email: defaultProfile.email,
    password: "pathpilot-demo",
    createdAt: new Date().toISOString()
  };
  const users = getStoredUsers().filter((user) => user.id !== demoUser.id);
  write(usersKey, [...users, demoUser]);
  write(sessionKey, stripPassword(demoUser));
  saveProfile(defaultProfile);
  return stripPassword(demoUser);
}

export function signOut() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(sessionKey);
}

export function getSavedProfile() {
  return read<Profile>(profileKey);
}

export function saveProfile(profile: Profile) {
  write(profileKey, profile);
}

export function clearRoadmap() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(roadmapKey);
}

export function isProfileComplete(profile: Profile | null): profile is Profile {
  return Boolean(profile?.name && profile.email && profile.university && profile.country && profile.program);
}

export function emptyProfileFromUser(user: AuthUser): Profile {
  return {
    name: user.name,
    email: user.email,
    university: "",
    country: "",
    program: "",
    graduationYear: "",
    interests: "",
    careerGoal: ""
  };
}

function getStoredUsers() {
  return read<StoredUser[]>(usersKey) || [];
}

function stripPassword(user: StoredUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt
  };
}

function read<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function write<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}
