import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={cn("size-10", className)} aria-hidden>
      <rect width="40" height="40" rx="12" fill="#FA9819" />
      <circle cx="20" cy="20" r="10.5" fill="none" stroke="#0B2027" strokeWidth="2.2" />
      <ellipse cx="20" cy="20" rx="4.6" ry="10.5" fill="none" stroke="#0B2027" strokeWidth="2.2" />
      <path d="M9.8 16.5h20.4M9.8 23.5h20.4" stroke="#0B2027" strokeWidth="2.2" />
      <circle cx="31" cy="9" r="3.2" fill="#C6EBF7" stroke="#0B2027" strokeWidth="1.6" />
    </svg>
  );
}

export function Logo({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="Best Globalize — bosh sahifa"
    >
      <LogoMark className="transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-105" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-[19px] font-bold tracking-tight",
            light ? "text-white" : "text-ink-900"
          )}
        >
          Best Globalize
        </span>
        <span
          className={cn(
            "mt-1 text-[10px] font-semibold tracking-[0.18em] uppercase",
            light ? "text-white/55" : "text-muted-foreground"
          )}
        >
          Namangan filiali
        </span>
      </span>
    </Link>
  );
}
