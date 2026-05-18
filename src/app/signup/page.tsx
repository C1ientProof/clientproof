import type { Metadata } from "next";
import { AuthForm } from "@/components/ui/AuthForm";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Create your account — ${BRAND.name}`,
};

export default function SignupPage() {
  return (
    <main className="auth-page">
      <AuthForm mode="signup" />
      <p className="auth-note">
        Demo build — account creation is not wired to Supabase yet.
      </p>
    </main>
  );
}
