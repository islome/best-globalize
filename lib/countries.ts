/**
 * Countries (and their vacancies) come from Supabase `public.countries` (readable with the public anon key).
 * Results are cached with `use cache` and refreshed every few minutes, so edits made in
 * Supabase show up on the site without a redeploy. Call `revalidateTag("countries")` to refresh at once.
 */
import { cacheLife, cacheTag } from "next/cache";

import { supabaseSelect } from "@/lib/supabase-public";
import { parseVacancies, type Vacancy } from "@/lib/vacancies";

export type ProcessStep = { step: number; title: string; duration: string | null; description: string | null };

export type Country = {
  /** Row id, also the URL slug: /countries/<id> */
  id: string;
  name: string;
  name_en: string | null;
  flag: string;
  /** Two-letter code derived from the flag emoji (e.g. 🇵🇱 → "PL"), used as a decorative watermark */
  code: string;
  short_description: string | null;
  full_description: string | null;
  salary: string | null;
  visa_duration: string | null;
  visa_success: string | null;
  language: string | null;
  currency: string | null;
  background_image: string | null;
  req_age: string | null;
  req_education: string | null;
  req_language: string | null;
  req_experience: string | null;
  salary_min: number | null;
  salary_max: number | null;
  tax_rate: string | null;
  life_housing: string | null;
  life_transport: string | null;
  life_food: string | null;
  life_healthcare: string | null;
  popular_jobs: string[];
  benefits: string[];
  documents: string[];
  process: ProcessStep[];
  /** Open vacancies, from the `vacancies` jsonb column */
  vacancies: Vacancy[];
  created_at: string;
};

type Row = Record<string, unknown>;

const text = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : null);
const list = (v: unknown) => (Array.isArray(v) ? v.map(text).filter((s): s is string => s !== null) : []);

function flagToCode(flag: string) {
  const letters = [...flag]
    .map((ch) => ch.codePointAt(0)! - 0x1f1e6)
    .filter((n) => n >= 0 && n < 26)
    .map((n) => String.fromCharCode(65 + n));
  return letters.join("");
}

function toCountry(r: Row): Country {
  const flag = text(r.flag) ?? "🏳️";
  const process = (Array.isArray(r.process) ? r.process : [])
    .map((p: Row, i: number) => ({
      step: typeof p.step === "number" ? p.step : i + 1,
      title: text(p.title) ?? "",
      duration: text(p.duration),
      description: text(p.description),
    }))
    .filter((p) => p.title !== "")
    .sort((a, b) => a.step - b.step);

  return {
    id: String(r.id),
    name: text(r.name) ?? String(r.id),
    name_en: text(r.name_en),
    flag,
    code: flagToCode(flag),
    short_description: text(r.short_description),
    full_description: text(r.full_description),
    salary: text(r.salary),
    visa_duration: text(r.visa_duration),
    visa_success: text(r.visa_success),
    language: text(r.language),
    currency: text(r.currency),
    background_image: text(r.background_image),
    req_age: text(r.req_age),
    req_education: text(r.req_education),
    req_language: text(r.req_language),
    req_experience: text(r.req_experience),
    salary_min: num(r.salary_min),
    salary_max: num(r.salary_max),
    tax_rate: text(r.tax_rate),
    life_housing: text(r.life_housing),
    life_transport: text(r.life_transport),
    life_food: text(r.life_food),
    life_healthcare: text(r.life_healthcare),
    popular_jobs: list(r.popular_jobs),
    benefits: list(r.benefits),
    documents: list(r.documents),
    process,
    vacancies: parseVacancies(String(r.id), r.vacancies),
    created_at: String(r.created_at ?? ""),
  };
}

export async function getCountries(): Promise<Country[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("countries");

  const rows = await supabaseSelect<Row>("countries?select=*&order=created_at.asc");
  return rows.map(toCountry);
}

export async function getCountry(id: string) {
  const countries = await getCountries();
  return countries.find((c) => c.id === id);
}
