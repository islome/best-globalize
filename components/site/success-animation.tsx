"use client";

import * as React from "react";
import { CheckCircle2 } from "lucide-react";

/**
 * Plays the Lottie animation from /public once (no loop) and stays on the last frame.
 * lottie-web is loaded only when this mounts, so it isn't in the main bundle.
 * Falls back to a static check icon if the animation can't load or the user prefers reduced motion.
 */
export function SuccessAnimation({ src = "/jz7GiiArr5.json", className }: { src?: string; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let anim: { destroy(): void; goToAndStop(v: number, isFrame?: boolean): void; totalFrames: number } | undefined;
    let cancelled = false;

    import("lottie-web/build/player/lottie_svg")
      .then(({ default: lottie }) => {
        if (cancelled) return;
        const a = lottie.loadAnimation({
          container,
          renderer: "svg",
          loop: false,
          autoplay: !reduced,
          path: src,
          rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
        });
        anim = a;
        a.addEventListener("data_failed", () => setFailed(true));
        if (reduced) a.addEventListener("DOMLoaded", () => a.goToAndStop(a.totalFrames - 1, true));
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
      anim?.destroy();
    };
  }, [src]);

  if (failed) {
    return (
      <span className="grid size-20 place-items-center rounded-full bg-primary">
        <CheckCircle2 className="size-9 text-ink-900" />
      </span>
    );
  }

  return <div ref={ref} aria-hidden className={className} />;
}
