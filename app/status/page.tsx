import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BriefcaseBusiness, FileCheck2, MessageCircleQuestion } from "lucide-react";

import { PageHero } from "@/components/site/page-hero";
import { Accent } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { StatusLookup } from "@/components/site/status-form";

export const metadata: Metadata = {
  title: "Arizam qayerda?",
  description: "Telefon raqamingiz va ariza kodingiz bilan arizangiz qaysi bosqichda ekanini ko‘ring.",
  robots: { index: false },
};

/** While waiting: give the visitor a useful next page instead of a dead end. */
const whileWaiting = [
  {
    href: "/guide",
    Icon: FileCheck2,
    title: "Hujjatlarni tayyorlang",
    text: "Qaysi hujjatlar kerak va ularni qanday tez tayyorlash — bosqichma-bosqich qo‘llanma.",
  },
  {
    href: "/vacancies",
    Icon: BriefcaseBusiness,
    title: "Boshqa vakansiyalar",
    text: "Maosh, talablar va sharoitlari bilan barcha ochiq vakansiyalar bir joyda.",
  },
  {
    href: "/faq",
    Icon: MessageCircleQuestion,
    title: "Savollaringizga javob",
    text: "Viza, to‘lovlar va ishga ketish haqida eng ko‘p beriladigan savollar.",
  },
];

export default function StatusPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Ariza holati"
        crumbs={[{ label: "Arizam qayerda?" }]}
        title={
          <>
            Arizangiz <Accent>qayerda?</Accent>
          </>
        }
        text="Raqamingiz va ariza kodingizni kiriting — qaysi bosqichda ekanini darhol ko‘rasiz."
      />

      <section className="container-page pt-4 pb-12 sm:pb-16">
        <Reveal effect="fade">
          <StatusLookup />
        </Reveal>
      </section>

      <section className="container-page pb-20 sm:pb-24">
        <h2 className="font-display text-2xl font-semibold text-ink-900">Kutish paytida</h2>
        <p className="mt-1 text-muted-foreground">Vaqtni foydali o‘tkazing — jarayon shunda tezroq ketadi.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {whileWaiting.map(({ href, Icon, title, text }, i) => (
            <Reveal key={href} delay={i * 80}>
              <Link
                href={href}
                className="group flex h-full flex-col rounded-[28px] border border-ink-900/8 bg-white p-6 transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-[0_24px_48px_-32px_rgb(11_32_39/0.35)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-full bg-orange-50 text-orange-600">
                    <Icon className="size-5" />
                  </span>
                  <ArrowUpRight className="size-5 text-ink-900/30 transition group-hover:text-orange-600" />
                </div>
                <p className="mt-5 font-semibold text-ink-900">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{text}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
