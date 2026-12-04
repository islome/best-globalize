import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MessageCircleQuestion } from "lucide-react";

import { faqs, site } from "@/lib/site";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { Accent } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { TelegramIcon } from "@/components/site/brand-icons";

export const metadata: Metadata = {
  title: "Ko‘p so‘raladigan savollar",
  description: "Xorijda ishlash, hujjatlar, viza va to‘lovlar haqida eng ko‘p beriladigan savollar va javoblar.",
};

export default function FaqPage() {
  return (
    <>
      <PageHero
        eyebrow="FAQ"
        crumbs={[{ label: "FAQ" }]}
        title={
          <>
            Savollaringizga <Accent>javob</Accent> topamiz
          </>
        }
        text="Immigratsiya jarayoni haqida eng tez-tez beriladigan savollar va ularning javoblari."
      />
      <section className="container-page grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.6fr_1fr]">
        <Reveal>
          <Accordion
            type="single"
            collapsible
            defaultValue="item-0"
            className="rounded-3xl border border-ink-900/8 bg-white px-6 sm:px-8"
          >
            {faqs.map((f, i) => (
              <AccordionItem key={f.q} value={`item-${i}`}>
                <AccordionTrigger>
                  <span className="flex gap-4">
                    <span className="mt-0.5 font-display text-sm font-bold text-orange-600 tabular-nums">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    {f.q}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="pl-9">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>

        <Reveal effect="right" delay={150} className="lg:sticky lg:top-32 lg:self-start">
          <div className="relative overflow-hidden rounded-3xl bg-ink-900 p-8 text-white">
            <div className="pointer-events-none absolute -top-16 -right-16 size-56 rounded-full bg-orange-500/30 blur-[60px]" />
            <MessageCircleQuestion className="relative size-10 text-orange-400" strokeWidth={1.6} />
            <h2 className="relative mt-8 text-3xl font-semibold">Javob topa olmadingizmi?</h2>
            <p className="relative mt-3 text-white/65">
              Savolingizni Telegramda yozing — mutaxassisimiz 1 soat ichida javob beradi.
            </p>
            <div className="relative mt-8 flex flex-col gap-3">
              <Button asChild size="lg">
                <a href={site.socials.telegramChat} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon className="size-4" />
                  Telegramda so‘rash
                </a>
              </Button>
              <Button asChild size="lg" variant="outline-light">
                <Link href="/guide">
                  Qo‘llanmani o‘qish
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
