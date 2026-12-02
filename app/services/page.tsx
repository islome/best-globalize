import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { services } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { PageHero } from "@/components/site/page-hero";
import { Accent, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { ServiceCard } from "@/components/site/service-card";
import { StatsBand } from "@/components/site/stats-band";
import { ProcessCompact } from "@/components/site/process";
import { CtaBanner } from "@/components/site/cta-banner";

export const metadata: Metadata = {
  title: "Xizmatlar",
  description:
    "Konsultatsiya, hujjat tayyorlash, notarial tarjima, til kurslari, ish beruvchilar bilan aloqa va 24/7 monitoring — barchasi bir joyda.",
};

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="Xizmatlar"
        crumbs={[{ label: "Xizmatlar" }]}
        title={
          <>
            Sizga kerak bo‘lgan <Accent>barcha yordam</Accent> bir joyda
          </>
        }
        text="Hujjatdan tortib xorijda ishga joylashguncha — har bir bosqichda professional jamoa yoningizda."
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/register">
              Bepul konsultatsiya
              <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/guide">Qanday ishlaymiz?</Link>
          </Button>
        </div>
      </PageHero>

      <section className="container-page py-16 sm:py-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 100}>
              <ServiceCard service={s} index={i} detailed />
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-page">
        <StatsBand />
      </section>

      <section className="container-page py-20 sm:py-28">
        <SectionHeading
          eyebrow="Jarayon"
          title={
            <>
              4 qadamda <Accent>xorijga</Accent>
            </>
          }
          text="Konsultatsiyadan jo‘nab ketishgacha — aniq va shaffof jarayon."
        />
        <div className="mt-14">
          <ProcessCompact />
        </div>
      </section>

      <CtaBanner
        title="Qaysi xizmat kerakligini bilmayapsizmi?"
        text="Bepul konsultatsiyada vaziyatingizni o‘rganib, sizga kerakli xizmatlar to‘plamini tavsiya qilamiz."
      />
    </>
  );
}
