import type { Metadata } from "next";
import { AuthCard } from "@/components/dashboard/auth-card";
import { LoginForm } from "@/components/dashboard/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: PageProps<"/dashboard/login">) {
  const { reset, error } = await searchParams;
  return (
    <AuthCard
      title="Dashboard sign in"
      description={
        error === "forbidden"
          ? "This account does not have dashboard access."
          : reset
            ? "Password updated. Sign in with your new password."
            : "Sign in to manage the clinic website."
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
