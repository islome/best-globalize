import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Brand mark — public/logo-mark.png (transparent square crop of assets/logo-source.png). */
export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={40}
      height={40}
      priority
      className={cn("size-10 object-contain", className)}
    />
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
