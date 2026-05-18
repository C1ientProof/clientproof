"use client";

import { useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { TextField } from "./TextField";
import { Button } from "./Button";
import { BRAND } from "@/lib/brand";

type Mode = "login" | "signup";

const COPY: Record<Mode, { title: string; sub: string; cta: string }> = {
  login: {
    title: `Sign in to ${BRAND.name}`,
    sub: "Pick up where you left off with your client reports.",
    cta: "Sign in",
  },
  signup: {
    title: "Create your account",
    sub: "Start turning service activity into client-ready reports.",
    cta: "Create account",
  },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [magicLink, setMagicLink] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const copy = COPY[mode];

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (magicLink) {
      setSentTo(email || "your email");
      return;
    }
    router.push("/dashboard" as Route);
  };

  return (
    <div className="auth-card">
      <div className="auth-card__brand">
        <Link className="brand" href="/" aria-label={`${BRAND.name} home`}>
          <span className="brand-mark">{BRAND.mark}</span>
          <span>{BRAND.name}</span>
        </Link>
      </div>

      <h1>{copy.title}</h1>
      <p className="auth-card__sub">{copy.sub}</p>

      {sentTo ? (
        <div className="auth-sent" role="status">
          A magic sign-in link is on its way to <strong>{sentTo}</strong>.
          Check your inbox to continue.
        </div>
      ) : (
        <form className="auth-form" onSubmit={handleSubmit}>
          {mode === "signup" && !magicLink ? (
            <TextField
              label="Workspace name"
              name="workspace"
              placeholder="Brightline IT"
              autoComplete="organization"
              required
            />
          ) : null}
          <TextField
            label="Work email"
            name="email"
            type="email"
            placeholder="you@company.com"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
          {!magicLink ? (
            <TextField
              label="Password"
              name="password"
              type="password"
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
            />
          ) : null}
          <Button type="submit" size="lg" block>
            {magicLink ? "Send magic link" : copy.cta}
          </Button>
        </form>
      )}

      {!sentTo ? (
        <>
          <div className="auth-divider">or</div>
          <div style={{ textAlign: "center" }}>
            <button
              type="button"
              className="auth-link-button"
              onClick={() => setMagicLink((value) => !value)}
            >
              {magicLink
                ? "Use a password instead"
                : "Email me a magic link instead"}
            </button>
          </div>
        </>
      ) : null}

      <p className="auth-alt">
        {mode === "login" ? (
          <>
            New to {BRAND.name}?{" "}
            <Link href={"/signup" as Route}>Create an account</Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href={"/login" as Route}>Sign in</Link>
          </>
        )}
      </p>
    </div>
  );
}
