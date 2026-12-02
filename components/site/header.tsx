"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Phone } from "lucide-react";

import { nav, site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Logo } from "@/components/site/logo";
import { TelegramIcon } from "@/components/site/brand-icons";

export function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Pages whose hero is dark: show the light logo until the header gets its glass background
  const onDark = !scrolled && /^\/countries\/[^/]+$/.test(pathname);
  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        className={cn(
          "mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl px-3 pl-4 transition-all duration-500 sm:px-4",
          scrolled
            ? "border border-ink-900/8 bg-white/80 shadow-[0_10px_40px_-12px_rgb(11_32_39/0.18)] backdrop-blur-xl"
            : "border border-transparent bg-transparent"
        )}
      >
        <Logo light={onDark} />

        <nav aria-label="Asosiy menyu" className="hidden lg:block">
          <ul className="flex items-center gap-1 rounded-full border border-ink-900/8 bg-white/60 p-1 backdrop-blur">
            {nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "relative block rounded-full px-4 py-2 text-sm font-semibold transition-colors duration-300",
                    isActive(item.href)
                      ? "bg-ink-900 text-white"
                      : "text-ink-600 hover:bg-baby-100 hover:text-ink-900"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={site.phones[0].href}
            className={cn(
              "hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition xl:flex",
              onDark ? "text-white/80 hover:text-white" : "text-ink-700 hover:text-ink-900"
            )}
          >
            <Phone className="size-4 text-orange-600" />
            {site.phones[0].label}
          </a>
          <Button asChild className="hidden sm:inline-flex">
            <ConsultLink>
              Bepul konsultatsiya
              <ArrowUpRight className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
            </ConsultLink>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden" aria-label="Menyuni ochish">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="p-0">
              <div className="p-5">
                <Logo />
              </div>
              <SheetTitle className="sr-only">Menyu</SheetTitle>
              <SheetDescription className="sr-only">Sayt bo‘limlari</SheetDescription>
              <nav className="flex flex-col gap-1 px-3">
                {[{ href: "/", label: "Bosh sahifa" }, ...nav, { href: "/faq", label: "FAQ" }].map(
                  (item, i) => (
                    <SheetClose asChild key={item.href}>
                      <Link
                        href={item.href}
                        style={{ animationDelay: `${120 + i * 50}ms` }}
                        className={cn(
                          "flex items-center justify-between rounded-xl px-4 py-3.5 font-display text-xl font-semibold animate-in fade-in slide-in-from-right-4 fill-mode-both duration-500",
                          (item.href === "/" ? pathname === "/" : isActive(item.href))
                            ? "bg-baby-100 text-ink-900"
                            : "text-ink-700 hover:bg-muted"
                        )}
                      >
                        {item.label}
                        <ArrowUpRight className="size-4 opacity-40" />
                      </Link>
                    </SheetClose>
                  )
                )}
              </nav>
              <div className="mt-auto space-y-3 border-t p-5">
                <Button asChild className="w-full" size="lg">
                  <ConsultLink>
                    <TelegramIcon className="size-4" />
                    Bepul konsultatsiya
                  </ConsultLink>
                </Button>
                <Button asChild variant="outline" className="w-full" size="lg">
                  <a href={site.phones[0].href}>
                    <Phone />
                    {site.phones[0].label}
                  </a>
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

/** Links to site.socials.telegramConsult; while that's empty, renders a plain button that does nothing. */
function ConsultLink({ children, ...props }: React.ComponentProps<"a">) {
  const href = site.socials.telegramConsult;
  if (!href) {
    return (
      <button type="button" {...(props as React.ComponentProps<"button">)}>
        {children}
      </button>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
    </a>
  );
}
