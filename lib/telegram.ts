/**
 * Server-only helpers for the Telegram lead-alert bot.
 *
 * Who receives leads:
 *   - admins: TELEGRAM_ADMIN_CHAT_ID (one or more ids, comma-separated)
 *   - subscribers: people who redeemed a one-time code the admin generated with /code
 *     (stored in Supabase `telegram_subscribers`, see supabase/telegram_subscribers.sql)
 *
 * Never import this from a client component: it reads the bot token and the Supabase secret key.
 */
import { createHash, randomInt } from "node:crypto";

const API = "https://api.telegram.org";

/** Code alphabet without look-alike characters (0/O, 1/I/L). */
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const INVITE_TTL_HOURS = 24;

// ---------------------------------------------------------------- config

function botToken() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  return token;
}

export function adminChatIds(): string[] {
  return (process.env.TELEGRAM_ADMIN_CHAT_ID ?? "").split(/[,\s]+/).filter(Boolean);
}

export function isAdmin(chatId: number | string) {
  return adminChatIds().includes(String(chatId));
}

// ---------------------------------------------------------------- Telegram API

export async function sendMessage(
  chatId: number | string,
  text: string,
  extra: Record<string, unknown> = {}
) {
  const res = await fetch(`${API}/bot${botToken()}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      link_preview_options: { is_disabled: true },
      ...extra,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    throw new Error(`chat ${chatId}: sendMessage failed (${res.status}): ${detail}`);
  }
}

let botUsername: string | undefined;
export async function getBotUsername() {
  if (botUsername) return botUsername;
  const res = await fetch(`${API}/bot${botToken()}/getMe`, { cache: "no-store" });
  const data = (await res.json()) as { ok: boolean; result?: { username?: string } };
  botUsername = data.result?.username;
  return botUsername;
}

export function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// ---------------------------------------------------------------- Supabase (service role)

function db(path: string, init: RequestInit & { prefer?: string } = {}) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set");

  const headers: Record<string, string> = { apikey: key, "Content-Type": "application/json" };
  // Legacy service_role keys are JWTs and go in Authorization too; new `sb_secret_…` keys must not.
  if (!key.startsWith("sb_")) headers.Authorization = `Bearer ${key}`;
  if (init.prefer) headers.Prefer = init.prefer;

  return fetch(`${url.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...init,
    headers,
    cache: "no-store",
  }).then(async (res) => {
    if (!res.ok) {
      const detail = await res.text().catch(() => "");
      throw new Error(`Supabase ${init.method ?? "GET"} ${path.split("?")[0]} failed (${res.status}): ${detail}`);
    }
    const body = await res.text();
    return body ? JSON.parse(body) : null;
  });
}

export type Subscriber = { chat_id: number; name: string | null; username: string | null; created_at: string };

export async function listSubscribers(): Promise<Subscriber[]> {
  return db("telegram_subscribers?select=*&order=created_at.asc");
}

export async function addSubscriber(s: Omit<Subscriber, "created_at">) {
  await db("telegram_subscribers?on_conflict=chat_id", {
    method: "POST",
    prefer: "resolution=merge-duplicates,return=minimal",
    body: JSON.stringify([s]),
  });
}

/** Returns the removed row, or null if that chat wasn't subscribed. */
export async function removeSubscriber(chatId: number | string): Promise<Subscriber | null> {
  const rows: Subscriber[] = await db(`telegram_subscribers?chat_id=eq.${encodeURIComponent(String(chatId))}`, {
    method: "DELETE",
    prefer: "return=representation",
  });
  return rows[0] ?? null;
}

// ---------------------------------------------------------------- invite codes

function hashCode(code: string) {
  return createHash("sha256").update(code).digest("hex");
}

/** Uppercases and strips everything except code characters, so "abcd efgh" == "ABCD-EFGH". */
export function normalizeCode(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

/** Creates a new random, single-use code. Only its hash is stored. */
export async function createInvite(adminChatId: number) {
  const raw = Array.from({ length: 8 }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");
  const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 3600_000);
  await db("telegram_invites", {
    method: "POST",
    prefer: "return=minimal",
    body: JSON.stringify([{ code_hash: hashCode(raw), created_by: adminChatId, expires_at: expiresAt.toISOString() }]),
  });
  return { code: `${raw.slice(0, 4)}-${raw.slice(4)}`, expiresAt };
}

/**
 * Atomically marks the code as used. Returns true only if it existed, was unused and not expired —
 * so the same code can never be redeemed twice, even by two people at the same moment.
 */
export async function redeemInvite(code: string, chatId: number): Promise<boolean> {
  const normalized = normalizeCode(code);
  if (normalized.length !== 8) return false;
  const now = new Date().toISOString();
  const rows: unknown[] = await db(
    `telegram_invites?code_hash=eq.${hashCode(normalized)}&used_at=is.null&expires_at=gt.${encodeURIComponent(now)}`,
    {
      method: "PATCH",
      prefer: "return=representation",
      body: JSON.stringify({ used_by: chatId, used_at: now }),
    }
  );
  return rows.length === 1;
}

// ---------------------------------------------------------------- lead fan-out

/**
 * Sends `text` to every admin and subscriber. Resolves if at least one got it;
 * per-recipient failures are logged. A subscriber who blocked the bot is removed automatically.
 */
export async function broadcast(text: string) {
  const ids = new Set(adminChatIds());
  try {
    for (const s of await listSubscribers()) ids.add(String(s.chat_id));
  } catch (err) {
    // Subscriber table unreachable → still alert the admins.
    console.error("[telegram] could not load subscribers:", err);
  }
  if (ids.size === 0) throw new Error("No Telegram recipients (set TELEGRAM_ADMIN_CHAT_ID)");

  const results = await Promise.allSettled(
    [...ids].map(async (id) => {
      try {
        await sendMessage(id, text);
      } catch (err) {
        if (!isAdmin(id) && /\b(403|bot was blocked|user is deactivated|chat not found)\b/i.test(String(err))) {
          await removeSubscriber(id).catch(() => {});
        }
        throw err;
      }
    })
  );

  const failed = results.filter((r): r is PromiseRejectedResult => r.status === "rejected");
  for (const f of failed) console.error("[telegram]", f.reason);
  if (failed.length === results.length) throw new Error("Telegram: no recipient received the message");
}
