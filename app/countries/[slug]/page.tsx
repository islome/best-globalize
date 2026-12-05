import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Bus,
  CheckCircle2,
  Clock3,
  GraduationCap,
  HeartPulse,
  Home,
  Languages,
  Percent,
  Sparkles,
  UserRound,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";

import { documents as defaultDocuments, site, steps } from "@/lib/site";
import { getCountries, getCountry } from "@/lib/countries";
import { VacancyCard } from "@/components/site/vacancy-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Reveal } from "@/components/site/reveal";
import { Accent, Eyebrow } from "@/components/site/section";
import { CountryCard } from "@/components/site/country-card";
import { CtaBanner } from "@/components/site/cta-banner";
import { TelegramIcon } from "@/components/site/brand-icons";

export async function generateStaticParams() {
  const countries = await getCountries();
  // Cache Components needs at least one param; unknown slugs still render on demand.
  return countries.length > 0 ? countries.map((c) => ({ slug: c.id })) : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: PageProps<"/countries/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCountry(slug);
  if (!c) return {};
  const jobs = c.popular_jobs.length > 0 ? `: ${c.popular_jobs.slice(0, 4).join(", ")}` : "";
  return {
    title: `${c.name}da ishlash`,
    description: `${c.name}da qonuniy ish${jobs}. ${c.short_description ?? ""}`.trim(),
    openGraph: c.background_image ? { images: [c.background_image] } : undefined,
  };
}

export default function CountryPage({ params }: PageProps<"/countries/[slug]">) {
  return (
    <Suspense fallback={<CountrySkeleton />}>
      <CountryContent params={params} />
    </Suspense>
  );
}

const fmt = (n: number) => n.toLocaleString("en-US");

