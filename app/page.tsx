import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CalendarDays,
  Clock,
  Handshake,
  Headset,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";

import { formatDate, posts, services, site } from "@/lib/site";
import { getCountries } from "@/lib/countries";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/site/reveal";
import { Accent, Eyebrow, SectionHeading } from "@/components/site/section";
import { HeroVisual } from "@/components/site/hero-visual";
import { StatsBand } from "@/components/site/stats-band";
import { CountryCard } from "@/components/site/country-card";
import { ProcessCompact } from "@/components/site/process";
import { ServiceCard } from "@/components/site/service-card";
import { CtaBanner } from "@/components/site/cta-banner";
import { TelegramIcon } from "@/components/site/brand-icons";

export default async function HomePage() {
  const countries = await getCountries();
  const popular = countries.slice(0, 6);
  const [featured, ...rest] = posts;

  return (
    <>
      {/* ───────────────────────── HERO ───────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-baby-200/70 via-baby-50 to-white pt-32 pb-20 sm:pt-40 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 bg-dots mask-fade-b opacity-70" />
        <div className="pointer-events-none absolute -top-40 right-[-10%] size-[620px] rounded-full bg-orange-300/35 blur-[130px]" />
        <div className="pointer-events-none absolute bottom-0 -left-40 size-[420px] rounded-full bg-baby-300/60 blur-[110px]" />

        <div className="container-page relative grid items-center gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-10">
          <div>
            <div className="animate-in fade-in slide-in-from-bottom-4 fill-mode-both duration-700">
              <Badge variant="outline" className="gap-2 py-1.5 pr-4 pl-1.5 text-[13px]">
                <span className="rounded-full bg-ink-900 px-2.5 py-0.5 text-[11px] text-white">Yangi</span>
                Namangan filiali ochildi
                <ArrowRight className="text-orange-600" />
              </Badge>
            </div>

            <h1 className="mt-7 text-[13vw] leading-[0.95] font-semibold tracking-tighter text-ink-900 sm:text-7xl lg:text-[5.4rem]">
              <span className="block animate-in fade-in slide-in-from-bottom-6 fill-mode-both delay-100 duration-700">
                Qonuniy yo‘l bilan
              </span>
              <span className="block animate-in fade-in slide-in-from-bottom-6 fill-mode-both delay-200 duration-700">
                <span className="relative inline-block">
                  <span className="font-serif font-normal text-orange-600 italic">chet elga</span>
                  <svg
                    aria-hidden
                    viewBox="0 0 300 20"
                    className="absolute -bottom-2 left-0 w-full text-orange-400"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M3 14 C 80 2, 200 2, 297 12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                      pathLength={1}
                      strokeDasharray="1"
                      strokeDashoffset="1"
                      className="[animation:draw_1.2s_0.8s_ease-out_forwards]"
                    />
                  </svg>
                </span>{" "}
                ishga
              </span>
            </h1>

            <p className="mt-8 max-w-xl text-lg leading-relaxed text-ink-600 animate-in fade-in slide-in-from-bottom-6 fill-mode-both delay-300 duration-700">
              Xalqaro mehnat bozorida ish topish va barcha rasmiy hujjatlarni tayyorlashda professional
              yordam. Orzuingizdagi davlatda ishlash imkoniyati — xavfsiz va shaffof.
            </p>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row animate-in fade-in slide-in-from-bottom-6 fill-mode-both delay-500 duration-700">
              <Button asChild size="lg">
                <Link href="/countries">
                  Davlatlarni ko‘rish
                  <ArrowRight className="transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={site.socials.telegramChat} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon className="size-4 text-[#229ED9]" />
                  Maslahat olish
                </a>
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 text-sm font-medium text-ink-600 animate-in fade-in fill-mode-both delay-700 duration-1000">
              {[
                { Icon: ShieldCheck, t: "Litsenziyalangan agentlik" },
                { Icon: Handshake, t: "Shartnomagacha to‘lov yo‘q" },
                { Icon: Headset, t: "24/7 qo‘llab-quvvatlash" },
              ].map(({ Icon, t }) => (
                <span key={t} className="flex items-center gap-2">
                  <Icon className="size-4.5 text-orange-600" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          <HeroVisual />
        </div>
      </section>

      {/* ───────────────────────── MARQUEE ───────────────────────── */}
      <section aria-label="Hamkor davlatlar" className="border-y border-ink-900/8 bg-white py-6">
        <div className="flex overflow-hidden mask-fade-x">
          <div className="flex shrink-0 animate-marquee items-center gap-10 pr-10 hover:[animation-play-state:paused]">
            {[...countries, ...countries].map((c, i) => (
              <Link
                key={`${c.id}-${i}`}
                href={`/countries/${c.id}`}
                aria-hidden={i >= countries.length}
                tabIndex={i >= countries.length ? -1 : undefined}
                className="flex shrink-0 items-center gap-3 font-display text-2xl font-semibold whitespace-nowrap text-ink-900/80 transition hover:text-orange-600"
              >
                <span className="text-3xl">{c.flag}</span>
                {c.name}
                <span className="ml-6 size-2 rounded-full bg-orange-400" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── STATS ───────────────────────── */}
      <section className="container-page pt-20 sm:pt-28">
        <StatsBand />
      </section>

      {/* ───────────────────────── DESTINATIONS ───────────────────────── */}
      <section className="container-page py-20 sm:py-28">
        <SectionHeading
          eyebrow="Ommabop yo‘nalishlar"
          title={
            <>
              Eng ko‘p talabga ega <Accent>davlatlar</Accent>
            </>
          }
          text="Eng ko‘p talabga ega davlatlar va ularning imkoniyatlari — maosh, viza muddati va ish turlari bir qarashda."
        >
          <Button asChild variant="outline">
            <Link href="/countries">
              Barcha davlatlar
              <ArrowUpRight />
            </Link>
          </Button>
        </SectionHeading>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 100}>
              <CountryCard country={c} />
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────────────────── WHY US (bento) ───────────────────────── */}
      <section className="container-page pb-20 sm:pb-28">
        <SectionHeading
          eyebrow="Nega aynan biz"
          title={
            <>
              Ishonch — bizning <Accent>asosiy</Accent> kapitalimiz
            </>
          }
          align="center"
        />
        <div className="mt-14 grid auto-rows-[minmax(220px,auto)] gap-5 md:grid-cols-6">
          <Reveal className="md:col-span-4" effect="up">
            <div className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-ink-900 p-8 text-white sm:p-10">
              <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" />
              <div className="pointer-events-none absolute -right-20 -bottom-20 size-80 rounded-full bg-orange-500/30 blur-[80px] transition-transform duration-700 group-hover:scale-125" />
              <ShieldCheck className="relative size-10 text-orange-400" strokeWidth={1.6} />
              <div className="relative mt-10">
                <h3 className="font-display text-3xl font-semibold sm:text-4xl">
                  Faqat qonuniy va rasmiy yo‘l
                </h3>
                <p className="mt-4 max-w-lg text-white/65">
                  Best Globalize — litsenziyaga ega xususiy bandlik agentligi. Har bir vakansiya va ish beruvchi
                  tekshiriladi, har bir qadam shartnoma bilan mustahkamlanadi.
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={100}>
            <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-primary p-8">
              <Building2 className="size-9 text-ink-900" strokeWidth={1.6} />
              <div>
                <p className="font-display text-6xl font-bold tracking-tight text-ink-900">100+</p>
                <p className="mt-2 font-medium text-ink-900/75">
                  Xorijdagi ishonchli kompaniyalar bilan to‘g‘ridan-to‘g‘ri aloqa
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={150}>
            <div className="flex h-full flex-col justify-between rounded-3xl bg-baby-200 p-8">
              <Handshake className="size-9 text-ink-900" strokeWidth={1.6} />
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink-900">Shaffof to‘lovlar</h3>
                <p className="mt-2 text-ink-700">
                  Mehnat shartnomasi imzolanmaguncha hech qanday to‘lov talab qilinmaydi.
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={200}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-ink-900/8 bg-white p-8">
              <Headset className="size-9 text-orange-600" strokeWidth={1.6} />
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink-900">24/7 yordam</h3>
                <p className="mt-2 text-muted-foreground">
                  Telegram orqali 1 soat ichida javob. Ishga joylashgandan keyin ham yoningizdamiz.
                </p>
              </div>
            </div>
          </Reveal>
          <Reveal className="md:col-span-2" delay={250}>
            <div className="flex h-full flex-col justify-between rounded-3xl border border-ink-900/8 bg-tint-100 p-8">
              <MapPin className="size-9 text-ink-900" strokeWidth={1.6} />
              <div>
                <h3 className="font-display text-2xl font-semibold text-ink-900">Namanganda ofis</h3>
                <p className="mt-2 text-ink-700">
                  Uydan uzoqqa bormang — barcha hujjatlarni shu yerda topshiring.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ───────────────────────── PROCESS ───────────────────────── */}
      <section className="relative overflow-hidden bg-baby-100 py-20 sm:py-28">
        <div className="pointer-events-none absolute inset-0 bg-dots opacity-50" />
        <div className="container-page relative">
          <SectionHeading
            eyebrow="Jarayon"
            title={
              <>
                Jarayon qanday <Accent>ishlaydi?</Accent>
              </>
            }
            text="4 ta oddiy qadam orqali maqsadingizga erishing."
          >
            <Button asChild variant="ink">
              <Link href="/guide">
                To‘liq qo‘llanma
                <ArrowRight />
              </Link>
            </Button>
          </SectionHeading>
          <div className="mt-14">
            <ProcessCompact />
          </div>
        </div>
      </section>

      {/* ───────────────────────── SERVICES ───────────────────────── */}
      <section className="container-page py-20 sm:py-28">
        <SectionHeading
          eyebrow="Xizmatlar"
          title={
            <>
              Bizning <Accent>xizmatlar</Accent>
            </>
          }
          text="Sizga kerak bo‘lgan barcha yordam bir joyda — hujjatdan tortib xorijda ishga joylashguncha."
        >
          <Button asChild variant="outline">
            <Link href="/services">
              Barcha xizmatlar
              <ArrowUpRight />
            </Link>
          </Button>
        </SectionHeading>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 100}>
              <Link href="/services" className="block h-full">
                <ServiceCard service={s} index={i} />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ───────────────────────── WARNING ───────────────────────── */}
      <section className="container-page">
        <Reveal effect="zoom">
          <div className="relative flex flex-col gap-6 overflow-hidden rounded-3xl border-2 border-dashed border-orange-300 bg-orange-50 p-8 sm:flex-row sm:items-center sm:p-10">
            <span className="grid size-16 shrink-0 place-items-center rounded-2xl bg-primary">
              <AlertTriangle className="size-8 text-ink-900" />
            </span>
            <div className="flex-1">
              <h3 className="font-display text-2xl font-semibold text-ink-900">
                Firibgarlardan ogoh bo‘ling!
              </h3>
              <p className="mt-2 max-w-2xl text-ink-700">
                “Oson ish”, “kafolatli viza” va’dalariga ishonmang. Shartnomasiz pul to‘lamang. Shubha
                tug‘ilsa — bizga yozing, bepul tekshirib beramiz.
              </p>
            </div>
            <Button asChild variant="ink">
              <Link href="/blog">
                Batafsil
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </Reveal>
      </section>

      {/* ───────────────────────── BLOG ───────────────────────── */}
      <section className="container-page py-20 sm:py-28">
        <SectionHeading
          eyebrow="Blog"
          title={
            <>
              So‘nggi <Accent>yangiliklar</Accent>
            </>
          }
          text="Eng so‘nggi yangilik va e’lonlarimiz bilan tanishing."
        >
          <Button asChild variant="outline">
            <Link href="/blog">
              Barcha bloglar
              <ArrowUpRight />
            </Link>
          </Button>
        </SectionHeading>

        <div className="mt-14 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <Link
              href={`/blog/${featured.slug}`}
              className="group relative flex h-full min-h-[420px] flex-col justify-end overflow-hidden rounded-3xl bg-ink-900 p-8 text-white sm:p-10"
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-orange-500/50 via-ink-900 to-ink-900 transition-transform duration-700 group-hover:scale-110" />
              <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" />
              <span
                aria-hidden
                className="pointer-events-none absolute top-6 right-8 font-display text-[160px] leading-none font-bold text-white/[0.06]"
              >
                NMA
              </span>
              <div className="relative">
                <Badge variant="default">{featured.category}</Badge>
                <h3 className="mt-5 font-display text-3xl font-semibold sm:text-4xl">{featured.title}</h3>
                <p className="mt-3 max-w-md text-white/65">{featured.excerpt}</p>
                <span className="mt-6 flex items-center gap-2 text-sm text-white/55">
                  <CalendarDays className="size-4" />
                  {formatDate(featured.date)}
                </span>
              </div>
            </Link>
          </Reveal>
          <div className="flex flex-col gap-5">
            {rest.map((p, i) => (
              <Reveal key={p.slug} delay={100 + i * 100} effect="left">
                <Link
                  href={`/blog/${p.slug}`}
                  className="group flex gap-5 rounded-3xl border border-ink-900/8 bg-white p-6 transition-all duration-500 hover:border-orange-300 hover:shadow-[0_20px_50px_-28px_rgb(11_32_39/0.35)]"
                >
                  <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-orange-50 text-orange-600 transition-colors group-hover:bg-primary group-hover:text-ink-900">
                    <AlertTriangle className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-orange-700">
                      {p.category} · {formatDate(p.date)}
                    </p>
                    <h3 className="mt-1.5 font-display text-lg leading-snug font-semibold text-ink-900">
                      {p.title}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{p.excerpt}</p>
                  </div>
                  <ArrowUpRight className="ml-auto size-5 shrink-0 text-ink-900/30 transition-all group-hover:text-ink-900 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ───────────────────────── LOCATION ───────────────────────── */}
      <section className="container-page">
        <div className="grid overflow-hidden rounded-3xl border border-ink-900/8 bg-white lg:grid-cols-[1fr_1.2fr]">
          <div className="p-8 sm:p-12">
            <Eyebrow>Bizning manzil</Eyebrow>
            <h2 className="mt-4 text-4xl font-semibold text-ink-900 sm:text-5xl">
              Ofisimizga <Accent>tashrif</Accent> buyuring
            </h2>
            <p className="mt-4 text-muted-foreground">
              Ofisimizga tashrif buyuring yoki biz bilan bog‘laning.
            </p>
            <ul className="mt-10 space-y-6">
              {[
                {
                  Icon: MapPin,
                  label: "Manzil",
                  value: site.address,
                  sub: site.landmark,
                  href: site.mapUrl,
                },
                { Icon: Phone, label: "Telefon", value: site.phones[0].label, href: site.phones[0].href },
                { Icon: Mail, label: "Email", value: site.email, href: `mailto:${site.email}` },
                { Icon: Clock, label: "Ish vaqti", value: `${site.hours.days}, ${site.hours.time}` },
              ].map(({ Icon, label, value, sub, href }, i) => (
                <Reveal as="li" key={label} delay={i * 80} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-baby-100">
                    <Icon className="size-5 text-ink-900" />
                  </span>
                  <div>
                    <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                      {label}
                    </p>
                    {href ? (
                      <a
                        href={href}
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel="noopener noreferrer"
                        className="mt-1 block font-semibold text-ink-900 transition hover:text-orange-600"
                      >
                        {value}
                      </a>
                    ) : (
                      <p className="mt-1 font-semibold text-ink-900">{value}</p>
                    )}
                    {sub && <p className="mt-0.5 text-sm text-muted-foreground">{sub}</p>}
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>
          <div className="relative min-h-[380px] bg-tint-100">
            <iframe
              title="Best Globalize Namangan ofisi xaritada"
              src={site.mapEmbed}
              className="absolute inset-0 size-full grayscale-[35%] contrast-[1.05]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
