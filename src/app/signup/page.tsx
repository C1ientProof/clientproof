import type { Metadata } from "next";
import { AuthForm } from "@/components/ui/AuthForm";
import { getSafeRedirectPath } from "@/lib/auth/routing";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `Create your account — ${BRAND.name}`,
};

type SignupPageProps = {
  searchParams: Promise<{
    next?: string;
  }>;
};

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const params = await searchParams;

  return (
    <main className="auth-page">
      <AuthForm mode="signup" nextPath={getSafeRedirectPath(params.next)} />
      <p className="auth-note">
        Launch with one workspace, one report flow, and one paid upgrade path.
      </p>
    </main>
  );
}
