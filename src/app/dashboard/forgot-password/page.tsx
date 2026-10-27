import type { Metadata } from "next";
import { AuthCard } from "@/components/dashboard/auth-card";
import { ForgotPasswordForm } from "@/components/dashboard/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset password",
  robots: { index: false, follow: false },
};

export default async function ForgotPasswordPage({
  searchParams,
}: PageProps<"/dashboard/forgot-password">) {
  const { expired } = await searchParams;
  return (
    <AuthCard
      title="Reset your password"
      description={
        expired
          ? "That link has expired or was already used. Request a new one."
          : "Enter your email and we will send you a reset link."
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
