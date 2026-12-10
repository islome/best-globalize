import type { Metadata } from "next";
import { KeyRound, Phone, ShieldCheck } from "lucide-react";

import { site } from "@/lib/site";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHero } from "@/components/site/page-hero";
import { Accent } from "@/components/site/section";
import { Reveal } from "@/components/site/reveal";
import { StatusForm } from "@/components/site/status-form";

export const metadata: Metadata = {
  title: "Arizam qayerda?",
  description: "Telefon raqamingiz va ariza kodingiz bilan arizangiz qaysi bosqichda ekanini ko‘ring.",
  robots: { index: false },
};

export default function StatusPage() {
  return (
    <>
      <PageHero
        eyebrow="Ariza holati"
        crumbs={[{ label: "Arizam qayerda?" }]}
        title={
          <>
            Arizangiz <Accent>qayerda?</Accent>
          </>
        }
        text="Telefon raqamingiz va ariza kodingizni kiriting — arizangiz qaysi bosqichda ekanini darhol ko‘rasiz."
      />
      <section className="container-page grid items-start gap-12 py-16 sm:py-24 lg:grid-cols-[1.3fr_1fr]">
        <Reveal effect="zoom">
          <Card className="border-ink-900/8 p-2 shadow-[0_40px_80px_-40px_rgb(11_32_39/0.4)] sm:p-4">
            <CardHeader>
              <CardTitle className="text-3xl">Holatni tekshirish</CardTitle>
              <CardDescription>Ikkala maydonni to‘ldiring.</CardDescription>
            </CardHeader>
            <CardContent>
              <StatusForm />
            </CardContent>
          </Card>
        </Reveal>

        <ul className="space-y-4">
          {[
            { Icon: KeyRound, t: "Kod qayerda?", s: "Ariza yuborilgandan keyin ekranda 6 belgili kod chiqadi." },
            { Icon: ShieldCheck, t: "Ma’lumotlaringiz himoyalangan", s: "Holat faqat telefon raqam va kod mos kelganda ko‘rinadi." },
            { Icon: Phone, t: site.phones[0].label, s: `Kodni unutdingizmi? Qo‘ng‘iroq qiling · ${site.hours.time}` },
          ].map(({ Icon, t, s }, i) => (
            <Reveal as="li" key={t} delay={120 + i * 80} className="flex items-center gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-ink-900/5">
                <Icon className="size-5 text-orange-600" />
              </span>
              <div>
                <p className="font-semibold text-ink-900">{t}</p>
                <p className="text-sm text-muted-foreground">{s}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>
    </>
  );
}
