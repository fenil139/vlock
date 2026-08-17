"use client";

import { FormFooter, Field, Input, Textarea, Select, useFormState } from "./BaseForm";

const PROJECT_TYPES = [
  "Residential — New Construction",
  "Residential — Interiors",
  "Commercial — Office",
  "Commercial — Retail",
  "Hospitality",
  "Renovation",
  "Turnkey Construction",
  "Other",
];

export function EstimateForm() {
  const { values, errors, state, set, fail, succeed, failGeneric } = useFormState({
    name: "",
    email: "",
    phone: "",
    projectType: "",
    location: "",
    propertySize: "",
    budget: "",
    timeline: "",
    requirements: "",
  });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (values.name.trim().length < 2) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errs.email = "Please enter a valid email.";
    if (values.requirements.trim().length < 10) errs.requirements = "Please outline your requirements.";
    if (Object.keys(errs).length) return fail(errs);

    const res = await fetch("/api/estimate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    if (res.ok) {
      succeed("Estimate request received — our team will contact you within one business day.");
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
        <Field label="Project Location" error={errors.location}>
          <Input value={values.location} onChange={(e) => set("location", e.target.value)} placeholder="City / area" />
        </Field>
        <Field label="Property Size" error={errors.propertySize}>
          <Input value={values.propertySize} onChange={(e) => set("propertySize", e.target.value)} placeholder="e.g. 4,000 sq.ft" />
        </Field>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Budget Range" error={errors.budget}>
          <Input value={values.budget} onChange={(e) => set("budget", e.target.value)} placeholder="e.g. ₹1 Cr – ₹1.5 Cr" />
        </Field>
        <Field label="Timeline" error={errors.timeline}>
          <Input value={values.timeline} onChange={(e) => set("timeline", e.target.value)} placeholder="e.g. start within 3 months" />
        </Field>
      </div>
      <Field label="Requirements" required error={errors.requirements}>
        <Textarea
          value={values.requirements}
          onChange={(e) => set("requirements", e.target.value)}
          placeholder="Describe scope: rooms, finishes, services, site conditions…"
        />
      </Field>
      <FormFooter state={state} submitLabel="Request Estimate" />
    </form>
  );
}
