import type { Metadata } from "next";
import { Suspense } from "react";
import { Clock, Phone, ShieldCheck } from "lucide-react";

import { site } from "@/lib/site";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accent, Eyebrow } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { LeadForm, LeadFormSkeleton } from "@/components/site/lead-form";
import { getCountries } from "@/lib/countries";
import type { LeadVacancy } from "@/lib/leads";

export const metadata: Metadata = {
  title: "Ma’lumot qoldirish",
  description: "Ma’lumotlaringizni qoldiring — 24 soat ichida siz bilan bog‘lanamiz.",
};

export default function RegisterPage({ searchParams }: PageProps<"/register">) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-baby-100 via-baby-50 to-white pt-36 pb-24 sm:pt-44">
      <div className="pointer-events-none absolute inset-0 bg-dots mask-fade-b opacity-60" />
      <div className="pointer-events-none absolute -top-20 -left-20 size-[460px] rounded-full bg-orange-300/30 blur-[110px]" />

      <div className="container-page relative grid items-start gap-12 lg:grid-cols-[1fr_1.1fr]">
        <div className="lg:sticky lg:top-36">
          <Reveal>
            <Eyebrow>Ro‘yxatdan o‘tish</Eyebrow>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-5 text-5xl leading-[1.02] font-semibold text-ink-900 sm:text-6xl">
              Birinchi qadamni <Accent>bugun</Accent> qo‘ying
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              Ma’lumotlaringizni qoldiring — mutaxassisimiz 24 soat ichida siz bilan bog‘lanadi.
            </p>
          </Reveal>
          <ul className="mt-10 space-y-4">
            {[
              { Icon: Clock, t: "24 soat ichida javob", s: "Telegram orqali — 1 soat ichida" },
              { Icon: ShieldCheck, t: "Birinchi konsultatsiya bepul", s: "Hech qanday oldindan to‘lov yo‘q" },
              { Icon: Phone, t: site.phones[0].label, s: `${site.hours.days}, ${site.hours.time}` },
            ].map(({ Icon, t, s }, i) => (
              <Reveal as="li" key={t} delay={220 + i * 80} className="flex items-center gap-4">
                <span className="grid size-12 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-ink-900/5">
                  <Icon className="size-5 text-orange-600" />
                </span>
                <div>
                  <p className="font-semibold text-ink-900">{t}</p>
                  <p className="text-sm text-muted-foreground">{s}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        <Reveal effect="zoom" delay={150}>
          <Card className="border-ink-900/8 p-2 shadow-[0_40px_80px_-40px_rgb(11_32_39/0.4)] sm:p-4">
            <CardHeader>
              <CardTitle className="text-3xl">Ariza</CardTitle>
              <CardDescription>Barcha maydonlarni to‘ldiring.</CardDescription>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<LeadFormSkeleton />}>
                <RegisterForm searchParams={searchParams} />
              </Suspense>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}

/** `/register?vakansiya=<vacancy id>` turns the form into an application for that vacancy. */
async function RegisterForm({ searchParams }: { searchParams: PageProps<"/register">["searchParams"] }) {
  const raw = (await searchParams).vakansiya;
  const id = typeof raw === "string" ? raw : undefined;

  let vacancy: LeadVacancy | undefined;
  if (id) {
    for (const c of await getCountries()) {
      const v = c.vacancies.find((v) => v.id === id);
      if (v) vacancy = { id: v.id, title: v.title, country: c.name, flag: c.flag, salary: v.salary };
    }
  }
  return <LeadForm vacancy={vacancy} />;
}
