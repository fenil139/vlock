"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea, Select } from "@/components/ui/Field";
import { CheckCircle2 } from "lucide-react";

export type FormState = "idle" | "loading" | "error" | "success";

/**
 * Shared form shell: loading / error / success states, field-level error map.
 */
export function useFormState<T extends Record<string, unknown>>(fields: T) {
  const [values, setValues] = useState(fields);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<FormState>("idle");
  const { toast } = useToast();

  const set = <K extends keyof T>(key: K, value: T[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const fail = (errs: Record<string, string>) => {
    setErrors(errs);
    setState("error");
  };

  const succeed = (message: string) => {
    setState("success");
    toast("success", message);
  };

  const failGeneric = (message: string) => {
    setState("error");
    toast("error", message);
  };

  return { values, errors, state, set, setErrors, fail, succeed, failGeneric, setState };
}

export function FormFooter({
  state,
  submitLabel,
  submittingLabel = "Submitting…",
}: {
  state: FormState;
  submitLabel: string;
  submittingLabel?: string;
}) {
  if (state === "success") {
    return (
      <div className="flex items-center gap-2 rounded-sm border border-ok/30 bg-ok-soft px-4 py-3 text-sm text-ink" role="status">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-ok" aria-hidden />
        Thank you — your message has been received. We will be in touch shortly.
      </div>
    );
  }
  return (
    <Button type="submit" loading={state === "loading"} disabled={state === "loading"}>
      {state === "loading" ? submittingLabel : submitLabel}
    </Button>
  );
}

export { Field, Input, Textarea, Select };
