"use client";

import Link from "next/link";
import axios from "axios";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import API from "@/lib/axios";

type AuthMode = "login" | "signup";

interface AuthResponse {
  success: boolean;
  message?: string;
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const isSignup = mode === "signup";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await API.post<AuthResponse>(`/auth/${mode}`, {
        email: email.trim(),
        password,
      });
      if (!response.data.success) {
        throw new Error(response.data.message || "Authentication failed.");
      }
      router.replace("/dashboard");
      router.refresh();
    } catch (submitError) {
      if (axios.isAxiosError<{ message?: string }>(submitError)) {
        setError(
          submitError.response?.data?.message ||
            (submitError.response
              ? "Could not complete the request."
              : "Could not reach the account service."),
        );
      } else {
        setError(submitError instanceof Error ? submitError.message : "Something went wrong.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-heading">
        <Link className="brand" href="/" aria-label="Daily CatchUp home">Daily CatchUp</Link>
        <h1 id="auth-heading">{isSignup ? "Create account" : "Log in"}</h1>

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input
            autoComplete="email"
            id="email"
            name="email"
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />

          <label htmlFor="password">Password</label>
          <input
            autoComplete={isSignup ? "new-password" : "current-password"}
            id="password"
            minLength={6}
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type="password"
            value={password}
          />

          {isSignup && (
            <>
              <label htmlFor="confirm-password">Confirm password</label>
              <input
                autoComplete="new-password"
                id="confirm-password"
                minLength={6}
                name="confirm-password"
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
                type="password"
                value={confirmPassword}
              />
            </>
          )}

          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button auth-submit" disabled={isSubmitting} type="submit">
            {isSubmitting
              ? isSignup ? "Creating account..." : "Signing in..."
              : isSignup ? "Create account" : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? "Already have an account?" : "Need an account?"}{" "}
          <Link href={isSignup ? "/login" : "/signup"}>
            {isSignup ? "Log in" : "Sign up"}
          </Link>
        </p>
      </section>
    </main>
  );
}
