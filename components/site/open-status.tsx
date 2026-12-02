"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

/** Shows whether the office is open right now (Tashkent time, Mon–Sat 09:00–18:00). */
export function OpenStatus({ className }: { className?: string }) {
  const [open, setOpen] = React.useState<boolean | null>(null);

  React.useEffect(() => {
    const check = () => {
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Tashkent",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
      const day = get("weekday");
      const mins = Number(get("hour")) * 60 + Number(get("minute"));
      setOpen(day !== "Sun" && mins >= 9 * 60 && mins < 18 * 60);
    };
    check();
    const id = setInterval(check, 60_000);
    return () => clearInterval(id);
  }, []);

  if (open === null) {
    return <span className={cn("inline-block h-7 w-28 animate-pulse rounded-full bg-muted", className)} />;
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold",
        open ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200" : "bg-muted text-muted-foreground ring-1 ring-border",
        className
      )}
    >
      <span className="relative flex size-2">
        {open && <span className="absolute inset-0 animate-ping rounded-full bg-emerald-500/70" />}
        <span className={cn("relative size-2 rounded-full", open ? "bg-emerald-500" : "bg-tint-400")} />
      </span>
      {open ? "Hozir ochiq" : "Hozir yopiq"}
    </span>
  );
}
