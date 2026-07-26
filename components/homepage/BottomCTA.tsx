"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { safeCapture } from "@/lib/posthog-client";

export function BottomCTA() {
  return (
    <section className="relative w-full overflow-hidden py-16 sm:py-24 md:py-32 flex flex-col items-center text-center px-4 border-t border-border">
      {/* Soft gradient background */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[800px] pointer-events-none opacity-40 blur-[100px]"
        style={{
          background: `
            url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://w3.org id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.15'/%3E%3C/svg%3E"),
            radial-gradient(circle at 20% 50%, #fbcfe893 0%, transparent 50%), 
            radial-gradient(circle at 80% 30%, #bfdbfe 0%, transparent 50%), 
            radial-gradient(circle at 60% 80%, #e9d5ff 0%, transparent 50%)
            `
        }}
      />

      <div className="relative z-10 max-w-3xl flex flex-col items-center gap-6 sm:gap-8">
        <h2 className="text-2xl sm:text-4xl md:text-5xl font-bold text-text-darkest tracking-tight">
          Your next job search can feel a<br className="hidden sm:inline" /> lot less overwhelming
        </h2>

        <p className="text-base sm:text-lg text-text-secondary max-w-[600px] px-2">
          Set up your profile, upload your resume, and start finding matches in minutes.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mt-2 sm:mt-4 w-full sm:w-auto px-4">
          <Link href="/login" className="w-full sm:w-auto">
            <Button
              variant="dark"
              size="lg"
              className="w-full sm:w-auto px-6 justify-center"
              onClick={() =>
                safeCapture("homepage_cta_clicked", {
                  cta: "get_started",
                  position: "bottom_cta",
                })
              }
            >
              Get Started
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </Button>
          </Link>
          <Link href="/find-jobs" className="w-full sm:w-auto">
            <Button
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto px-6 justify-center"
              onClick={() =>
                safeCapture("homepage_cta_clicked", {
                  cta: "find_first_match",
                  position: "bottom_cta",
                })
              }
            >
              Find Your First Match
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
