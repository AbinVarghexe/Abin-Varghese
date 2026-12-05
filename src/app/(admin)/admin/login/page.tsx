"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { createClient } from "@/utils/supabase/client";
import { Suspense, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import {
  RiArrowLeftLine,
  RiErrorWarningLine,
  RiShieldKeyholeLine,
} from "@remixicon/react";
import { SocialButton } from "@/components/base/social-button/social-button";
import { Chip } from "@/components/base/badges/chip";
import { Spinner } from "@/components/base/spinner/spinner";

const GradientASCII = dynamic(() => import("@/components/ui/GradientASCII"), {
  ssr: false,
});

const STEPS = [
  {
    num: "1",
    title: "Authenticate",
    copy: "Sign in with your authorized account",
    active: true,
  },
  {
    num: "2",
    title: "Edit content",
    copy: "Update hero, projects, bio & tools",
    active: false,
  },
  {
    num: "3",
    title: "Publish live",
    copy: "Sync changes to your portfolio",
    active: false,
  },
] as const;

const emptySubscribe = () => () => {};

function LoginForm() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");
  const [loading, setLoading] = useState<"github" | "google" | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const mounted = useSyncExternalStore(emptySubscribe, () => true, () => false);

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
    <div className="relative z-10 grid w-full max-w-[980px] grid-cols-1 overflow-hidden rounded-[28px] bg-white p-2.5 shadow-[0_32px_80px_-20px_rgba(0,0,0,0.55)] md:grid-cols-[1.08fr_1fr] md:p-3">
      {/* Left: Royal-blue React Bits GradientASCII shader showcase panel */}
      <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-[22px] bg-[#0a1461] p-6 text-white sm:p-8 md:min-h-[560px]">
        <div aria-hidden className="pointer-events-none absolute inset-0 z-0">
          {mounted ? (
            <GradientASCII
              colors={["#09135c", "#0020d7", "#2563eb", "#5cc2ff"]}
              shape="rise"
              cellSize={18}
              density={0}
              glyphOpacity={0}
              gradientOpacity={1}
              glow={0}
              softness={0.85}
              flow={1.1}
              grain={0.04}
              clickEffect="wave"
            />
          ) : null}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(9,19,92,0.25) 0%, rgba(9,19,92,0.08) 50%, rgba(9,19,92,0.35) 100%)",
            }}
          />
        </div>

        {/* Top brand mark */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Image
              src="/Logo.svg"
              alt=""
              width={28}
              height={24}
              className="h-6 w-auto brightness-0 invert"
            />
            <span className="text-sm font-semibold tracking-tight text-white">
              abin.studio
            </span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-white/25"
          >
            <RiArrowLeftLine className="size-3.5" aria-hidden />
            Site
          </Link>
        </div>

        {/* Middle hero copy + 3 step cards */}
        <div className="relative z-10 mt-10 flex flex-col gap-6 md:mt-auto">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-xs font-medium text-white backdrop-blur-md">
              <RiShieldKeyholeLine className="size-3.5" aria-hidden />
              Portfolio Command Deck
            </span>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight !text-white sm:text-4xl">
              Control your Studio
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/80">
              Manage your homepage, case studies, toolbox, and AI assistant from one workspace.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {STEPS.map((step) => (
              <div
                key={step.num}
                className={
                  step.active
                    ? "flex flex-col justify-between gap-4 rounded-2xl bg-white p-3.5 text-neutral-950 shadow-lg"
                    : "flex flex-col justify-between gap-4 rounded-2xl border border-white/20 bg-white/12 p-3.5 text-white backdrop-blur-md"
                }
              >
                <span
                  className={
                    step.active
                      ? "flex size-6 items-center justify-center rounded-full bg-[#0020d7] text-xs font-semibold text-white"
                      : "flex size-6 items-center justify-center rounded-full bg-white/20 text-xs font-semibold text-white"
                  }
                >
                  {step.num}
                </span>
                <div>
                  <p className="text-xs font-semibold leading-snug">{step.title}</p>
                  <p
                    className={
                      step.active
                        ? "mt-0.5 text-[11px] leading-snug text-neutral-500"
                        : "mt-0.5 text-[11px] leading-snug text-white/75"
                    }
                  >
                    {step.copy}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right: Clean white auth form */}
      <div className="flex flex-col justify-center px-6 py-8 sm:px-8 md:px-10">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-7 text-center">
            <h1 className="text-title-1-semibold text-text-primary">Welcome back</h1>
            <p className="mt-1.5 text-body-regular text-text-secondary">
              Sign in with an authorized account to manage the portfolio.
            </p>
          </div>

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

          <div className="mt-8 flex items-center justify-between border-t border-separator-border pt-6">
            <Chip variant="caption" color="lime">
              Systems Online
            </Chip>
            <span className="text-caption-1-regular text-text-tertiary">
              Authorized OAuth only
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#161618] p-4 font-sans sm:p-6">
      <Suspense
        fallback={
          <div className="flex h-[560px] w-full max-w-[980px] items-center justify-center rounded-[28px] border border-border-default bg-background-primary-default p-8 shadow-2xl">
            <Spinner size="lg" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}
