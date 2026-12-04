import { useState, type FormEvent } from "react";

import type { DeleteAccountBody, PublicUser, UpdateProfileBody } from "../../shared/types";
import { apiRequest } from "./api";

interface DashboardProps {
  user: PublicUser;
  onUserUpdate: (user: PublicUser) => void;
  onLogout: () => void;
}

export default function Dashboard({ user, onUserUpdate, onLogout }: DashboardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMessage, setProfileMessage] = useState("");
  const [profileMessageKind, setProfileMessageKind] = useState<"success" | "error">("error");
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteMessage, setDeleteMessage] = useState("");
  const [deleteMessageKind, setDeleteMessageKind] = useState<"success" | "error">("error");

  async function handleProfileSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSavingProfile(true);
    setProfileMessage("");
    const formData = new FormData(event.currentTarget);

    const body: UpdateProfileBody = {
      id: user.id,
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      dept: String(formData.get("dept") ?? ""),
      password: String(formData.get("password") ?? ""),
    };

    try {
      const { response, data } = await apiRequest("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok || !data.user) {
        setProfileMessage(data.message);
        setProfileMessageKind("error");
        return;
      }

      onUserUpdate(data.user);
      setProfileMessage(data.message);
      setProfileMessageKind("success");
      setEditing(false);
    } catch {
      setProfileMessage("Could not update your profile. Please try again.");
      setProfileMessageKind("error");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleDeleteAccount(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!window.confirm("Delete your account and stored profile data permanently? This cannot be undone.")) {
      return;
    }

    setDeletingAccount(true);
    setDeleteMessage("");
    const form = event.currentTarget;
    const formData = new FormData(form);
    const body: DeleteAccountBody = {
      id: user.id,
      password: String(formData.get("password") ?? ""),
    };

    try {
      const { response, data } = await apiRequest("/api/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      setDeleteMessage(data.message);
      setDeleteMessageKind(response.ok ? "success" : "error");

      if (response.ok) {
        form.reset();
        onLogout();
      }
    } catch {
      setDeleteMessage("Could not confirm the deletion. Please try again.");
      setDeleteMessageKind("error");
    } finally {
      setDeletingAccount(false);
    }
  }

  return (
    <main className="card dashboard-card">
      <header className="dashboard-header">
        <h1>Dashboard</h1>
        <div className="profile-menu">
          <button
            className="profile-trigger"
            type="button"
            aria-label="Open profile menu"
            aria-expanded={menuOpen}
            aria-controls="profileDropdown"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
            </svg>
          </button>
          {menuOpen && (
            <div id="profileDropdown" className="profile-dropdown">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setEditing(true);
                  setProfileMessage("");
                }}
              >
                Edit profile
              </button>
              <button type="button" onClick={onLogout}>Log out</button>
            </div>
          )}
        </div>
      </header>

      <p className="welcome">Hello, <strong>{user.name}</strong> 👋</p>
      <p>You are logged in as <span>{user.email}</span></p>
      <p>Dept: <strong>{user.dept || "Not set"}</strong></p>

      {editing && (
        <section className="edit-profile" aria-labelledby="editProfileHeading">
          <h2 id="editProfileHeading">Edit profile</h2>
          <form onSubmit={handleProfileSubmit}>
            <label htmlFor="profileName">Name</label>
            <input id="profileName" name="name" type="text" defaultValue={user.name} autoComplete="name" required />

            <label htmlFor="profileEmail">Email</label>
            <input
              id="profileEmail"
              name="email"
              type="email"
              defaultValue={user.email}
              autoComplete="email"
              required
            />

            <label htmlFor="profileDept">Department</label>
            <input id="profileDept" name="dept" type="text" defaultValue={user.dept} required />

            <label htmlFor="profilePassword">Confirm your password</label>
            <input
              id="profilePassword"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />

            <div className="profile-form-actions">
              <button className="btn" type="submit" disabled={savingProfile}>
                {savingProfile ? "Saving..." : "Save changes"}
              </button>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => setEditing(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}
      {profileMessage && <p className={profileMessageKind} role="status">{profileMessage}</p>}

      <section className="delete-account">
        <h2>Delete account</h2>
        <p>This permanently deletes your account and stored profile data.</p>
        <form onSubmit={handleDeleteAccount}>
          <label htmlFor="deletePassword">Confirm your password</label>
          <input id="deletePassword" name="password" type="password" autoComplete="current-password" required />
          <button className="btn btn-danger" type="submit" disabled={deletingAccount}>
            {deletingAccount ? "Deleting..." : "Delete account"}
          </button>
        </form>
        {deleteMessage && <p className={deleteMessageKind} role="status">{deleteMessage}</p>}
      </section>
    </main>
  );
}
