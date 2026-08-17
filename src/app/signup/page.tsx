import type { Metadata } from "next";
import { SignUpForm } from "@/components/forms/SignUpForm";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Create a VLOCK STUDIO client account to follow your project timeline, documents and invoices.",
  robots: { index: false, follow: false },
};

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-5 py-24">
      <SignUpForm />
    </main>
  );
}
