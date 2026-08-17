"use client";

import Link from "next/link";
import { useToast } from "@/components/ui/Toast";
import { Field, Input } from "./BaseForm";
import { Button } from "@/components/ui/Button";
import { useState } from "react";
import { Logo } from "@/components/Logo";

/**
 * Public self-service sign-up. Creates a CLIENT account (role enforced
 * server-side) and signs the user in, landing them on their dashboard.
 */
export function SignUpForm() {
  const { toast } = useToast();
  const [values, setValues] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
    password: "",
    confirm: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof values, v: string) => setValues((s) => ({ ...s, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (values.name.trim().length < 2) errs.name = "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errs.email = "Please enter a valid email.";
    if (values.password.length < 8) errs.password = "Password must be at least 8 characters.";
    if (values.confirm !== values.password) errs.confirm = "Passwords do not match.";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        company: values.company.trim(),
        password: values.password,
      }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) {
      setErrors({ form: data.error ?? "Could not create your account. Please try again." });
      return;
    }
    toast("success", `Welcome to VLOCK STUDIO, ${data.user?.name?.split(" ")[0] ?? ""}!`);
    window.location.href = data.redirect ?? "/dashboard";
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="card rounded-lg p-8 sm:p-10">
        <div className="mb-8 flex justify-center">
          <Logo height={40} />
        </div>
        <h1 className="serif-display text-center text-3xl text-ink">Create Your Account</h1>
        <p className="mt-2 text-center text-sm text-ink-muted">
          Sign up to follow your project timeline, documents and invoices.
        </p>

        <form onSubmit={submit} noValidate className="mt-8 space-y-5">
          <Field label="Full Name" required error={errors.name}>
            <Input value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" autoComplete="name" />
          </Field>
          <Field label="Email" required error={errors.email}>
            <Input type="email" value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" autoComplete="email" />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Phone" error={errors.phone}>
              <Input value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91" autoComplete="tel" />
            </Field>
            <Field label="Company" error={errors.company}>
              <Input value={values.company} onChange={(e) => set("company", e.target.value)} placeholder="Company (optional)" />
            </Field>
          </div>
          <Field label="Password" required error={errors.password} hint="At least 8 characters.">
            <Input type="password" value={values.password} onChange={(e) => set("password", e.target.value)} placeholder="••••••••" autoComplete="new-password" />
          </Field>
          <Field label="Confirm Password" required error={errors.confirm}>
            <Input type="password" value={values.confirm} onChange={(e) => set("confirm", e.target.value)} placeholder="••••••••" autoComplete="new-password" />
          </Field>
          {errors.form && (
            <p role="alert" className="rounded-sm border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger">
              {errors.form}
            </p>
          )}
          <Button type="submit" className="w-full" loading={loading} disabled={loading}>
            {loading ? "Creating account…" : "Create Account"}
          </Button>
        </form>

        <div className="mt-6 border-t border-line-soft pt-5 text-center">
          <p className="text-sm text-ink-muted">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-accent transition-colors hover:text-ink">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
