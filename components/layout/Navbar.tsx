"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import posthog from "posthog-js";
import { LayoutDashboard, Search, User } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  // Check if we are on a protected app page (i.e. user is logged in)
  const isAuthedPage =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/find-jobs") ||
    pathname.startsWith("/profile");

  return (
    <header className="h-[64px] w-full bg-surface px-6 flex items-center justify-between border-b border-border">
      {/* Logo */}
      <Link href={isAuthedPage ? "/dashboard" : "/"} className="flex items-center gap-2">
        <div className="h-9 w-9 bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center rounded-[10px] shadow-sm">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5 text-white transform -rotate-12"
          >
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </div>
        <span className="text-[19px] font-bold text-text-darkest font-sans tracking-tight">
          JobPilot
        </span>
      </Link>

      {/* Navigation */}
      <nav className="flex items-center gap-8">
        <Link
          href="/dashboard"
          className={`flex items-center gap-2 text-sm font-medium transition-colors ${
            pathname.startsWith("/dashboard")
              ? "text-accent"
              : "text-[#4A5565] hover:text-accent"
          }`}
        >
          <LayoutDashboard className="h-4 w-4" />
          Dashboard
        </Link>
        <Link
          href="/find-jobs"
          className={`flex items-center gap-2 text-sm font-medium transition-colors ${
            pathname.startsWith("/find-jobs")
              ? "text-accent"
              : "text-[#4A5565] hover:text-accent"
          }`}
        >
          <Search className="h-4 w-4" />
          Find Jobs
        </Link>
        <Link
          href="/profile"
          className={`flex items-center gap-2 text-sm font-medium transition-colors ${
            pathname.startsWith("/profile")
              ? "text-accent"
              : "text-[#4A5565] hover:text-accent"
          }`}
        >
          <User className="h-4 w-4" />
          Profile
        </Link>
      </nav>

      {/* CTA (Only show if not logged in / not on app pages) */}
      <div>
        {!isAuthedPage ? (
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
        ) : (
          <div className="w-[100px]" /> // spacer to maintain navbar alignment
        )}
      </div>
    </header>
  );
}

