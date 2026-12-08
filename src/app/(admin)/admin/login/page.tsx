"use client";

import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/utils/supabase/client";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { RiArrowLeftLine, RiErrorWarningLine } from "@remixicon/react";
import { SocialButton } from "@/components/base/social-button/social-button";
import { Spinner } from "@/components/base/spinner/spinner";

function LoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const [loading, setLoading] = useState<"github" | "google" | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSignIn = async (provider: "github" | "google") => {
    setLoading(provider);
    setAuthError(null);
    const supabase = createClient();

    const { error: signInError } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/admin`,
      },
    });

    if (signInError) {
      setAuthError(signInError.message);
      setLoading(null);
    }
  };

  return (
    <div className="w-full max-w-md rounded-3xl border border-border-default bg-background-primary-default p-6 sm:p-10">
        <div>
          <div className="mb-8 flex items-center justify-between gap-4">
            <Image src="/Logo.svg" alt="" width={32} height={28} className="h-7 w-auto" />
            <Link
              href="/"
              className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border-default px-4 text-body-medium text-text-primary hover:border-accent-500 hover:text-accent-500"
            >
              <RiArrowLeftLine className="size-4" aria-hidden />
              Back to site
            </Link>
          </div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-tertiary">Admin</p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight text-text-primary">
            Welcome <span className="text-accent-500">back</span>
          </h1>
          <p className="mb-8 mt-2 text-body-regular text-text-secondary">
            Sign in with an authorized account to manage the portfolio.
          </p>

          {(error === "AccessDenied" || error === "unauthorized" || authError) && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-status-rose-text/20 bg-status-rose-background p-4 text-status-rose-text">
              <RiErrorWarningLine className="mt-0.5 size-5 shrink-0" aria-hidden />
              <div className="flex flex-col">
                <span className="text-body-semibold">Access Denied</span>
                <span className="mt-0.5 text-caption-1-regular">
                  {authError ?? "This account is not authorized to access the admin panel."}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <SocialButton
              brand="github"
              appearance="white"
              fullWidth
              disabled={!!loading}
              onClick={() => void handleSignIn("github")}
            >
              {loading === "github" ? "Authenticating with GitHub..." : "Continue with GitHub"}
            </SocialButton>

            <div className="flex items-center gap-3 py-1">
              <span className="h-px flex-1 bg-separator-border" />
              <span className="text-caption-1-regular text-text-tertiary">Or</span>
              <span className="h-px flex-1 bg-separator-border" />
            </div>

            <SocialButton
              brand="google"
              appearance="white"
              fullWidth
              disabled={!!loading}
              onClick={() => void handleSignIn("google")}
            >
              {loading === "google" ? "Authenticating with Google..." : "Continue with Google"}
            </SocialButton>
          </div>

          <p className="mt-8 border-t border-separator-border pt-5 text-caption-1-regular text-text-tertiary">
            Authorized accounts only.
          </p>
        </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4 font-sans sm:p-6">
      <Suspense
        fallback={
          <div className="flex h-[480px] w-full max-w-md items-center justify-center rounded-3xl border border-border-default bg-background-primary-default">
            <Spinner size="lg" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
