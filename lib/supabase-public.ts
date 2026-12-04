/**
 * Read-only Supabase REST helper using the public anon / publishable key.
 * Only for tables whose RLS allows public reads (countries).
 */
export async function supabaseSelect<T>(path: string): Promise<T[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY are not set");

  const headers: Record<string, string> = { apikey: key };
  // Legacy anon keys are JWTs and go in Authorization too; new `sb_publishable_…` keys must not.
  if (!key.startsWith("sb_")) headers.Authorization = `Bearer ${key}`;

  const res = await fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, { headers });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`Supabase GET ${path.split("?")[0]} failed (${res.status}): ${detail}`);
  }
  return (await res.json()) as T[];
}
