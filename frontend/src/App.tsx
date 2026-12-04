import { useState } from "react";

import type { PublicUser } from "../../shared/types";
import AuthPage from "./AuthPage";
import Dashboard from "./Dashboard";

function isPublicUser(value: unknown): value is PublicUser {
  if (!value || typeof value !== "object") return false;
  const user = value as Record<string, unknown>;
  return (
    typeof user.id === "string" &&
    typeof user.name === "string" &&
    typeof user.email === "string" &&
    typeof user.dept === "string"
  );
}

function getSavedUser(): PublicUser | null {
  const savedUser = window.localStorage.getItem("vvUser");
  if (!savedUser) return null;

  try {
    const parsed: unknown = JSON.parse(savedUser);
    if (isPublicUser(parsed)) return parsed;
  } catch {
    // Discard invalid browser data and show the login page.
  }

  window.localStorage.removeItem("vvUser");
  return null;
}

export default function App() {
  const [user, setUser] = useState<PublicUser | null>(getSavedUser);

  function signIn(nextUser: PublicUser): void {
    window.localStorage.setItem("vvUser", JSON.stringify(nextUser));
    setUser(nextUser);
  }

  function signOut(): void {
    window.localStorage.removeItem("vvUser");
    setUser(null);
  }

  return user ? (
    <Dashboard user={user} onUserUpdate={signIn} onLogout={signOut} />
  ) : (
    <AuthPage onAuthenticated={signIn} />
  );
}
