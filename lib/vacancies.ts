/**
 * Vacancies are stored inside each Supabase `countries` row, in the `vacancies` jsonb column
 * (see supabase/countries_vacancies.sql). This file only describes and parses them.
 */
export type Vacancy = {
  /** Stable key for React: "<country id>-<index>" */
  id: string;
  country_id: string;
  title: string;
  gender: string | null;
  age: string | null;
  housing: string | null;
  food: string | null;
  schedule: string | null;
  language: string | null;
  requirements: string | null;
  salary: string | null;
  overtime: boolean;
  notes: string | null;
};

type Row = Record<string, unknown>;
const text = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v.trim() : null);

/** Parse a country's `vacancies` jsonb value; hides items with `"active": false` or no title. */
export function parseVacancies(countryId: string, value: unknown): Vacancy[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((r): r is Row => typeof r === "object" && r !== null)
    .map((r, i) => ({ r, i }))
    .filter(({ r }) => r.active !== false && text(r.title) !== null)
    .map(({ r, i }) => ({
      id: `${countryId}-${i}`,
      country_id: countryId,
      title: text(r.title)!,
      gender: text(r.gender),
      age: text(r.age),
      housing: text(r.housing),
      food: text(r.food),
      schedule: text(r.schedule),
      language: text(r.language),
      requirements: text(r.requirements),
      salary: text(r.salary),
      overtime: r.overtime === true,
      notes: text(r.notes),
    }));
}
