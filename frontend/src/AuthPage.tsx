import { useState, type FormEvent } from "react";

import type { LoginBody, PublicUser, SignupBody } from "../../shared/types";
import { apiRequest } from "./api";

type AuthMode = "login" | "signup";

interface AuthPageProps {
  onAuthenticated: (user: PublicUser) => void;
}

export default function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [message, setMessage] = useState("");
  const [messageKind, setMessageKind] = useState<"success" | "error">("error");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      if (mode === "signup") {
        const body: SignupBody = {
          name: String(formData.get("name") ?? ""),
          email: String(formData.get("email") ?? ""),
          dept: String(formData.get("dept") ?? ""),
          password: String(formData.get("password") ?? ""),
        };
        const { response, data } = await apiRequest("/api/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });

        setMessage(data.message);
        setMessageKind(response.ok ? "success" : "error");
        if (response.ok) {
          form.reset();
          setMode("login");
        }
        return;
      }

      const body: LoginBody = {
        email: String(formData.get("email") ?? ""),
        password: String(formData.get("password") ?? ""),
      };
      const { response, data } = await apiRequest("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        setMessage(data.message);
        setMessageKind("error");
        return;
      }
      if (!data.user) {
        setMessage("The server did not return your account details. Please try again.");
        setMessageKind("error");
        return;
      }

      onAuthenticated(data.user);
    } catch {
      setMessage("Cannot reach the server. Please try again.");
      setMessageKind("error");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="card">
      <h1>VV Login</h1>
      <div className="tabs" role="tablist" aria-label="Account access">
        <button
          className={`tab${mode === "login" ? " active" : ""}`}
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => {
            setMode("login");
            setMessage("");
          }}
        >
          Login
        </button>
        <button
          className={`tab${mode === "signup" ? " active" : ""}`}
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          onClick={() => {
            setMode("signup");
            setMessage("");
          }}
        >
          Sign Up
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {mode === "signup" && (
          <>
            <label htmlFor="signupName">Full name</label>
            <input id="signupName" name="name" type="text" autoComplete="name" required />
          </>
        )}

        <label htmlFor="authEmail">Email</label>
        <input id="authEmail" name="email" type="email" autoComplete="email" required />

        {mode === "signup" && (
          <>
            <label htmlFor="signupDept">Department</label>
            <input id="signupDept" name="dept" type="text" required />
          </>
        )}

        <label htmlFor="authPassword">Password</label>
        <input
          id="authPassword"
          name="password"
          type="password"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={mode === "signup" ? 6 : undefined}
          required
        />

        <button className="btn" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
        </button>
      </form>

      {message && <p className={messageKind} role="status">{message}</p>}
    </main>
  );
}
