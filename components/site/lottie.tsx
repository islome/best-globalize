"use client";

import * as React from "react";

type Anim = {
  destroy(): void;
  play(): void;
  pause(): void;
  goToAndStop(v: number, isFrame?: boolean): void;
  setSpeed(speed: number): void;
  playSegments(segment: [number, number], forceFlag?: boolean): void;
  addEventListener(name: string, cb: () => void): void;
  totalFrames: number;
  frameRate: number;
};

/**
 * Lottie animation from a JSON file in /public. lottie-web is loaded only when this mounts.
 * - Starts when it scrolls into view.
 * - `loop`: play forever (paused while off-screen); otherwise play once and hold the last frame.
 * - `duration`: seconds for one full play; omit to use the file's own timing.
 * - `endFrame`: stop (and hold) at this frame instead of the file's last one — e.g. before an exit animation.
 * - Reduced motion: shows a still frame instead of playing.
 * - `fallback`: rendered if the animation fails to load.
 */
export function Lottie({
  src,
  loop = false,
  duration,
  endFrame,
  className,
  fallback = null,
}: {
  src: string;
  loop?: boolean;
  duration?: number;
  endFrame?: number;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [failed, setFailed] = React.useState(false);

  React.useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let anim: Anim | undefined;
    let io: IntersectionObserver | undefined;
    let cancelled = false;

    import("lottie-web/build/player/lottie_svg")
      .then(({ default: lottie }) => {
        if (cancelled) return;
        const a = lottie.loadAnimation({
          container,
          renderer: "svg",
          loop,
          autoplay: false,
          path: src,
          rendererSettings: { preserveAspectRatio: "xMidYMid meet" },
        }) as unknown as Anim;
        anim = a;
        a.addEventListener("data_failed", () => setFailed(true));
        a.addEventListener("DOMLoaded", () => {
          const last = Math.min(endFrame ?? a.totalFrames, a.totalFrames);
          if (reduced) {
            a.goToAndStop(loop ? 0 : last - 1, true);
            return;
          }
          if (duration) a.setSpeed(last / a.frameRate / duration);
          io = new IntersectionObserver(([e]) => {
            if (loop) {
              // Looping animations only run while visible.
              if (e.isIntersecting) a.play();
              else a.pause();
            } else if (e.isIntersecting) {
              // Play once, then lottie holds the last frame.
              if (last < a.totalFrames) a.playSegments([0, last], true);
              else a.play();
              io?.disconnect();
            }
          });
          io.observe(container);
        });
      })
      .catch(() => setFailed(true));

    return () => {
      cancelled = true;
      io?.disconnect();
      anim?.destroy();
    };
  }, [src, loop, duration, endFrame]);

  if (failed) return <>{fallback}</>;
  return <div ref={ref} aria-hidden className={className} />;
}
