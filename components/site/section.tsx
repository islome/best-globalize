import * as React from "react";

import { cn } from "@/lib/utils";
import { Reveal } from "@/components/site/reveal";

export function Eyebrow({
  children,
  className,
  dark = false,
}: {
  children: React.ReactNode;
  className?: string;
  dark?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] uppercase",
        dark ? "text-orange-300" : "text-orange-700",
        className
      )}
    >
      <span className="size-1.5 rounded-full bg-orange-500" />
      {children}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  dark = false,
  className,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  text?: React.ReactNode;
  align?: "left" | "center";
  dark?: boolean;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "items-center text-center md:flex-col md:items-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <Reveal>
            <Eyebrow dark={dark}>{eyebrow}</Eyebrow>
          </Reveal>
        )}
        <Reveal delay={80}>
          <h2
            className={cn(
              "mt-4 text-4xl leading-[1.05] font-semibold sm:text-5xl",
              dark ? "text-white" : "text-ink-900"
            )}
          >
            {title}
          </h2>
        </Reveal>
        {text && (
          <Reveal delay={160}>
            <p
              className={cn(
                "mt-5 text-base leading-relaxed sm:text-lg",
                dark ? "text-white/65" : "text-muted-foreground"
              )}
            >
              {text}
            </p>
          </Reveal>
        )}
      </div>
      {children && <Reveal delay={200}>{children}</Reveal>}
    </div>
  );
}

/** Italic serif accent word used inside headings */
export function Accent({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("font-serif font-normal italic text-orange-600", className)}>{children}</span>
  );
}
