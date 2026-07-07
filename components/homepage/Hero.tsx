"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import posthog from "posthog-js";

export function Hero() {
  return (
    <section className="relative w-full overflow-hidden pt-24 pb-16 flex flex-col items-center text-center px-4">

      <div className="relative z-10 w-full flex flex-col items-center gap-6">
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
        <h1 className="text-[56px] leading-[1.1] font-bold text-text-darkest tracking-tight">
          Job hunting is hard.<br />
          Your tools shouldn&apos;t be.
        </h1>

        <p className="text-lg text-text-secondary max-w-[600px]">
          Stop applying blind. JobPilot finds the jobs, researches the companies, and gives you everything you need to stand out.
        </p>

        <div className="flex items-center gap-4 mt-2">
          <Link href="/login">
            <Button
              variant="dark"
              size="lg"
              className="px-6"
              onClick={() =>
                posthog.capture("homepage_cta_clicked", {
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
          <Link href="/find-jobs">
            <Button
              variant="secondary"
              size="lg"
              className="px-6"
              onClick={() =>
                posthog.capture("homepage_cta_clicked", {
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

      <div className="relative z-10 w-full max-w-[1000px] mt-16 rounded-2xl border border-border bg-surface p-2 shadow-[0_8px_30px_rgb(0,0,0,0.04)] overflow-hidden">
        {/* Browser mockup header */}
        <div className="flex items-center gap-2 px-4 py-3 border-b border-border bg-surface-secondary">
          {/* <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-[#E5E7EB]" />
            <div className="w-3 h-3 rounded-full bg-[#E5E7EB]" />
            <div className="w-3 h-3 rounded-full bg-[#E5E7EB]" />
          </div> */}
          {/* <div className="mx-auto bg-surface border border-border rounded-md px-32 py-1 text-xs text-text-muted flex items-center gap-2">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            jobpilot.ai/dashboard
          </div> */}
        </div>
        <Image
          src="/images/dashboard-demo.png"
          alt="Dashboard Preview"
          width={2000}
          height={1000}
          className="w-full h-auto object-cover rounded-b-xl"
        />
      </div>
    </section>
  );
}
