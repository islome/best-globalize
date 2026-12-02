import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CalendarDays, Megaphone } from "lucide-react";

import { formatDate, posts } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { PageHero } from "@/components/site/page-hero";
import { Accent } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { CtaBanner } from "@/components/site/cta-banner";

export const metadata: Metadata = {
  title: "Blog",
  description: "Best Globalize Namangan yangiliklari, e’lonlari va firibgarlikdan ogohlantirishlar.",
};

export default function BlogPage() {
  return (
    <>
      <PageHero
        eyebrow="Blog"
        crumbs={[{ label: "Blog" }]}
        title={
          <>
            Yangiliklar va <Accent>e’lonlar</Accent>
          </>
        }
        text="So‘nggi yangilik, e’lon va muhim ogohlantirishlarimiz bilan tanishing."
      />
      <section className="container-page grid gap-5 py-16 sm:py-24 md:grid-cols-2">
        {posts.map((p, i) => {
          const isNews = p.category === "Yangiliklar";
          const Icon = isNews ? Megaphone : AlertTriangle;
          return (
            <Reveal key={p.slug} delay={(i % 2) * 100} className={i === 0 ? "md:col-span-2" : ""}>
              <Link
                href={`/blog/${p.slug}`}
                className={
                  "group relative flex h-full flex-col overflow-hidden rounded-3xl border p-8 transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(11_32_39/0.4)] sm:p-10 " +
                  (i === 0
                    ? "min-h-[340px] justify-end border-transparent bg-ink-900 text-white"
                    : "border-ink-900/8 bg-white hover:border-orange-300")
                }
              >
                {i === 0 && (
                  <>
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-orange-500/45 via-ink-900 to-ink-900 transition-transform duration-700 group-hover:scale-110" />
                    <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" />
                  </>
                )}
                <div className="relative flex items-center justify-between">
                  <Badge variant={isNews ? "default" : "soft"}>
                    <Icon />
                    {p.category}
                  </Badge>
                  <ArrowUpRight
                    className={
                      "size-6 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 " +
                      (i === 0 ? "text-white/60 group-hover:text-white" : "text-ink-900/30 group-hover:text-ink-900")
                    }
                  />
                </div>
                <h2
                  className={
                    "relative mt-6 font-display font-semibold " +
                    (i === 0 ? "max-w-2xl text-3xl sm:text-5xl" : "text-2xl text-ink-900")
                  }
                >
                  {p.title}
                </h2>
                <p className={"relative mt-3 " + (i === 0 ? "max-w-xl text-white/65" : "text-muted-foreground")}>
                  {p.excerpt}
                </p>
                <span
                  className={
                    "relative mt-6 flex items-center gap-2 text-sm " +
                    (i === 0 ? "text-white/50" : "text-muted-foreground")
                  }
                >
                  <CalendarDays className="size-4" />
                  {formatDate(p.date)}
                </span>
              </Link>
            </Reveal>
          );
        })}
      </section>
      <CtaBanner title="Shubhali taklif oldingizmi?" text="Bizga yozing — taklifni bepul tekshirib, xavfsiz yo‘lni ko‘rsatamiz." />
    </>
  );
}
