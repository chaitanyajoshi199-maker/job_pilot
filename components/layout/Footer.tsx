import Link from "next/link";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="w-full border-t border-border bg-surface px-6 py-8">
      <div className="max-w-[1440px] mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="JobPilot Logo" width={120} height={60} />
        </Link>

        {/* Links */}
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
            Dashboard
          </Link>
          <Link href="/privacy" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
            Privacy Policy
          </Link>
          <Link href="/terms" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
            Terms & Condition
          </Link>
        </div>
      </div>
    </footer>
  );
}
