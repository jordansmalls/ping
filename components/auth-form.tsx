"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { validEmail } from "@/lib/profile";
export function AuthForm({ path }: { path: string }) {
  const signup = path === "/signup";
  const [email, setEmail] = useState(""),
    [username, setUsername] = useState(""),
    [password, setPassword] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [notice, setNotice] = useState(""),
    [sent, setSent] = useState(false),
    [cooldown, setCooldown] = useState(0);
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("error"))
      setError(
        "This email link is invalid or has expired. Sign in, or request a new confirmation link.",
      );
  }, []);
  useEffect(() => {
    if (!cooldown) return;
    const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const supabase = createClient();
      const cleanEmail = email.trim();
      if (!validEmail(cleanEmail))
        throw new Error("Enter a valid email address.");
      if (signup) {
        const normalized = username.trim().toLowerCase();
        if (!/^[a-z0-9_]{3,24}$/.test(normalized))
          throw new Error(
            "Use 3–24 letters, numbers, or underscores for your username.",
          );
        const { data: available, error: checkError } = await supabase.rpc(
          "username_available",
          { candidate: normalized },
        );
        if (checkError)
          throw new Error(
            "We could not check that username. Please try again.",
          );
        if (!available) throw new Error("That username is taken. Try another.");
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: { username: normalized },
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });
        if (error) throw error;
        setPassword("");
        if (data.session) {
          window.location.assign("/onboarding/contact");
          return;
        }
        setSent(true);
        setCooldown(60);
        setNotice(
          "Check your inbox for a confirmation link. Open it in this browser to finish creating your Ping. If you already have an account, log in instead.",
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        setPassword("");
        window.location.assign("/home");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function resend() {
    setBusy(true);
    setError("");
    try {
      const { error } = await createClient().auth.resend({
        type: "signup",
        email: email.trim(),
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
      setNotice(
        "Confirmation email requested. Check your inbox and spam folder.",
      );
      setCooldown(60);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not resend. Try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="flow-page">
      <div className="eyebrow auth-eyebrow">A GOOD HELLO GOES A LONG WAY</div>
      <h1>
        {sent
          ? "Check your inbox."
          : signup
            ? "Nice to meet you."
            : "Hello again."}
      </h1>
      <p className="subheading">
        {signup
          ? "Your next connection starts here."
          : "Your next hello is waiting."}
      </p>
      <form className="form-card" onSubmit={submit}>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {notice && (
          <p className="form-notice" role="status">
            <Mail size={18} />
            {notice}
          </p>
        )}
        {!sent && (
          <fieldset disabled={busy}>
            {signup && (
              <label>
                Username
                <input
                  required
                  autoComplete="username"
                  pattern="[a-zA-Z0-9_]{3,24}"
                  maxLength={24}
                  placeholder="yourname"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
                <small>3–24 letters, numbers, or underscores.</small>
              </label>
            )}
            <label>
              Email
              <input
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={signup ? "new-password" : "current-password"}
                required
                minLength={8}
                value={password}
                placeholder="At least 8 characters"
                onChange={(e) => setPassword(e.target.value)}
              />
              {signup && (
                <small>
                  Save your password. Password recovery isn't available yet.
                </small>
              )}
            </label>
            <button className="primary" type="submit" disabled={busy}>
              {busy ? "One moment…" : signup ? "Create your Ping" : "Log in"}
              <ArrowRight size={18} />
            </button>
          </fieldset>
        )}
        {sent && signup && (
          <button
            type="button"
            className="primary"
            onClick={resend}
            disabled={busy || cooldown > 0}
          >
            {cooldown > 0
              ? `Resend in ${cooldown}s`
              : "Resend confirmation email"}
          </button>
        )}
        <p className="form-switch">
          {signup ? "Already have a Ping?" : "New around here?"}{" "}
          <a href={signup ? "/login" : "/signup"}>
            {signup ? "Log in" : "Create a Ping"}
          </a>
        </p>
      </form>
    </main>
  );
}
