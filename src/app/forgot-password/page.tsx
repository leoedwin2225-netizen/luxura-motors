"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");

    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/callback?next=/reset-password`,
    });

    if (error) {
      setError(error.message);
    } else {
      setMessage("If an account exists for this email, a password reset link will be sent. Please check your inbox.");
    }

    setBusy(false);
  }

  return (
    <main className="page container">
      <div className="auth-wrap">
        <div className="eyebrow">ACCOUNT RECOVERY</div>
        <h1 className="page-title">Forgot your password?</h1>
        <p className="muted">
          Enter your registered email address and we will send you a password reset link.
        </p>

        <form className="form-card" onSubmit={submit}>
          <div className="field">
            <label>Email address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}

          <button
            disabled={busy}
            className="btn"
            style={{ width: "100%", marginTop: 22 }}
          >
            {busy ? "Sending..." : "Send password reset link"}
          </button>

          <p className="muted" style={{ fontSize: 12, marginTop: 18 }}>
            Remember your password?{" "}
            <Link className="link-gold" href="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
