"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import type { Route } from "next";
import { TextField } from "./TextField";
import { Button } from "./Button";
import {
  authFormAction,
  INITIAL_AUTH_ACTION_STATE,
} from "@/app/auth/actions";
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

export function AuthForm({
  mode,
  nextPath = "/dashboard",
  message,
}: {
  mode: Mode;
  nextPath?: string;
  message?: string;
}) {
  const [magicLink, setMagicLink] = useState(false);
  const [email, setEmail] = useState("");
  const [state, formAction, isPending] = useActionState(
    authFormAction,
    INITIAL_AUTH_ACTION_STATE,
  );
  const copy = COPY[mode];
  const sentTo =
    state.status === "magic-link-sent" || state.status === "confirmation-sent"
      ? state.email
      : null;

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

      {message ? (
        <div className="auth-alert" role="status">
          {message}
        </div>
      ) : null}

      {sentTo ? (
        <div className="auth-sent" role="status">
          {state.message} <strong>{sentTo}</strong>
        </div>
      ) : (
        <form className="auth-form" action={formAction}>
          <input type="hidden" name="mode" value={mode} />
          <input
            type="hidden"
            name="intent"
            value={magicLink ? "magic-link" : "password"}
          />
          <input type="hidden" name="next" value={nextPath} />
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
          {state.status === "error" && state.message ? (
            <div className="auth-error" role="alert">
              {state.message}
            </div>
          ) : null}
          <Button type="submit" size="lg" block disabled={isPending}>
            {isPending
              ? "Working..."
              : magicLink
                ? "Send magic link"
                : copy.cta}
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
