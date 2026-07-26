"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { getOAuthUrl } from "@/actions/auth";
import { safeCapture } from "@/lib/posthog-client";
import { Navbar } from "@/components/layout/Navbar";

function LoginForm() {
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");

  const [loadingProvider, setLoadingProvider] = React.useState<"google" | "github" | null>(null);
  const [localErrorMessage, setLocalErrorMessage] = React.useState<string | null>(null);

  const errorMessage = localErrorMessage || (errorParam ? decodeURIComponent(errorParam) : null);

  const handleLogin = async (provider: "google" | "github") => {
    setLoadingProvider(provider);
    setLocalErrorMessage(null);

    try {
      safeCapture("login_initiated", { provider });

      const result = await getOAuthUrl(provider);

      if (!result?.success || !result?.url) {
        const errorMsg = result?.error || `Failed to initiate login with ${provider}`;
        setLocalErrorMessage(errorMsg);
        setLoadingProvider(null);
        safeCapture("login_failed", { provider, error: errorMsg });
      } else {
        window.location.assign(result.url);
      }
    } catch (err: unknown) {
      console.error("[LoginForm] OAuth error:", err);
      const errMsg = err instanceof Error ? err.message : "An unexpected network error occurred while connecting to authentication server.";
      setLocalErrorMessage(errMsg);
      setLoadingProvider(null);
    }
  };

  return (
    <div className="relative w-full max-w-[400px] bg-surface border border-border rounded-2xl p-5 sm:p-8 shadow-md flex flex-col gap-6">
      {/* Brand Logo Header */}
      <div className="flex flex-col items-center text-center gap-2">
        <div className="h-[40px] w-[40px] rounded-[10px] bg-gradient-to-tr from-accent to-accent-dark flex items-center justify-center text-white font-bold text-lg shadow-sm">
          JP
        </div>
        <h1 className="text-[20px] font-bold text-text-primary tracking-tight mt-2">
          Welcome to JobPilot
        </h1>
        <p className="text-xs text-text-secondary">
          Sign in to start your AI-powered job search.
        </p>
      </div>

      {/* Error Alert */}
      {errorMessage && (
        <div className="bg-error/10 border border-error/25 text-error text-xs rounded-md p-3 text-center">
          {errorMessage}
        </div>
      )}

      {/* Auth Buttons */}
      <div className="flex flex-col gap-3 mt-2">
        {/* Google Button */}
        <Button
          type="button"
          variant="secondary"
          className="w-full relative h-[44px] flex items-center justify-center gap-3 border border-border hover:bg-surface-secondary text-text-primary font-medium transition-all duration-200 cursor-pointer active:scale-[0.98]"
          onClick={() => handleLogin("google")}
          disabled={loadingProvider !== null}
        >
          {loadingProvider === "google" ? (
            <svg
              className="animate-spin h-5 w-5 text-text-secondary"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                fill="#EA4335"
              />
            </svg>
          )}
          {loadingProvider === "google" ? "Connecting..." : "Continue with Google"}
        </Button>

        {/* GitHub Button */}
        <Button
          type="button"
          variant="dark"
          className="w-full relative h-[44px] flex items-center justify-center gap-3 bg-text-primary text-white hover:bg-text-primary/95 font-medium transition-all duration-200 cursor-pointer active:scale-[0.98]"
          onClick={() => handleLogin("github")}
          disabled={loadingProvider !== null}
        >
          {loadingProvider === "github" ? (
            <svg
              className="animate-spin h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          ) : (
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12 2C6.477 2 2 6.477 2 12c0 4.42 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.008-.866-.013-1.7-2.782.603-3.369-1.34-3.369-1.34-.454-1.156-1.11-1.464-1.11-1.464-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.831.092-.646.35-1.086.636-1.336-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.137 20.162 22 16.418 22 12c0-5.523-4.477-10-10-10z"
              />
            </svg>
          )}
          {loadingProvider === "github" ? "Connecting..." : "Continue with GitHub"}
        </Button>
      </div>

      {/* Bottom Terms Note */}
      <p className="text-[10px] text-text-muted text-center leading-relaxed">
        By signing in, you agree to our Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 relative py-12">
        {/* Decorative background grid elements */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(124,92,252,0.08),transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,rgba(94,76,255,0.05),transparent_50%)] pointer-events-none" />

        <React.Suspense fallback={
          <div className="relative w-full max-w-[400px] bg-surface border border-border rounded-2xl p-8 shadow-md flex flex-col items-center justify-center min-h-[300px]">
            <div className="animate-spin h-8 w-8 text-accent rounded-full border-4 border-t-transparent border-accent/20" />
          </div>
        }>
          <LoginForm />
        </React.Suspense>
      </main>

    </div>
  );
}
