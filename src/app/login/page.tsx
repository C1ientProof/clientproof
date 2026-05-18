import type { Metadata } from "next";
import { AuthForm } from "@/components/ui/AuthForm";
import { getSafeRedirectPath } from "@/lib/auth/routing";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Sign in — ${BRAND.name}`,
};

type LoginPageProps = {
  searchParams: Promise<{
    next?: string;
    message?: string;
  }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;

  return (
    <main className="auth-page">
      <AuthForm
        mode="login"
        nextPath={getSafeRedirectPath(params.next)}
        message={params.message}
      />
      <p className="auth-note">
        Secure access for your QBR workspace.
      </p>
    </main>
  );
}
