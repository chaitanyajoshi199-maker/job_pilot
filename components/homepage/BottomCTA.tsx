import Link from "next/link";
import { Button } from "@/components/ui/button";

export function BottomCTA() {
  return (
    <section className="relative w-full overflow-hidden bg-background py-32 flex flex-col items-center text-center px-4 border-t border-border">
      {/* Soft gradient background */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] h-[800px] pointer-events-none opacity-40 blur-[100px]"
        style={{
          background: 'radial-gradient(circle at center, var(--color-accent-light) 0%, transparent 60%)'
        }}
      />

      <div className="relative z-10 max-w-3xl flex flex-col items-center gap-8">
        <h2 className="text-4xl md:text-5xl font-bold text-text-darkest tracking-tight">
          Your next job search can feel a<br />lot less overwhelming
        </h2>
        
        <p className="text-lg text-text-secondary max-w-[600px]">
          Set up your profile, upload your resume, and start finding matches in minutes.
        </p>

        <div className="flex items-center gap-4 mt-4">
          <Link href="/login">
            <Button variant="dark" size="lg" className="px-6">
              Get Started
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="ml-2">
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </Button>
          </Link>
          <Link href="/find-jobs">
            <Button variant="secondary" size="lg" className="px-6">
              Find Your First Match
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
