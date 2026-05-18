import type { Metadata } from "next";
import { AuthForm } from "@/components/ui/AuthForm";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Sign in — ${BRAND.name}`,
};

export default function LoginPage() {
  return (
    <main className="auth-page">
      <AuthForm mode="login" />
      <p className="auth-note">
        Demo build — sign-in is not wired to Supabase yet.
      </p>
    </main>
  );
}
