"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type Effect = "up" | "fade" | "zoom" | "left" | "right";

const effects: Record<Effect, string> = {
  up: "animate-in fade-in slide-in-from-bottom-8",
  fade: "animate-in fade-in",
  zoom: "animate-in fade-in zoom-in-95",
  left: "animate-in fade-in slide-in-from-left-8",
  right: "animate-in fade-in slide-in-from-right-8",
};

/**
 * Scroll reveal powered by tw-animate-css.
 * Content stays hidden until it enters the viewport, then plays the enter animation once.
 */
export function Reveal({
  children,
  className,
  effect = "up",
  delay = 0,
  duration = 800,
  as: Tag = "div",
  onAnimationEnd,
  ...rest
}: {
  children: React.ReactNode;
  className?: string;
  effect?: Effect;
  delay?: number;
  duration?: number;
  as?: React.ElementType;
} & React.HTMLAttributes<HTMLElement>) {
  const ref = React.useRef<HTMLElement>(null);
  const [visible, setVisible] = React.useState(false);
  // Once the enter animation has played, drop its classes: the final keyframe leaves
  // `filter: blur(0)` + `transform` on the wrapper, and a filter clips children's box-shadows
  // to the wrapper's square box (a visible rectangle behind rounded cards).
  const [done, setDone] = React.useState(false);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Tag
      ref={ref}
      data-reveal={visible ? "shown" : "hidden"}
      className={cn(visible && !done && effects[effect], "fill-mode-both ease-out", className)}
      style={{ animationDelay: `${delay}ms`, animationDuration: `${duration}ms` }}
      onAnimationEnd={(e: React.AnimationEvent<HTMLElement>) => {
        if (e.target === e.currentTarget) setDone(true);
        onAnimationEnd?.(e);
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}
