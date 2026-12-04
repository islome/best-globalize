"use client";

import { CheckCircle2 } from "lucide-react";

import { Lottie } from "@/components/site/lottie";

/** Thumbs-up animation shown after a lead is sent: plays once and holds the last frame. */
export function SuccessAnimation({ className }: { className?: string }) {
  return (
    <Lottie
      src="/jz7GiiArr5.json"
      className={className}
      fallback={
        <span className="grid size-20 place-items-center rounded-full bg-primary">
          <CheckCircle2 className="size-9 text-ink-900" />
        </span>
      }
    />
  );
}
