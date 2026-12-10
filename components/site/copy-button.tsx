"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";

import { cn } from "@/lib/utils";

/** Small copy-to-clipboard button; shows a check for 2 s after copying. */
export function CopyButton({ value, className }: { value: string; className?: string }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Older / non-secure contexts: fall back to a hidden textarea.
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? "Nusxa olindi" : "Kodni nusxalash"}
      title={copied ? "Nusxa olindi" : "Nusxalash"}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full text-orange-700 transition hover:bg-orange-100 focus-visible:ring-2 focus-visible:ring-orange-400 focus-visible:outline-none [&_svg]:size-4",
        className,
      )}
    >
      {copied ? <Check /> : <Copy />}
      <span className="sr-only" aria-live="polite">
        {copied ? "Nusxa olindi" : ""}
      </span>
    </button>
  );
}