async function CountryContent({ params }: { params: PageProps<"/countries/[slug]">["params"] }) {
  const { slug } = await params;
  const countries = await getCountries();
  const country = countries.find((c) => c.id === slug);
  if (!country) notFound();
  const vacancies = country.vacancies;

  const others = countries.filter((c) => c.id !== slug).slice(0, 3);

  const facts = [
    { Icon: Wallet, label: "Maosh", value: country.salary ?? "So‘rov bo‘yicha" },
    { Icon: Clock3, label: "Viza muddati", value: country.visa_duration ?? "Aniqlanadi" },
    { Icon: BadgeCheck, label: "Viza olish ehtimoli", value: country.visa_success ?? "—" },
    { Icon: Languages, label: "Til", value: country.language ?? "—" },
  ];

  const requirements = [
    { Icon: UserRound, label: "Yosh", value: country.req_age },
    { Icon: GraduationCap, label: "Ma’lumot", value: country.req_education },
    { Icon: Languages, label: "Til bilish", value: country.req_language },
    { Icon: BriefcaseBusiness, label: "Ish tajribasi", value: country.req_experience },
  ].filter((r) => r.value);

  const salaryRange =
    country.salary_min && country.salary_max
      ? `${fmt(country.salary_min)} – ${fmt(country.salary_max)}`
      : country.salary_min
        ? `${fmt(country.salary_min)} dan`
        : country.salary_max
          ? `${fmt(country.salary_max)} gacha`
          : null;

  const money = [
    { Icon: Wallet, label: "Maosh oralig‘i", value: salaryRange && `${salaryRange}${country.currency ? ` (${country.currency})` : ""}` },
    { Icon: Percent, label: "Soliq", value: country.tax_rate },
  ].filter((m) => m.value);

  const living = [
    { Icon: Home, label: "Turar joy", value: country.life_housing },
    { Icon: Bus, label: "Transport", value: country.life_transport },
    { Icon: UtensilsCrossed, label: "Oziq-ovqat", value: country.life_food },
    { Icon: HeartPulse, label: "Tibbiyot", value: country.life_healthcare },
  ].filter((l) => l.value);

  const process =
    country.process.length > 0
      ? country.process.map((p, i) => ({
          n: String(i + 1).padStart(2, "0"),
          title: p.title,
          duration: p.duration,
          description: p.description,
        }))
      : steps.map((s) => ({ n: s.n, title: s.title, duration: s.duration, description: null }));

  const docs = country.documents.length > 0 ? country.documents : [...defaultDocuments];

  return (
    <>
      <section className="relative overflow-hidden bg-ink-900 pt-28 pb-20 text-white sm:pt-32">
        {country.background_image && (
          // eslint-disable-next-line @next/next/no-img-element -- image hosts are chosen in Supabase, not known at build time
          <img
            src={country.background_image}
            alt=""
            aria-hidden
            className="pointer-events-none absolute inset-0 size-full object-cover opacity-30"
          />
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink-900 via-ink-900/70 to-ink-900/40" />
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40 mask-fade-b" />
        <div className="pointer-events-none absolute -top-32 -right-20 size-[520px] rounded-full bg-orange-500/30 blur-[120px]" />
        <span
          aria-hidden
          className="pointer-events-none absolute -right-6 bottom-0 font-display text-[38vw] leading-[0.75] font-bold text-white/[0.04] lg:text-[26vw]"
        >
          {country.code}
        </span>

        <div className="container-page relative">
          <Reveal effect="fade">
            <Link
              href="/countries"
              className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
            >
              <ArrowLeft className="size-4" /> Barcha davlatlar
            </Link>
          </Reveal>
          <div className="mt-8 flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex items-center gap-5 sm:gap-7">
                <Reveal effect="zoom" className="shrink-0">
                  <span className="grid size-20 place-items-center rounded-3xl bg-white/10 text-5xl ring-1 ring-white/15 backdrop-blur sm:size-24 sm:text-6xl">
                    {country.flag}
                  </span>
                </Reveal>
                <div className="min-w-0">
                  {country.name_en && (
                    <Reveal delay={100}>
                      <Badge variant="dark">{country.name_en}</Badge>
                    </Reveal>
                  )}
                  <Reveal delay={160}>
                    <h1 className="mt-3 text-5xl font-semibold tracking-tight sm:text-7xl lg:text-8xl">
                      {country.name}
                    </h1>
                  </Reveal>
                </div>
              </div>
              {country.short_description && (
                <Reveal delay={220}>
                  <p className="mt-6 max-w-xl text-lg text-white/65">{country.short_description}</p>
                </Reveal>
              )}
            </div>
            <Reveal delay={300} className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg">
                <Link href="/register">
                  Ariza qoldirish
                  <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline-light">
                <a href={site.socials.telegramChat} target="_blank" rel="noopener noreferrer">
                  <TelegramIcon className="size-4" />
                  Savol berish
                </a>
              </Button>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <section className="container-page -mt-10 relative z-10">
        <div className="grid gap-px overflow-hidden rounded-3xl border border-ink-900/8 bg-ink-900/8 shadow-[0_30px_60px_-30px_rgb(11_32_39/0.3)] sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(({ Icon, label, value }, i) => (
            <Reveal key={label} delay={i * 80} className="bg-white p-7">
              <Icon className="size-6 text-orange-600" />
              <p className="mt-4 text-sm text-muted-foreground">{label}</p>
              <p className="mt-1 font-display text-2xl font-semibold text-ink-900">{value}</p>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          * Maosh va muddatlar taxminiy, vakansiyaga qarab farq qiladi — aniq ma’lumot uchun mutaxassisimizga
          murojaat qiling.
        </p>
      </section>

      {vacancies.length > 0 && (
        <section id="vakansiyalar" className="container-page scroll-mt-28 pt-20 lg:pt-28">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Vakansiyalar</Eyebrow>
              <h2 className="mt-4 text-4xl font-semibold text-ink-900 sm:text-5xl">
                Ochiq <Accent>vakansiyalar</Accent>
                <span className="ml-3 align-middle font-display text-2xl text-muted-foreground">{vacancies.length}</span>
              </h2>
            </div>
            <Button asChild variant="outline">
              <Link href={`/vacancies?davlat=${country.id}`}>
                Barcha vakansiyalar
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {vacancies.map((v, i) => (
              <Reveal key={v.id} delay={(i % 3) * 100}>
                <VacancyCard
                  vacancy={v}
                  country={{ id: country.id, name: country.name, flag: country.flag }}
                  showCountry={false}
                />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <section className="container-page grid gap-10 py-20 lg:grid-cols-[1.3fr_1fr] lg:py-28">
        <div>
          {country.full_description && (
            <div className="mb-16">
              <Eyebrow>Davlat haqida</Eyebrow>
              <p className="mt-5 text-lg leading-relaxed whitespace-pre-line text-ink-700">
                {country.full_description}
              </p>
            </div>
          )}

          {country.popular_jobs.length > 0 && (
            <>
              <Eyebrow>Ish turlari</Eyebrow>
              <h2 className="mt-4 text-4xl font-semibold text-ink-900 sm:text-5xl">
                Qaysi sohalarda <Accent>ish bor?</Accent>
              </h2>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                {country.popular_jobs.map((j, i) => (
                  <Reveal key={`${j}-${i}`} delay={i * 60}>
                    <div className="flex h-full items-center gap-4 rounded-2xl border border-ink-900/8 bg-white p-5 transition hover:border-orange-300">
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-baby-100">
                        <BriefcaseBusiness className="size-5 text-ink-900" />
                      </span>
                      <span className="font-display text-lg font-semibold text-ink-900">{j}</span>
                    </div>
                  </Reveal>
                ))}
              </div>
            </>
          )}

          {country.benefits.length > 0 && (
            <>
              <h3 className="mt-16 font-display text-2xl font-semibold text-ink-900">Afzalliklar</h3>
              <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                {country.benefits.map((b, i) => (
                  <Reveal as="li" key={`${b}-${i}`} delay={i * 60}>
                    <div className="flex h-full items-start gap-3 rounded-2xl bg-orange-50 p-5 text-ink-700 ring-1 ring-orange-100">
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-orange-600" />
                      {b}
                    </div>
                  </Reveal>
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-16 font-display text-2xl font-semibold text-ink-900">Jarayon bosqichlari</h3>
          <ol className="mt-6 grid gap-3">
            {process.map((s, i) => (
              <Reveal as="li" key={`${s.n}-${s.title}`} delay={i * 60}>
                <div className="flex items-start gap-4 rounded-2xl bg-muted p-5">
                  <span className="font-display text-sm font-bold text-orange-600">{s.n}</span>
                  <div>
                    <p className="font-semibold text-ink-900">
                      {s.title}
                      {s.duration && (
                        <span className="ml-2 text-sm font-normal text-muted-foreground">· {s.duration}</span>
                      )}
                    </p>
                    {s.description && <p className="mt-1 text-sm text-muted-foreground">{s.description}</p>}
                  </div>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>

        <Reveal effect="right">
          <div className="sticky top-28 space-y-6">
            {requirements.length > 0 && (
              <Card className="border-ink-900/8">
                <CardHeader>
                  <CardTitle className="text-2xl">Talablar</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-4">
                    {requirements.map(({ Icon, label, value }) => (
                      <div key={label} className="flex items-start gap-3">
                        <Icon className="mt-0.5 size-4 shrink-0 text-orange-600" />
                        <div>
                          <dt className="text-xs text-muted-foreground">{label}</dt>
                          <dd className="font-semibold text-ink-900">{value}</dd>
                        </div>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>
            )}

            <Card className="border-ink-900/8 bg-baby-50">
              <CardHeader>
                <CardTitle className="text-2xl">Kerakli hujjatlar</CardTitle>
                {country.documents.length === 0 && (
                  <p className="text-sm text-muted-foreground">Umumiy ro‘yxat — davlatga qarab farq qilishi mumkin.</p>
                )}
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {docs.map((d) => (
                    <li key={d} className="flex gap-3 text-sm text-ink-700">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-orange-600" />
                      {d}
                    </li>
                  ))}
                </ul>
                <Button asChild variant="ink" className="mt-8 w-full">
                  <Link href="/guide">
                    To‘liq qo‘llanma
                    <ArrowRight />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </Reveal>
      </section>

      {(money.length > 0 || living.length > 0) && (
        <section className="bg-baby-100 py-20 sm:py-24">
          <div className="container-page">
            <Eyebrow>Daromad va xarajatlar</Eyebrow>
            <h2 className="mt-4 text-4xl font-semibold text-ink-900 sm:text-5xl">
              {country.name}da <Accent>yashash</Accent>
            </h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[...money, ...living].map(({ Icon, label, value }, i) => (
                <Reveal key={label} delay={i * 60}>
                  <div className="h-full rounded-2xl border border-ink-900/8 bg-white p-6">
                    <Icon className="size-6 text-orange-600" />
                    <p className="mt-4 text-sm text-muted-foreground">{label}</p>
                    <p className="mt-1 font-semibold text-ink-900">{value}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="container-page pt-20 sm:pt-24">
          <h2 className="text-3xl font-semibold text-ink-900">
            <Accent>Boshqa</Accent> davlatlar
          </h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((c, i) => (
              <Reveal key={c.id} delay={i * 100}>
                <CountryCard country={c} />
              </Reveal>
            ))}
          </div>
        </section>
      )}

      <CtaBanner
        title={`${country.name}ga ishga chiqishni xohlaysizmi?`}
        text="Bepul konsultatsiyaga yoziling — mutaxassisimiz siz uchun mos vakansiyalarni tanlab beradi."
      />
    </>
  );
}

function CountrySkeleton() {
  return (
    <div aria-busy="true" aria-label="Yuklanmoqda">
      <section className="relative overflow-hidden bg-ink-900 pt-36 pb-20 sm:pt-44">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40 mask-fade-b" />
        <div className="container-page relative">
          <div className="h-4 w-32 rounded bg-white/10" />
          <div className="mt-10 size-24 animate-pulse rounded-3xl bg-white/10" />
          <div className="mt-8 h-6 w-20 rounded-full bg-white/10" />
          <div className="mt-4 h-20 w-2/3 max-w-xl animate-pulse rounded-2xl bg-white/10" />
          <div className="mt-6 h-5 w-full max-w-lg rounded bg-white/10" />
        </div>
      </section>
      <div className="container-page relative z-10 -mt-10">
        <div className="h-36 animate-pulse rounded-3xl border bg-white" />
      </div>
    </div>
  );
}
