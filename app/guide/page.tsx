import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  FileCheck2,
  HandCoins,
  IdCard,
  type LucideIcon,
  Phone,
  Stethoscope,
  UserX,
} from "lucide-react";

import { documents, site, warnings } from "@/lib/site";

/** One icon per warning, matched by its title. */
const warningIcons: Record<(typeof warnings)[number]["title"], LucideIcon> = {
  "Pasport muddati": IdCard,
  "Ma’lumotlar mosligi": FileCheck2,
  "Tibbiy ma’lumotnoma": Stethoscope,
  "Noma’lum vositachilar": UserX,
  "Oldindan to‘lov": HandCoins,
};
import { getCountries } from "@/lib/countries";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PageHero } from "@/components/site/page-hero";
import { Accent, SectionHeading } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { ProcessTimeline } from "@/components/site/process";
import { TelegramIcon } from "@/components/site/brand-icons";

export const metadata: Metadata = {
  title: "Qo‘llanma",
  description:
    "Xorijga ishlashga chiqish bo‘yicha qadamma-qadam yo‘riqnoma: bosqichlar, muddatlar, davlatlar jadvali, hujjatlar ro‘yxati va muhim ogohlantirishlar.",
};

export default async function GuidePage() {
  const table = await getCountries();

  return (
    <>
      <PageHero
        eyebrow="Qo‘llanma"
        crumbs={[{ label: "Qo‘llanma" }]}
        title={
          <>
            Xorijga ishlashga chiqish — <Accent>qadamma-qadam</Accent>
          </>
        }
        text="Konsultatsiyadan tortib yangi mamlakatda turmush o‘rnatishgacha bo‘lgan butun jarayonni tushuntirdik. Aniq bilmasangiz — biz yordamga tayyormiz."
      >
        <nav aria-label="Sahifa bo‘limlari" className="flex flex-wrap gap-2">
          {[
            ["#jarayon", "Jarayon"],
            ["#davlatlar", "Davlatlar jadvali"],
            ["#ogohlantirish", "Ogohlantirishlar"],
            ["#hujjatlar", "Hujjatlar"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-full border border-ink-900/10 bg-white/70 px-4 py-2 text-sm font-semibold text-ink-700 backdrop-blur transition hover:border-orange-400 hover:text-ink-900"
            >
              {label}
            </a>
          ))}
        </nav>
      </PageHero>

      {/* Process */}
      <section
        id="jarayon"
        className="container-page scroll-mt-28 py-16 sm:py-24"
      >
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <SectionHeading
              eyebrow="Jarayon bosqichlari"
              title={
                <>
                  6 bosqich, <Accent>aniq</Accent> muddatlar
                </>
              }
              text="Har bir bosqichning taxminiy davomiyligi ko‘rsatilgan. Umumiy muddat davlat va elchixonaga bog‘liq."
            />
          </div>
          <ProcessTimeline />
        </div>
      </section>

      {/* Countries table */}
      <section
        id="davlatlar"
        className="scroll-mt-28 bg-baby-100 py-20 sm:py-28"
      >
        <div className="container-page">
          <SectionHeading
            eyebrow="Ommabop mamlakatlar"
            title={
              <>
                Davlatlar <Accent>taqqoslash</Accent> jadvali
              </>
            }
          />
          <Reveal className="mt-12">
            <div className="overflow-hidden rounded-3xl border border-ink-900/8 bg-white shadow-[0_30px_60px_-40px_rgb(11_32_39/0.4)]">
              <Table>
                <TableHeader className="bg-muted/60">
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="pl-6">Mamlakat</TableHead>
                    <TableHead>Ish turlari</TableHead>
                    <TableHead>Maosh</TableHead>
                    <TableHead>Viza muddati</TableHead>
                    <TableHead className="pr-6 text-right">
                      <span className="sr-only">Batafsil</span>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {table.map((c) => (
                    <TableRow key={c.id} className="group">
                      <TableCell className="pl-6">
                        <span className="flex items-center gap-3 font-display text-base font-semibold whitespace-nowrap text-ink-900">
                          <span className="text-2xl">{c.flag}</span>
                          {c.name}
                        </span>
                      </TableCell>
                      <TableCell className="min-w-56 text-ink-700">
                        {c.popular_jobs.join(", ") || "—"}
                      </TableCell>
                      <TableCell>
                        <span className="rounded-full bg-orange-50 px-3 py-1 font-display font-semibold whitespace-nowrap text-orange-700 ring-1 ring-orange-200">
                          {c.salary ?? "So‘rov bo‘yicha"}
                        </span>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-ink-700">
                        {c.visa_duration ?? "Aniqlanadi"}
                      </TableCell>
                      <TableCell className="pr-6 text-right">
                        <Link
                          href={`/countries/${c.id}`}
                          aria-label={`${c.name} haqida batafsil`}
                          className="inline-grid size-9 place-items-center rounded-full border border-ink-900/10 transition group-hover:border-transparent group-hover:bg-primary"
                        >
                          <ArrowUpRight className="size-4" />
                        </Link>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
                <TableCaption className="mb-5">
                  Maosh va viza muddatlari taxminiy. Aniq ma’lumot uchun biz
                  bilan bog‘laning.
                </TableCaption>
              </Table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Warnings + documents */}
      <section className="container-page grid gap-8 py-20 sm:py-28 lg:grid-cols-2">
        <div id="ogohlantirish" className="scroll-mt-28">
          <SectionHeading
            eyebrow="Diqqat"
            title={
              <>
                Muhim <Accent>ogohlantirishlar</Accent>
              </>
            }
          />
          <ul className="mt-10 space-y-3">
            {warnings.map((w, i) => {
              const Icon = warningIcons[w.title];
              return (
                <Reveal as="li" key={w.title} delay={i * 80}>
                  <div className="flex gap-4 rounded-2xl border border-orange-200 bg-orange-50/60 p-5 transition hover:bg-orange-50">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary">
                      <Icon className="size-5 text-ink-900" />
                    </span>
                    <div>
                      <p className="font-display font-semibold text-ink-900">
                        {w.title}
                      </p>
                      <p className="mt-1 text-sm text-ink-700">{w.text}</p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>

        <div id="hujjatlar" className="scroll-mt-28">
          <Reveal effect="right">
            <Card className="h-full gap-4 border-transparent bg-ink-900 text-white">
              <CardHeader>
                <CardTitle className="text-3xl text-white">
                  Asosiy hujjatlar ro‘yxati
                </CardTitle>
                <p className="text-sm text-white/55">
                  Ro‘yxat davlatga qarab farq qilishi mumkin.
                </p>
              </CardHeader>
              <CardContent>
                <ol className="divide-y divide-white/10">
                  {documents.map((d, i) => (
                    <li key={d} className="flex items-start gap-4 py-3.5">
                      <span className="font-display text-xs font-bold text-orange-400 tabular-nums">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="flex-1 text-sm text-white/85">{d}</span>
                      <CheckCircle2 className="size-4 shrink-0 text-baby-300" />
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>
          </Reveal>
        </div>
      </section>

      {/* Questions */}
      <section className="container-page pb-20 sm:pb-28">
        <Reveal effect="zoom">
          <div className="relative overflow-hidden rounded-[2rem] bg-baby-200 px-6 py-14 text-center sm:px-14">
            <div className="pointer-events-none absolute inset-0 bg-dots opacity-60" />
            <h2 className="relative text-4xl font-semibold text-ink-900 sm:text-5xl">
              Savolingiz <Accent>bormi?</Accent>
            </h2>
            <p className="relative mx-auto mt-4 max-w-lg text-ink-700">
              Qo‘ng‘iroq qiling yoki yozing — mutaxassislarimiz barcha
              savollaringizga javob beradi.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild variant="ink" size="lg">
                <a href={site.phones[0].href}>
                  <Phone />
                  Qo‘ng‘iroq qilish
                </a>
              </Button>
              <Button asChild size="lg">
                <a
                  href={site.socials.telegramChat}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <TelegramIcon className="size-4" />
                  Telegram orqali yozish
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/register">Ma’lumot qoldirish</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
}
