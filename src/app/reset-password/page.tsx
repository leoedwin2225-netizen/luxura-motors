"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (password.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setBusy(true);

    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setError(error.message);
    } else {
      setMessage("Your password has been updated successfully. You can now sign in.");
      setPassword("");
      setConfirmPassword("");
    }

    setBusy(false);
  }

  return (
    <main className="page container">
      <div className="auth-wrap">
        <div className="eyebrow">ACCOUNT SECURITY</div>
        <h1 className="page-title">Create a new password</h1>
        <p className="muted">
          Choose a new password for your Luxura Motors account.
        </p>

        <form className="form-card" onSubmit={submit}>
          <div className="field">
            <label>New password</label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
            />
          </div>

          <div className="field" style={{ marginTop: 14 }}>
            <label>Confirm new password</label>
            <input
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Enter your password again"
            />
          </div>

          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}

          <button
            disabled={busy}
            className="btn"
            style={{ width: "100%", marginTop: 22 }}
          >
            {busy ? "Updating..." : "Update password"}
          </button>

          {message && (
            <p style={{ marginTop: 18 }}>
              <Link className="link-gold" href="/login">
                Go to sign in
              </Link>
            </p>
          )}
        </form>
      </div>
    </main>
  );
}
