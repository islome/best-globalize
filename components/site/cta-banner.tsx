import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { site } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { TelegramIcon } from "@/components/site/brand-icons";

export function CtaBanner({
  title = "Qaysi davlat sizga mos kelishini bilmayapsizmi?",
  text = "Mutaxassislarimiz sizga eng mos davlatni tanlashda va barcha jarayonlarda yordam beradi.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className="container-page py-20 sm:py-28">
      <Reveal effect="zoom" duration={900}>
        <div className="relative overflow-hidden rounded-[2rem] bg-primary px-6 py-14 sm:px-14 sm:py-20">
          {/* decorative rings */}
          <div className="pointer-events-none absolute -top-32 -right-32 size-[420px] animate-spin-slow rounded-full border-[40px] border-dashed border-ink-900/[0.06]" />
          <div className="pointer-events-none absolute -bottom-40 -left-20 size-[360px] rounded-full bg-orange-300/60 blur-[80px]" />
          <div className="pointer-events-none absolute right-10 bottom-10 hidden size-40 rounded-full bg-baby-200/70 blur-2xl lg:block" />

          <div className="relative grid items-end gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <h2 className="text-4xl leading-[1.05] font-semibold text-ink-900 sm:text-5xl lg:text-6xl">
                {title}
              </h2>
              <p className="mt-5 max-w-xl text-lg text-ink-900/75">{text}</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:items-end">
              <Button asChild variant="ink" size="lg">
                <a href={site.socials.telegram} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon className="size-4" />
                  Telegramda yozish
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-ink-900/20 bg-white/40 hover:bg-white/70"
              >
                <Link href="/register">
                  Ma’lumot qoldirish
                  <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
