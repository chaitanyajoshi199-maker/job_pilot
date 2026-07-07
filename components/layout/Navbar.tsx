"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import posthog from "posthog-js";

export function Navbar() {
  return (
    <header className="h-[64px] w-full bg-surface px-6 flex items-center justify-between border-b border-border">
      {/* Logo */}
      <Link href="/" className="flex items-center gap-2">
        <Image src="/logo.png" alt="JobPilot Logo" width={120} height={32} />
      </Link>

      {/* Navigation */}
      <nav className="flex items-center gap-8">
        <Link href="/dashboard" className="text-sm font-medium text-text-dark hover:text-accent transition-colors">
          Dashboard
        </Link>
        <Link href="/find-jobs" className="text-sm font-medium text-text-dark hover:text-accent transition-colors">
          Find Jobs
        </Link>
        <Link href="/profile" className="text-sm font-medium text-text-dark hover:text-accent transition-colors">
          Profile
        </Link>
      </nav>

      {/* CTA */}
      <Link href="/login">
        <Button
          variant="dark"
          onClick={() =>
            posthog.capture("homepage_cta_clicked", {
              cta: "start_for_free",
              position: "navbar",
            })
          }
        >
          Start for free
        </Button>
      </Link>
    </header>
  );
}
