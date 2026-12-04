import type { Metadata } from "next";

import { getCountries } from "@/lib/countries";
import { PageHero } from "@/components/site/page-hero";
import { Accent } from "@/components/site/section";
import { VacancyExplorer } from "@/components/site/vacancy-explorer";
import { CtaBanner } from "@/components/site/cta-banner";

export const metadata: Metadata = {
  title: "Vakansiyalar",
  description:
    "Chet eldagi ochiq vakansiyalar: lavozim, maosh, yashash joyi, ish vaqti va talablar — davlat bo‘yicha saralangan.",
};

export default async function VacanciesPage() {
  const countries = await getCountries();
  const vacancies = countries.flatMap((c) => c.vacancies);

  return (
    <>
      <PageHero
        eyebrow="Vakansiyalar"
        crumbs={[{ label: "Vakansiyalar" }]}
        title={
          <>
            Ochiq <Accent>vakansiyalar</Accent>
          </>
        }
        text="Hamkor ish beruvchilarning amaldagi takliflari: maosh, yashash joyi, ish vaqti va talablar. Davlatni tanlang va o‘zingizga mos ishni toping."
      />
      <section className="container-page py-16 sm:py-20">
        <VacancyExplorer
          vacancies={vacancies}
          countries={countries.map(({ id, name, flag }) => ({ id, name, flag }))}
        />
        <p className="mt-8 text-sm text-muted-foreground">
          * Maosh va shartlar ish beruvchi tomonidan o‘zgartirilishi mumkin. Aniq ma’lumot uchun biz bilan bog‘laning.
        </p>
      </section>
      <CtaBanner />
    </>
  );
}
