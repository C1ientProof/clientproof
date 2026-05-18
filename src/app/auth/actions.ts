"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Route } from "next";
import { z } from "zod";
import { getAppUrl } from "@/lib/env";
import { getSafeRedirectPath } from "@/lib/auth/routing";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthActionStatus =
  | "idle"
  | "error"
  | "magic-link-sent"
  | "confirmation-sent";

export type AuthActionState = {
  status: AuthActionStatus;
  message: string | null;
  email: string | null;
};

export const INITIAL_AUTH_ACTION_STATE: AuthActionState = {
  status: "idle",
  message: null,
  email: null,
};

const authFormSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid work email."),
  password: z.string().min(8, "Use at least 8 characters.").optional(),
  workspace: z.string().trim().optional(),
  mode: z.enum(["login", "signup"]),
  intent: z.enum(["password", "magic-link"]),
  next: z.string().optional(),
});

function stringValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : undefined;
}

function formDataToAuthInput(formData: FormData) {
  return {
    email: stringValue(formData, "email"),
    password: stringValue(formData, "password"),
    workspace: stringValue(formData, "workspace"),
    mode: stringValue(formData, "mode"),
    intent: stringValue(formData, "intent"),
    next: stringValue(formData, "next"),
  };
}

function actionError(message: string, email?: string): AuthActionState {
  return {
    status: "error",
    message,
    email: email ?? null,
  };
}

function redirectUrlFor(nextPath: string) {
  const redirectUrl = new URL("/auth/confirm", getAppUrl());
  redirectUrl.searchParams.set("next", nextPath);
  return redirectUrl.toString();
}

export async function authFormAction(
  _previousState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = authFormSchema.safeParse(formDataToAuthInput(formData));

  if (!parsed.success) {
    return actionError(parsed.error.issues[0]?.message ?? "Check your details.");
  }

  const { email, password, workspace, mode, intent } = parsed.data;
  const nextPath = getSafeRedirectPath(parsed.data.next);
  const supabase = await createSupabaseServerClient();

  if (intent === "magic-link") {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: redirectUrlFor(nextPath),
        shouldCreateUser: mode === "signup",
      },
    });

    if (error) {
      return actionError(
        "Could not send a sign-in link. Check the email and try again.",
        email,
      );
    }

    return {
      status: "magic-link-sent",
      message: "Check your inbox for a secure sign-in link.",
      email,
    };
  }

  if (!password) {
    return actionError("Enter your password.", email);
  }

  if (mode === "login") {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return actionError("Could not sign in. Check your email and password.", email);
    }

    revalidatePath("/", "layout");
    redirect(nextPath as Route);
  }

  if (!workspace || workspace.length < 2) {
    return actionError("Enter a workspace name.", email);
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: redirectUrlFor(nextPath),
      data: {
        workspace_name: workspace,
      },
    },
  });

  if (error) {
    return actionError("Could not create this account. Try again.", email);
  }

  if (!data.session) {
    return {
      status: "confirmation-sent",
      message: "Check your inbox to confirm your account.",
      email,
    };
  }

  revalidatePath("/", "layout");
  redirect(nextPath as Route);
}
