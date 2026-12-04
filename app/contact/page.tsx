import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone, Timer } from "lucide-react";

import { site } from "@/lib/site";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { PageHero } from "@/components/site/page-hero";
import { Accent } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { OpenStatus } from "@/components/site/open-status";
import { LeadForm, LeadFormSkeleton } from "@/components/site/lead-form";
import { socialLinks } from "@/components/site/footer";

export const metadata: Metadata = {
  title: "Bog‘lanish",
  description: `Best Globalize Namangan: ${site.phones[0].label}, ${site.email}. ${site.address}.`,
};

const cards = [
  {
    Icon: Phone,
    title: "Telefon",
    lines: site.phones.map((p) => ({ label: p.label, href: p.href })),
  },
  {
    Icon: Mail,
    title: "Email",
    lines: [{ label: site.email, href: `mailto:${site.email}` }],
  },
  {
    Icon: MapPin,
    title: "Manzil",
    lines: [{ label: site.address, href: site.mapUrl }],
    sub: site.landmark,
  },
  {
    Icon: MessageCircle,
    title: "Telegram",
    lines: [{ label: site.phones[0].label, href: site.socials.telegramChat }],
    sub: "24/7 yozishingiz mumkin",
  },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Bog‘lanish"
        crumbs={[{ label: "Bog‘lanish" }]}
        title={
          <>
            Jamoamiz sizga <Accent>yordam berishga</Accent> tayyor
          </>
        }
        text="Qo‘ng‘iroq qiling, yozing yoki ofisimizga keling — sizga qulay usulni tanlang."
      />

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ Icon, title, lines, sub }, i) => (
            <Reveal key={title} delay={i * 90}>
              <Card className="group h-full gap-4 border-ink-900/8 transition-all duration-500 hover:-translate-y-1 hover:border-orange-300 hover:shadow-[0_24px_60px_-28px_rgb(11_32_39/0.35)]">
                <CardHeader>
                  <span className="grid size-12 place-items-center rounded-2xl bg-baby-100 transition-colors duration-500 group-hover:bg-primary">
                    <Icon className="size-5 text-ink-900" />
                  </span>
                  <CardTitle className="mt-4 text-sm font-bold tracking-wider text-muted-foreground uppercase">
                    {title}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1">
                  {lines.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target={l.href.startsWith("http") ? "_blank" : undefined}
                      rel="noopener noreferrer"
                      className="block font-display text-lg font-semibold break-words text-ink-900 transition hover:text-orange-600"
                    >
                      {l.label}
                    </a>
                  ))}
                  {sub && <p className="pt-1 text-sm text-muted-foreground">{sub}</p>}
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col gap-5">
            {/* Hours */}
            <Reveal>
              <Card className="gap-4 border-transparent bg-ink-900 text-white">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-2xl text-white">
                    <Clock className="size-5 text-orange-400" /> Ish vaqti
                  </CardTitle>
                  <OpenStatus className="bg-white/10 ring-white/15" />
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between text-white/85">
                    <span>{site.hours.days}</span>
                    <span className="font-display font-semibold text-white">{site.hours.time}</span>
                  </div>
                  <Separator className="bg-white/10" />
                  <div className="flex items-center justify-between text-white/55">
                    <span>Yakshanba</span>
                    <span>Dam olish kuni</span>
                  </div>
                  <div className="mt-6 grid grid-cols-2 gap-3">
                    <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                      <MessageCircle className="size-5 text-baby-300" />
                      <p className="mt-3 font-display text-xl font-semibold">24/7</p>
                      <p className="text-xs text-white/55">Telegram orqali</p>
                    </div>
                    <div className="rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                      <Timer className="size-5 text-orange-400" />
                      <p className="mt-3 font-display text-xl font-semibold">1 soat</p>
                      <p className="text-xs text-white/55">Javob vaqti</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Reveal>

            {/* Socials */}
            <Reveal delay={100}>
              <Card className="gap-4 border-ink-900/8">
                <CardHeader>
                  <CardTitle className="text-2xl">Ijtimoiy tarmoqlar</CardTitle>
                  <CardDescription>Yangiliklar va vakansiyalardan birinchi bo‘lib xabardor bo‘ling.</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-2">
                  {socialLinks.map(({ href, label, Icon }) => (
                    <a
                      key={label}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center gap-4 rounded-2xl border border-ink-900/8 p-3 pr-4 transition hover:border-orange-300 hover:bg-orange-50"
                    >
                      <span className="grid size-10 place-items-center rounded-xl bg-baby-100 text-ink-900 transition group-hover:bg-primary">
                        <Icon className="size-[18px]" />
                      </span>
                      <span className="font-semibold text-ink-900">{label}</span>
                      <ArrowUpRight className="ml-auto size-4 text-ink-900/30 transition group-hover:text-ink-900" />
                    </a>
                  ))}
                </CardContent>
              </Card>
            </Reveal>
          </div>

          {/* Form */}
          <Reveal effect="zoom" delay={150}>
            <Card id="ariza" className="h-full scroll-mt-28 border-ink-900/8 shadow-[0_40px_80px_-50px_rgb(11_32_39/0.45)]">
              <CardHeader>
                <CardTitle className="text-3xl">Xabar qoldiring</CardTitle>
                <CardDescription>Ma’lumotlaringizni qoldiring — 24 soat ichida bog‘lanamiz.</CardDescription>
              </CardHeader>
              <CardContent>
                <Suspense fallback={<LeadFormSkeleton />}>
                  <LeadForm />
                </Suspense>
              </CardContent>
            </Card>
          </Reveal>
        </div>

        <Reveal className="mt-8">
          <div className="relative h-[420px] overflow-hidden rounded-3xl border border-ink-900/8 bg-tint-100">
            <iframe
              title="Best Globalize Namangan ofisi xaritada"
              src={site.mapEmbed}
              className="absolute inset-0 size-full grayscale-[35%]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
            <a
              href={site.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-ink-900 shadow-xl transition hover:bg-primary"
            >
              <MapPin className="size-4" />
              Google Maps’da ochish
            </a>
          </div>
        </Reveal>
      </section>
    </>
  );
}
