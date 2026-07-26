"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { safeCapture } from "@/lib/posthog-client";
import { LayoutDashboard, Search, User as UserIcon, Menu, X, LogOut, Loader2 } from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { insforge } from "@/lib/insforge-client";

export function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  // Check if we are on a protected app page (i.e. user is logged in)
  const isAuthedPage =
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/find-jobs") ||
    pathname.startsWith("/profile");

  const isUserAuthed = isAuthedPage || isAuthenticated;

  useEffect(() => {
    let isMounted = true;
    insforge.auth.getCurrentUser().then(({ data }) => {
      if (isMounted && data?.user) {
        setIsAuthenticated(true);
      }
    }).catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [pathname]);

  const closeMobileMenu = () => setIsMobileMenuOpen(false);

  const handleSignOut = async () => {
    try {
      setIsSigningOut(true);
      closeMobileMenu();
      safeCapture("user_signed_out_clicked");
    } catch (e) {
      console.error("Client sign out error:", e);
    } finally {
      await signOutAction();
    }
  };

  return (
    <header className="relative h-[64px] w-full bg-surface px-4 sm:px-6 flex items-center justify-between border-b border-border z-50">
      {/* Logo */}
      <Link
        href={isUserAuthed ? "/dashboard" : "/"}
        className="flex items-center gap-2"
        onClick={closeMobileMenu}
      >
        <div className="h-9 w-9 bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center rounded-[10px] shadow-sm shrink-0">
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

      {/* Desktop Navigation Links */}
      {isUserAuthed && (
        <nav className="hidden md:flex items-center gap-8">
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
            <UserIcon className="h-4 w-4" />
            Profile
          </Link>
        </nav>
      )}

      {/* Right side CTA / Sign Out (Desktop) & Hamburger (Mobile) */}
      <div className="flex items-center gap-3">
        {isUserAuthed ? (
          <Button
            variant="secondary"
            disabled={isSigningOut}
            onClick={handleSignOut}
            className="hidden sm:flex items-center gap-2 text-sm font-medium border border-border text-[#4A5565] hover:text-error hover:bg-error/5 hover:border-error/25 transition-colors"
          >
            {isSigningOut ? (
              <Loader2 className="h-4 w-4 animate-spin text-text-muted" />
            ) : (
              <LogOut className="h-4 w-4" />
            )}
            Log Out
          </Button>
        ) : (
          <Link href="/login" className="hidden sm:block">
            <Button
              variant="dark"
              onClick={() =>
                safeCapture("homepage_cta_clicked", {
                  cta: "start_for_free",
                  position: "navbar",
                })
              }
            >
              Start for free
            </Button>
          </Link>
        )}

        {/* Mobile Hamburger Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsMobileMenuOpen((prev) => !prev);
          }}
          className="md:hidden p-2 text-text-secondary hover:text-text-primary hover:bg-surface-secondary rounded-lg transition-colors focus:outline-none cursor-pointer select-none touch-manipulation z-50"
          aria-label="Toggle Navigation Menu"
        >
          {isMobileMenuOpen ? (
            <X className="h-6 w-6 pointer-events-none" />
          ) : (
            <Menu className="h-6 w-6 pointer-events-none" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="absolute top-[64px] left-0 right-0 bg-surface border-b border-border shadow-lg p-5 flex flex-col gap-4 md:hidden z-50">
          <nav className="flex flex-col gap-2">
            <Link
              href="/dashboard"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                pathname.startsWith("/dashboard")
                  ? "bg-accent-muted text-accent"
                  : "text-[#4A5565] hover:bg-surface-secondary hover:text-accent"
              }`}
            >
              <LayoutDashboard className="h-4 w-4" />
              Dashboard
            </Link>
            <Link
              href="/find-jobs"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                pathname.startsWith("/find-jobs")
                  ? "bg-accent-muted text-accent"
                  : "text-[#4A5565] hover:bg-surface-secondary hover:text-accent"
              }`}
            >
              <Search className="h-4 w-4" />
              Find Jobs
            </Link>
            <Link
              href="/profile"
              onClick={closeMobileMenu}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                pathname.startsWith("/profile")
                  ? "bg-accent-muted text-accent"
                  : "text-[#4A5565] hover:bg-surface-secondary hover:text-accent"
              }`}
            >
              <UserIcon className="h-4 w-4" />
              Profile
            </Link>
          </nav>

          <div className="pt-2 border-t border-border">
            {isUserAuthed ? (
              <Button
                variant="secondary"
                disabled={isSigningOut}
                onClick={handleSignOut}
                className="w-full flex items-center justify-center gap-2 text-sm font-medium border border-border text-[#4A5565] hover:text-error hover:bg-error/5 hover:border-error/25 transition-colors"
              >
                {isSigningOut ? (
                  <Loader2 className="h-4 w-4 animate-spin text-text-muted" />
                ) : (
                  <LogOut className="h-4 w-4" />
                )}
                Log Out
              </Button>
            ) : (
              <Link href="/login" onClick={closeMobileMenu} className="w-full block">
                <Button
                  variant="dark"
                  className="w-full"
                  onClick={() =>
                    safeCapture("homepage_cta_clicked", {
                      cta: "start_for_free",
                      position: "navbar_mobile",
                    })
                  }
                >
                  Start for free
                </Button>
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}



