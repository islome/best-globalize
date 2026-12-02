import type { Metadata } from "next";

import { PageHero } from "@/components/site/page-hero";
import { Accent } from "@/components/site/section";
import { CountryExplorer } from "@/components/site/country-explorer";
import { StatsBand } from "@/components/site/stats-band";
import { CtaBanner } from "@/components/site/cta-banner";

export const metadata: Metadata = {
  title: "Davlatlar",
  description:
    "Ish topish uchun eng yaxshi davlatlar: Germaniya, Polsha, Chexiya, Janubiy Koreya, BAA, Vengriya va boshqalar. Maosh, viza muddati va ish turlari.",
};

export default function CountriesPage() {
  return (
    <>
      <PageHero
        eyebrow="Davlatlar"
        crumbs={[{ label: "Davlatlar" }]}
        title={
          <>
            Ish topish uchun eng <Accent>yaxshi</Accent> davlatlar
          </>
        }
        text="Dunyoning turli burchaklarida qonuniy ish topish va yashash imkoniyati. Har bir davlat haqida batafsil ma’lumot va professional yordam."
      />
      <section className="container-page py-16 sm:py-20">
        <CountryExplorer />
        <p className="mt-8 text-sm text-muted-foreground">
          * Maosh va viza muddatlari taxminiy. Aniq ma’lumot uchun biz bilan bog‘laning.
        </p>
      </section>
      <section className="container-page">
        <StatsBand />
      </section>
      <CtaBanner />
    </>
  );
}
