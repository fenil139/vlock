"use client";

import { useState } from "react";
import { Lock, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { useToast } from "@/components/ui/Toast";
import { Field, Input } from "@/components/forms/BaseForm";
import { Button } from "@/components/ui/Button";

/**
 * Dedicated admin authentication screen — the first thing anyone sees at /admin.
 * Uses a full page navigation after success: this layout renders the login
 * screen itself, so an in-app router push to /admin would not remount it and
 * the dashboard would never appear.
 */
export function AdminLogin() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Login failed.");
      return;
    }
    if (!["SUPER_ADMIN", "ADMIN"].includes(data.user?.role ?? "")) {
      setError("This account does not have administrator access.");
      return;
    }
    toast("success", "Welcome to the admin console.");
    // Full reload: middleware + layout both re-evaluate with the fresh cookie.
    window.location.href = "/admin";
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-muted px-5 py-16">
      <div className="w-full max-w-md">
        <div className="card rounded-lg p-8 sm:p-10">
          <div className="mb-8 flex flex-col items-center gap-5">
            <Logo height={40} />
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-muted px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
              <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden /> Administration Console
            </span>
          </div>

          <form onSubmit={submit} noValidate className="space-y-5">
            <Field label="Admin Email" required>
              <Input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@vlockstudio.in"
              />
            </Field>
            <Field label="Password" required>
              <Input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </Field>
            {error && (
              <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" loading={loading} disabled={loading}>
              {loading ? "Verifying…" : "Sign In to Admin"}
            </Button>
          </form>
        </div>

        <div className="mt-6 rounded-sm border border-line bg-surface px-4 py-3 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-faint">Demo admin accounts</p>
          <p className="mt-1 text-xs text-ink-muted">
            admin@vlockstudio.in · Vlock@2026
            <br />
            ops@vlockstudio.in · Vlock@2026
          </p>
        </div>

        <p className="mt-4 flex items-center justify-center gap-2 text-center text-xs text-ink-faint">
          <Lock className="h-3 w-3" aria-hidden />
          Restricted area — authorized studio personnel only.
        </p>
      </div>
    </div>
  );
}
