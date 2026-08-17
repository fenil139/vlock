"use client";

import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import { Field, Input } from "./BaseForm";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { Logo } from "@/components/Logo";

/**
 * Client portal sign-in.
 * Uses a full page navigation after success so the session cookie is picked
 * up by middleware and the portal mounts fresh — robust in every browser.
 */
export function LoginForm({ redirectPath }: { redirectPath?: string }) {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter a valid email.");
    if (!password) return setError("Please enter your password.");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Login failed. Please try again.");
      return;
    }
    toast("success", `Welcome back, ${data.user?.name?.split(" ")[0] ?? ""}`);
    const target = redirectPath ?? data.redirect ?? "/dashboard";
    // Full navigation: guarantees the httpOnly session cookie is used on the
    // very next request (fixes logins that silently "do nothing").
    window.location.href = target;
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="card rounded-lg p-8 sm:p-10">
        <div className="mb-8 flex justify-center">
          <Logo height={40} />
        </div>
        <h1 className="serif-display text-center text-3xl text-ink">Client Portal</h1>
        <p className="mt-2 text-center text-sm text-ink-muted">
          Sign in to access your projects, documents and invoices.
        </p>

        <form onSubmit={submit} noValidate className="mt-8 space-y-5">
          <Field label="Email" required>
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </Field>
          <Field label="Password" required>
            <Input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </Field>
          {error && (
            <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger">
              {error}
            </p>
          )}
          <Button type="submit" className="w-full" loading={loading} disabled={loading}>
            {loading ? "Signing in…" : "Sign In"}
          </Button>
        </form>

        <div className="mt-6 border-t border-line-soft pt-5 text-center">
          <p className="text-sm text-ink-muted">
            New to VLOCK STUDIO?{" "}
            <Link href="/signup" className="font-semibold text-accent transition-colors hover:text-ink">
              Create a client account
            </Link>
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-sm border border-line bg-surface-muted px-4 py-3 text-center">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Demo client account</p>
        <p className="mt-1 text-xs text-ink-muted">
          client@vlockstudio.in · Client@2026
        </p>
      </div>
    </div>
  );
}
