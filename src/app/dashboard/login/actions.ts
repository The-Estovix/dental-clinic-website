"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { emailSchema, loginSchema, newPasswordSchema } from "@/lib/auth-schema";
import { checkAdmin } from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  message?: string;
};

export async function login(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { error: "Enter your email and password." };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  // One message for every failure so the form never reveals which emails exist.
  if (error) return { error: "Incorrect email or password." };

  // A valid account that is not an admin gets no session at all.
  if (!(await checkAdmin()).ok) {
    await supabase.auth.signOut();
    return { error: "This account does not have dashboard access." };
  }

  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/dashboard/login");
}

/**
 * Where the reset link points. In production only the configured site URL is trusted,
 * because the Host header can be set by the caller. Without it we return null and send nothing.
 */
async function siteOrigin() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NODE_ENV === "production") return null;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

export async function requestPasswordReset(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = emailSchema.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { fieldErrors: { email: "Enter a valid email address." } };
  }

  const origin = await siteOrigin();
  if (origin) {
    const supabase = await createClient();
    const redirectTo = `${origin}/auth/callback?next=/dashboard/reset-password`;
    await supabase.auth.resetPasswordForEmail(parsed.data, { redirectTo });
  } else {
    console.error("Password reset not sent: NEXT_PUBLIC_SITE_URL is not set.");
    // This depends on server configuration, not on the email, so it leaks nothing about accounts.
    // Saying a link is on its way here would leave the owner waiting for an email that never comes.
    return {
      error:
        "Password reset emails are not set up on this site yet. Please contact your website support.",
    };
  }

  // Same answer whether or not the account exists.
  return {
    message:
      "If an account exists for that email, a reset link is on its way. It expires in one hour.",
  };
}

export async function updatePassword(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = newPasswordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      fieldErrors[String(issue.path[0])] ??= issue.message;
    }
    return { fieldErrors };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    return { error: "This reset link has expired. Request a new one." };
  }

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) return { error: "Could not update the password. Try again." };

  await supabase.auth.signOut();
  redirect("/dashboard/login?reset=1");
}
