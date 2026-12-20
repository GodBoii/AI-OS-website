import { afterLogin, isPaidPlan } from "../lib/plans";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ArrowRight } from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { supabase } from "../lib/supabaseClient";
import AuthFrame from "./AuthFrame";

export default function AccountForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const plan = router.query.plan;
  const query = isPaidPlan(plan) ? `?plan=${plan}` : "";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "email" | "google">("idle");
  const [error, setError] = useState("");
  const pending = status === "email" || status === "google";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStatus("email");
    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback${query}`,
          },
        });
        if (error) throw error;
        if (!data.session)
          throw new Error(
            "Could not start a session. Try logging in to your account.",
          );
        await router.replace(afterLogin(plan));
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        if (!data.session)
          throw new Error("Could not start a session. Try logging in again.");
        await router.push(afterLogin(plan));
      }
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not complete the request. Try again.",
      );
      setStatus("idle");
    }
  }
  async function google() {
    setError("");
    setStatus("google");
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback${query}` },
      });
      if (error) throw error;
    } catch (error: unknown) {
      setError(
        error instanceof Error
          ? error.message
          : "Could not connect to Google. Try again.",
      );
      setStatus("idle");
    }
  }
  return (
    <AuthFrame mode={mode}>
      <h1>{mode === "login" ? "Log in" : "Create an account"}</h1>
      {error && (
        <p className="form-error" id="auth-error" role="alert">
          {error}
        </p>
      )}
      <>
        <button
          className="google-button"
          type="button"
          disabled={pending}
          onClick={() => void google()}
        >
          <FcGoogle size={19} aria-hidden="true" />
          {status === "google"
            ? "Connecting to Google…"
            : "Continue with Google"}
        </button>
        <div className="auth-divider">
          <span>or use your email</span>
        </div>
        <form
          onSubmit={(event) => void submit(event)}
          aria-describedby={error ? "auth-error" : undefined}
        >
          {mode === "signup" && (
            <div className="auth-field">
              <label htmlFor="name">Your name</label>
              <input
                id="name"
                name="name"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
                disabled={pending}
              />
            </div>
          )}
          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              disabled={pending}
            />
          </div>
          <div className="auth-field">
            <label htmlFor="password">
              Password {mode === "signup" && <span>At least 6 characters</span>}
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={
                mode === "login" ? "current-password" : "new-password"
              }
              required
              minLength={mode === "signup" ? 6 : undefined}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              disabled={pending}
            />
          </div>
          {mode === "login" && (
            <Link href="/auth/forgot-password" className="auth-help">
              Forgot your password?
            </Link>
          )}
          <button className="auth-submit" type="submit" disabled={pending}>
            {status === "email"
              ? mode === "login"
                ? "Signing in…"
                : "Creating your account…"
              : mode === "login"
                ? "Log in"
                : "Create account"}
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
      </>
      <p className="auth-switch">
        {mode === "login" ? "New to Aetheria? " : "Already have an account? "}
        <Link href={(mode === "login" ? "/auth/signup" : "/auth/login") + query}>
          {mode === "login" ? "Create an account" : "Log in"}
        </Link>
      </p>
    </AuthFrame>
  );
}
