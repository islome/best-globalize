import { ArrowUpRight, Check } from "lucide-react";

import type { services } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { serviceIcons } from "@/components/site/service-icon";

export function ServiceCard({
  service,
  index,
  detailed = false,
}: {
  service: (typeof services)[number];
  index: number;
  detailed?: boolean;
}) {
  const Icon = serviceIcons[service.icon];
  return (
    <Card className="group relative h-full gap-5 overflow-hidden border-ink-900/8 transition-all duration-500 hover:-translate-y-1.5 hover:border-orange-300 hover:shadow-[0_24px_60px_-24px_rgb(11_32_39/0.35)]">
      {/* hover wash */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-orange-50 via-transparent to-baby-100 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <CardHeader className="relative">
        <div className="flex items-start justify-between">
          <div className="grid size-14 place-items-center rounded-2xl bg-baby-100 text-ink-900 transition-all duration-500 group-hover:rotate-[-6deg] group-hover:bg-primary">
            <Icon className="size-6" strokeWidth={1.8} />
          </div>
          <Badge variant="soft">{service.badge}</Badge>
        </div>
        <span className="mt-6 font-display text-xs font-bold tracking-widest text-tint-400">
          {String(index + 1).padStart(2, "0")}
        </span>
        <CardTitle className="text-2xl">{service.title}</CardTitle>
        <CardDescription className="text-[15px]">{service.text}</CardDescription>
      </CardHeader>
      {detailed && (
        <CardContent className="relative">
          <ul className="space-y-2.5 border-t border-dashed pt-5">
            {service.points.map((p) => (
              <li key={p} className="flex items-center gap-2.5 text-sm font-medium text-ink-700">
                <span className="grid size-5 place-items-center rounded-full bg-orange-100 text-orange-700">
                  <Check className="size-3" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </CardContent>
      )}
      <div
        className={cn(
          "relative mt-auto flex items-center gap-2 px-6 text-sm font-semibold text-ink-900",
          !detailed && "pt-2"
        )}
      >
        Batafsil
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </div>
    </Card>
  );
}
