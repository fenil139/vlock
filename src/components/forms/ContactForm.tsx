"use client";

import { FormFooter, Field, Input, Textarea, Select, useFormState } from "./BaseForm";

const PROJECT_TYPES = [
  "Residential — New Construction",
  "Residential — Interiors",
  "Commercial — Office",
  "Commercial — Retail",
  "Hospitality",
  "Renovation",
  "Other",
];

export function ContactForm() {
  const { values, errors, state, set, fail, succeed, failGeneric } = useFormState({
    name: "",
    email: "",
    phone: "",
    projectType: "",
    message: "",
    budget: "",
    timeline: "",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (values.name.trim().length < 2) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errs.email = "Please enter a valid email.";
    if (values.message.trim().length < 10) errs.message = "Please tell us a little more (at least 10 characters).";
    if (Object.keys(errs).length) return fail(errs);

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) {
      succeed("Message sent — the studio will reply shortly.");
    } else {
      const d = await res.json().catch(() => ({}));
      failGeneric(d.error ?? "Something went wrong. Please try again.");
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Name" required error={errors.name}>
          <Input value={values.name} onChange={(e) => set("name", e.target.value)} placeholder="Your full name" />
        </Field>
        <Field label="Email" required error={errors.email}>
          <Input type="email" value={values.email} onChange={(e) => set("email", e.target.value)} placeholder="you@example.com" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Phone" error={errors.phone}>
          <Input value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91" />
        </Field>
        <Field label="Project Type" error={errors.projectType}>
          <Select value={values.projectType} onChange={(e) => set("projectType", e.target.value)}>
            <option value="">Select a type</option>
            {PROJECT_TYPES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Budget Range" error={errors.budget}>
          <Input value={values.budget} onChange={(e) => set("budget", e.target.value)} placeholder="e.g. ₹80 L – ₹1.2 Cr" />
        </Field>
        <Field label="Timeline" error={errors.timeline}>
          <Input value={values.timeline} onChange={(e) => set("timeline", e.target.value)} placeholder="e.g. within 6 months" />
        </Field>
      </div>
      <Field label="Message" required error={errors.message}>
        <Textarea value={values.message} onChange={(e) => set("message", e.target.value)} placeholder="Tell us about your project…" />
      </Field>
      <FormFooter state={state} submitLabel="Send Message" />
    </form>
  );
}
