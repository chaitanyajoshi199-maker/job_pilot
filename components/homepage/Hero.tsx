"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { safeCapture } from "@/lib/posthog-client";

export function Hero() {
  return (
    <section className="relative w-full overflow-hidden pt-12 sm:pt-20 md:pt-24 pb-12 sm:pb-16 flex flex-col items-center text-center px-4">

      <div className="relative z-10 w-full flex flex-col items-center gap-4 sm:gap-6">
        {/* Soft multi-colored pastel mesh gradient */}
        <div
          className="absolute inset-0 -z-10 overflow-hidden pointer-events-none opacity-80 blur-[80px]"
          style={{
            background: `
            url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://w3.org id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.15'/%3E%3C/svg%3E"),
            radial-gradient(circle at 20% 50%, #fbcfe893 0%, transparent 50%), 
            radial-gradient(circle at 80% 30%, #bfdbfe 0%, transparent 50%), 
            radial-gradient(circle at 60% 80%, #e9d5ff 0%, transparent 50%)
            `
          }}
        />
        <h1 className="text-3xl sm:text-4xl md:text-[56px] leading-[1.15] md:leading-[1.1] font-bold text-text-darkest tracking-tight max-w-4xl">
          Job hunting is hard.<br className="hidden sm:inline" />
          Your tools shouldn&apos;t be.
        </h1>

        <p className="text-base sm:text-lg text-text-secondary max-w-[600px] px-2">
          Stop applying blind. JobPilot finds the jobs, researches the companies, and gives you everything you need to stand out.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mt-2 w-full sm:w-auto px-4">
          <Link href="/login" className="w-full sm:w-auto">
            <Button
              variant="dark"
              size="lg"
              className="w-full sm:w-auto px-6 justify-center"
              onClick={() =>
                safeCapture("homepage_cta_clicked", {
                  cta: "get_started",
                  position: "hero",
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
                  position: "hero",
                })
              }
            >
              Find Your First Match
            </Button>
          </Link>
        </div>
      </div>

      <div className="relative z-10 w-full max-w-[1000px] mt-8 sm:mt-16 rounded-xl sm:rounded-2xl border border-border bg-surface p-1 sm:p-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        {/* Browser mockup header */}
        <div className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 border-b border-border bg-surface-secondary">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#E5E7EB]" />
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#E5E7EB]" />
            <div className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#E5E7EB]" />
          </div>
        </div>
        <Image
          src="/images/dashboard-demo.png"
          alt="Dashboard Preview"
          width={2000}
          height={1000}
          className="w-full h-auto object-cover rounded-b-lg sm:rounded-b-xl"
        />
      </div>
    </section>
  );
}
