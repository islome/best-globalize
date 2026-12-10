import * as React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Reveal } from "@/components/site/reveal";
import { Eyebrow } from "@/components/site/section";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  text,
  crumbs = [],
  children,
  aside,
  compact = false,
}: {
  eyebrow: string;
  title: React.ReactNode;
  text?: React.ReactNode;
  crumbs?: { href?: string; label: string }[];
  children?: React.ReactNode;
  /** Optional illustration: under the text on small screens, to the right of the heading on large ones */
  aside?: React.ReactNode;
  /** Shorter hero for task pages (e.g. /status) so the main content starts on the first screen */
  compact?: boolean;
}) {
  return (
    <section
      className={cn(
        "relative overflow-hidden bg-gradient-to-b from-baby-100 via-baby-50 to-white",
        compact ? "pt-28 pb-6 sm:pt-36 sm:pb-8" : "pt-36 pb-16 sm:pt-44 sm:pb-20",
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-dots mask-fade-b opacity-60" />
      <div className="pointer-events-none absolute -top-24 -right-24 size-[460px] rounded-full bg-orange-300/30 blur-[110px]" />
      <div className="pointer-events-none absolute top-40 -left-32 size-[360px] rounded-full bg-baby-300/50 blur-[100px]" />

      <div className="container-page relative">
        <Reveal effect="fade">
          <nav
            aria-label="Breadcrumb"
            className={cn("flex items-center gap-1.5 text-sm text-muted-foreground", compact ? "mb-5" : "mb-8")}
          >
            <Link href="/" className="transition hover:text-ink-900">
              Bosh sahifa
            </Link>
            {crumbs.map((c) => (
              <React.Fragment key={c.label}>
                <ChevronRight className="size-3.5 opacity-50" />
                {c.href ? (
                  <Link href={c.href} className="transition hover:text-ink-900">
                    {c.label}
                  </Link>
                ) : (
                  <span className="font-semibold text-ink-900">{c.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        </Reveal>
        <div
          className={
            aside
              ? "lg:grid lg:grid-cols-[1fr_auto] lg:items-center lg:gap-10"
              : undefined
          }
        >
          <div>
            <Reveal>
              <Eyebrow>{eyebrow}</Eyebrow>
            </Reveal>
            <Reveal delay={80}>
              <h1
                className={cn(
                  "max-w-4xl leading-[1.02] font-semibold text-ink-900",
                  compact ? "mt-3 text-4xl sm:text-5xl" : "mt-5 text-5xl sm:text-6xl lg:text-7xl",
                )}
              >
                {title}
              </h1>
            </Reveal>
            {text && (
              <Reveal delay={160}>
                <p className={cn("max-w-2xl leading-relaxed text-muted-foreground", compact ? "mt-3 text-base sm:text-lg" : "mt-6 text-lg")}>
                  {text}
                </p>
              </Reveal>
            )}
            {children && (
              <Reveal delay={240} className="mt-10">
                {children}
              </Reveal>
            )}
          </div>
          {aside && (
            <Reveal effect="fade" delay={200} className="mt-6 flex justify-center lg:-my-10">
              {aside}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  );
}
