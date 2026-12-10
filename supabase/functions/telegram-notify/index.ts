import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from "https://esm.sh/@supabase/supabase-js@2"

const BOT_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN")!
const ADMIN_CHAT_ID = Deno.env.get("TELEGRAM_ADMIN_CHAT_ID")!
const TELEGRAM_API = `https://api.telegram.org/bot${BOT_TOKEN}`

// ✅ AUTHENTICATOR CONFIG
const ACCESS_PASSWORD = Deno.env.get("BOT_ACCESS_PASSWORD") ?? "maxfiy2025"

// ─────────────────────────────────────────────
// 💼 VAKANSIYA ARIZALARI
// Saytdagi vakansiya kartasidan kelgan arizalarda users.vacancy_* ustunlari to'ldirilgan bo'ladi
// (supabase/users_vacancy_columns.sql). Oddiy arizalarda ular NULL — xabar avvalgidek qoladi.
// ─────────────────────────────────────────────

/** parse_mode "Markdown" uchun: _ * ` [ belgilarini ekranlaydi, aks holda xabar yuborilmay qoladi. */
function md(v: unknown): string {
  return String(v ?? "").replace(/([_*`\[])/g, "\\$1")
}

function isVacancy(u: any): boolean {
  return !!u?.vacancy_title
}

/** Vakansiya arizasi uchun qo'shimcha qatorlar; oddiy arizada bo'sh satr. */
function vacancyLines(u: any): string {
  if (!isVacancy(u)) return ""
  return (
    `🌍 *Davlat:* ${md(u.vacancy_country)}\n` +
    `💼 *Vakansiya:* ${md(u.vacancy_title)}\n` +
    (u.vacancy_salary ? `💰 *Maosh:* ${md(u.vacancy_salary)}\n` : "")
  )
}

const VACANCY_COLUMNS = "vacancy_country, vacancy_title, vacancy_salary"

/** "🎯 Maqsad" qatori — vakansiya arizasida kerak emas (maqsad aniq: o'sha vakansiya). */
function intentionLine(u: any): string {
  return isVacancy(u) ? "" : `🎯 *Maqsad:* ${u.intention}\n`
}

const MONTHS = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
]

/** Sana Toshkent vaqtida, sodda ko'rinishda: "4-dekabr 2026, 14:30". */
function formatDate(value: string | Date): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Tashkent",
      day: "numeric",
      month: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date(value))
      .map((p) => [p.type, p.value]),
  )
  return `${Number(parts.day)}-${MONTHS[Number(parts.month) - 1]} ${parts.year}, ${parts.hour}:${parts.minute}`
}

// ─────────────────────────────────────────────
// 🔐 AUTH HELPERS (Supabase DB ga asoslangan)
// ─────────────────────────────────────────────

function getSupabase() {
  return createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )
}

async function isAllowed(userId: number): Promise<boolean> {
  const supabase = getSupabase()
  const { data } = await supabase
    .from("allowed_users")
    .select("user_id")
    .eq("user_id", userId)
    .single()
  return !!data
}

async function allowUser(userId: number) {
  const supabase = getSupabase()
  await supabase
    .from("allowed_users")
    .upsert({ user_id: userId })
}

/** Lead alerts and reports go to the admin plus everyone who entered the password. */
async function recipients(): Promise<string[]> {
  const ids = new Set(ADMIN_CHAT_ID.split(",").map((s) => s.trim()).filter(Boolean))
  const { data } = await getSupabase().from("allowed_users").select("user_id")
  for (const r of data ?? []) ids.add(String(r.user_id))
  return [...ids]
}

/** Every Telegram copy of a lead alert as [chat_id, message_id] pairs (users.tg_messages + legacy admin copy). */
function leadCopies(user: any): [string, number][] {
  const copies = new Map<string, number>()
  for (const [chatId, msgId] of Object.entries(user?.tg_messages ?? {})) {
    if (typeof msgId === "number") copies.set(String(chatId), msgId)
  }
  const adminId = ADMIN_CHAT_ID.split(",")[0].trim()
  if (user?.tg_message_id && !copies.has(adminId)) copies.set(adminId, user.tg_message_id)
  return [...copies]
}

/** Rewrites every copy of a lead alert (and optionally one extra message, e.g. a /list result that was clicked). */
async function editLeadCopies(
  user: any,
  text: string,
  replyMarkup: unknown,
  extra?: { chatId: number | string; messageId: number },
) {
  const targets = leadCopies(user)
  if (extra && !targets.some(([c, m]) => c === String(extra.chatId) && m === extra.messageId)) {
    targets.push([String(extra.chatId), extra.messageId])
  }
  await Promise.all(targets.map(([chatId, messageId]) =>
    fetch(`${TELEGRAM_API}/editMessageText`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        message_id: messageId,
        text,
        parse_mode: "Markdown",
        reply_markup: replyMarkup,
      }),
    })
  ))
}

/** Lead flow: kutmoqda → qabul qilindi → yakunlangan. Buttons shown for the current status. */
const ACCEPTED = "qabul qilindi"
function leadButtons(id: unknown, status: string | null | undefined) {
  const accept = { text: "Qabul qilindi 🔵", callback_data: `accept_${id}` }
  const done = { text: "Yakunlash ✔️", callback_data: `done_${id}` }
  if (!status || status === "kutmoqda") return { inline_keyboard: [[accept, done]] }
  if (status === ACCEPTED || status === "ko'rib chiqilmoqda") return { inline_keyboard: [[done]] }
  return { inline_keyboard: [] as unknown[] }
}

// ─────────────────────────────────────────────
// 👑 ADMIN: /code, /list, /remove
// ─────────────────────────────────────────────

const ADMIN_IDS = ADMIN_CHAT_ID.split(",").map((s) => s.trim()).filter(Boolean)
const isAdminId = (id: number | string) => ADMIN_IDS.includes(String(id))

const INVITE_TTL_HOURS = 24
const INVITE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"

function esc(v: unknown): string {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
}

function who(from: any): string {
  const name = [from?.first_name, from?.last_name].filter(Boolean).join(" ") || "Foydalanuvchi"
  return `<b>${esc(name)}</b>${from?.username ? ` (@${esc(from.username)})` : ""}`
}

async function sendHtml(chatId: number | string, text: string) {
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
  })
}

async function notifyAdmins(text: string) {
  await Promise.allSettled(ADMIN_IDS.map((id) => sendHtml(id, text)))
}

/** "abcd efgh" / "ABCD-EFGH" → "ABCDEFGH" */
const normalizeCode = (input: string) => input.toUpperCase().replace(/[^A-Z0-9]/g, "")

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("")
}

/** Marks the code used — only if it exists, is unused and not expired. One code = one person. */
async function redeemInvite(input: string, userId: number): Promise<boolean> {
  const code = normalizeCode(input)
  if (code.length !== 8) return false
  const now = new Date().toISOString()
  const { data } = await getSupabase()
    .from("telegram_invites")
    .update({ used_by: userId, used_at: now })
    .eq("code_hash", await sha256(code))
    .is("used_at", null)
    .gt("expires_at", now)
    .select("code_hash")
  return (data?.length ?? 0) === 1
}

async function handleCreateCode(chatId: number, adminId: number) {
  const bytes = crypto.getRandomValues(new Uint8Array(8))
  const raw = Array.from(bytes, (b) => INVITE_ALPHABET[b % INVITE_ALPHABET.length]).join("")
  const expiresAt = new Date(Date.now() + INVITE_TTL_HOURS * 3600_000)

  const { error } = await getSupabase()
    .from("telegram_invites")
    .insert({ code_hash: await sha256(raw), created_by: adminId, expires_at: expiresAt.toISOString() })
  if (error) {
    console.error("create invite:", error)
    await sendHtml(chatId, "⚠️ Kod yaratib bo'lmadi. Keyinroq qayta urinib ko'ring.")
    return
  }

  const code = `${raw.slice(0, 4)}-${raw.slice(4)}`
  const me = await fetch(`${TELEGRAM_API}/getMe`).then((r) => r.json()).catch(() => null)
  const link = me?.result?.username ? `https://t.me/${me.result.username}?start=${raw}` : null

  await sendHtml(
    chatId,
    `🔑 <b>Yangi bir martalik kod</b>\n\n<code>${code}</code>\n\n` +
      (link ? `Havola (bir bosishda kiradi):\n${link}\n\n` : "") +
      `⏳ ${INVITE_TTL_HOURS} soat amal qiladi, faqat 1 kishi ishlata oladi.`,
  )
}

async function handleListUsers(chatId: number) {
  const { data } = await getSupabase()
    .from("allowed_users")
    .select("user_id, created_at")
    .order("created_at", { ascending: true })

  const users = data ?? []
  if (users.length === 0) {
    await sendHtml(chatId, "📭 Hozircha hech kim yo'q. /code bilan kod yarating.")
    return
  }

  // Names come from Telegram (allowed_users stores only the id).
  const lines = await Promise.all(users.map(async (u: any) => {
    const chat = await fetch(`${TELEGRAM_API}/getChat?chat_id=${u.user_id}`)
      .then((r) => r.json()).then((j) => j?.result).catch(() => null)
    const name = [chat?.first_name, chat?.last_name].filter(Boolean).join(" ") || "—"
    const tag = chat?.username ? ` (@${esc(chat.username)})` : ""
    const role = isAdminId(u.user_id) ? " 👑" : ""
    return `• ${esc(name)}${tag}${role} — <code>${u.user_id}</code>`
  }))

  await sendHtml(
    chatId,
    `👥 <b>Botdan foydalanuvchilar (${users.length})</b>\n\n${lines.join("\n")}\n\nO'chirish: <code>/remove id</code>`,
  )
}

async function handleRemoveUser(chatId: number, id: string | undefined) {
  if (!id || !/^\d+$/.test(id)) {
    await sendHtml(chatId, "Foydalanish: <code>/remove 123456789</code> (id /list dan)")
    return
  }
  if (isAdminId(id)) {
    await sendHtml(chatId, "⛔ Adminni o'chirib bo'lmaydi.")
    return
  }
  const { data } = await getSupabase().from("allowed_users").delete().eq("user_id", Number(id)).select("user_id")
  if (!data?.length) {
    await sendHtml(chatId, "Bunday foydalanuvchi topilmadi. /list ni tekshiring.")
    return
  }
  await sendHtml(id, "🔕 Sizning botdan foydalanish huquqingiz bekor qilindi.").catch(() => {})
  await sendHtml(chatId, `✅ <code>${id}</code> o'chirildi. U endi arizalarni olmaydi.`)
}

// ─────────────────────────────────────────────
// 📩 ADMIN → XODIM XABARI (👍 / 👎 javob bilan)
// ─────────────────────────────────────────────

const STAFF_MSG_HEADER = "📩 Admindan xabar"
const PICKER_HEADER = "📩 Kimga yuborilsin?"

type Staff = { id: string; name: string }

/** Staff in allowed_users (admin excluded), with display names from Telegram. */
async function staffDirectory(excludeId: number | string): Promise<Staff[]> {
  const { data } = await getSupabase()
    .from("allowed_users")
    .select("user_id, created_at")
    .order("created_at", { ascending: true })
  const ids = (data ?? []).map((r: any) => String(r.user_id)).filter((id: string) => id !== String(excludeId))
  return await Promise.all(ids.map(async (id: string) => {
    const chat = await fetch(`${TELEGRAM_API}/getChat?chat_id=${id}`)
      .then((r) => r.json()).then((j) => j?.result).catch(() => null)
    const name = [chat?.first_name, chat?.last_name].filter(Boolean).join(" ") ||
      (chat?.username ? `@${chat.username}` : id)
    return { id, name }
  }))
}

/** Sends one staff message with 👍 / 👎 buttons. Returns true if Telegram accepted it. */
async function deliverStaffMessage(adminId: number | string, staffId: string, body: string): Promise<boolean> {
  const res = await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: staffId,
      text: `${STAFF_MSG_HEADER}\n\n${esc(body)}`,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [[
          { text: "👍 Yaxshi", callback_data: `rx_u_${adminId}` },
          { text: "👎 Yomon", callback_data: `rx_d_${adminId}` },
        ]],
      },
    }),
  }).then((r) => r.json()).catch(() => null)
  return !!res?.ok
}

function pickerKeyboard(staff: Staff[], sent: Set<string>) {
  const rows = []
  for (let i = 0; i < staff.length; i += 2) {
    rows.push(staff.slice(i, i + 2).map((s) => ({
      text: `${sent.has(s.id) ? "✅" : "👤"} ${s.name}`.slice(0, 60),
      callback_data: `xs_${s.id}`,
    })))
  }
  if (staff.length > 1) rows.push([{ text: "📢 Hammaga", callback_data: "xs_all" }])
  return { inline_keyboard: rows }
}

/** Picker text keeps everything needed in the message itself: header, optional "sent to" line, then the body. */
function pickerText(body: string, sentNames: string[], failedNames: string[] = []) {
  return `<b>${PICKER_HEADER}</b>` +
    (sentNames.length ? `\n✅ Yuborildi: ${esc(sentNames.join(", "))}` : "") +
    (failedNames.length ? `\n⚠️ Yetib bormadi: ${esc(failedNames.join(", "))}` : "") +
    `\n\n${esc(body)}`
}

/**
 * /xabar <matn>                 → bot shows staff as buttons; admin taps who gets it (several taps allowed)
 * /xabar <id | id1,id2 | all> <matn> → sends right away (old form still works)
 */
async function handleStaffMessage(adminChatId: number, raw: string) {
  const rest = raw.trim().replace(/^\/\S+\s*/, "")
  if (!rest) {
    await sendHtml(
      adminChatId,
      "Foydalanish:\n<code>/xabar Bugun 10:00 da ofisga keling</code>\n\n" +
        "Keyin bot xodimlar ro'yxatini chiqaradi — kimga yuborishni tugma bilan tanlaysiz.",
    )
    return
  }

  const staff = await staffDirectory(adminChatId)
  if (staff.length === 0) {
    await sendHtml(adminChatId, "📭 Botga ulangan xodim yo'q. /code bilan xodim qo'shing.")
    return
  }

  // Old form: first word is an id list or "all".
  const [first] = rest.split(/\s+/)
  const body = rest.slice(first.length).trim()
  if (body && (/^\d+(,\d+)*$/.test(first) || first.toLowerCase() === "all")) {
    const ids = first.toLowerCase() === "all" ? staff.map((s) => s.id) : [...new Set(first.split(","))]
    const unknown = ids.filter((id) => !staff.some((s) => s.id === id))
    if (unknown.length) {
      await sendHtml(adminChatId, `⚠️ Bu id lar botga ulanmagan: <code>${esc(unknown.join(", "))}</code>\nRo'yxat: /list`)
      return
    }
    await reportDelivery(adminChatId, staff.filter((s) => ids.includes(s.id)), body)
    return
  }

  // New form: whole rest is the message → let the admin pick recipients.
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: adminChatId,
      text: pickerText(rest, []),
      parse_mode: "HTML",
      reply_markup: pickerKeyboard(staff, new Set()),
    }),
  })
}

async function reportDelivery(adminChatId: number | string, targets: Staff[], body: string) {
  const results = await Promise.all(targets.map(async (s) => ({ s, ok: await deliverStaffMessage(adminChatId, s.id, body) })))
  const ok = results.filter((r) => r.ok).map((r) => r.s.name)
  const bad = results.filter((r) => !r.ok).map((r) => r.s.name)
  await sendHtml(
    adminChatId,
    (ok.length ? `✅ Xabar yuborildi: <b>${esc(ok.join(", "))}</b>` : "⚠️ Xabar hech kimga yetib bormadi.") +
      (bad.length ? `\n⚠️ Yetib bormadi: ${esc(bad.join(", "))} (botni bloklagan bo'lishi mumkin)` : ""),
  )
}

/** Admin tapped a name (or "Hammaga") under the picker message. */
async function handlePickRecipient(callback: any) {
  const answer = (text: string) =>
    fetch(`${TELEGRAM_API}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callback_query_id: callback.id, text }),
    })

  const adminId = callback.from.id
  const msg = callback.message
  if (!isAdminId(adminId) || !msg) {
    await answer("⛔ Faqat admin uchun")
    return
  }

  // Picker text = "📩 Kimga yuborilsin?[\n✅ Yuborildi: A, B]\n\n<body>"
  const full = String(msg.text ?? "")
  const split = full.indexOf("\n\n")
  const head = split >= 0 ? full.slice(0, split) : full
  const body = split >= 0 ? full.slice(split + 2) : ""
  const sentNames = (head.match(/✅ Yuborildi: (.+)$/m)?.[1] ?? "").split(", ").filter(Boolean)
  if (!body) {
    await answer("Xabar matni topilmadi")
    return
  }

  const staff = await staffDirectory(adminId)
  const target = String(callback.data).slice(3) // "xs_<id|all>"
  const already = new Set(staff.filter((s) => sentNames.includes(s.name)).map((s) => s.id))
  const chosen = target === "all" ? staff.filter((s) => !already.has(s.id)) : staff.filter((s) => s.id === target)

  if (chosen.length === 0) {
    await answer(target === "all" ? "Hammaga allaqachon yuborilgan" : "Bu xodim endi botda yo'q")
    return
  }
  if (target !== "all" && already.has(target)) {
    await answer(`${chosen[0].name} ga allaqachon yuborilgan`)
    return
  }

  const results = await Promise.all(chosen.map(async (s) => ({ s, ok: await deliverStaffMessage(adminId, s.id, body) })))
  const ok = results.filter((r) => r.ok).map((r) => r.s)
  const bad = results.filter((r) => !r.ok).map((r) => r.s.name)
  ok.forEach((s) => already.add(s.id))

  await answer(
    ok.length ? `✅ Yuborildi: ${ok.map((s) => s.name).join(", ")}`.slice(0, 190) : `⚠️ Yetib bormadi: ${bad.join(", ")}`.slice(0, 190),
  )

  const names = staff.filter((s) => already.has(s.id)).map((s) => s.name)
  await fetch(`${TELEGRAM_API}/editMessageText`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: msg.chat.id,
      message_id: msg.message_id,
      text: pickerText(body, names, bad),
      parse_mode: "HTML",
      reply_markup: pickerKeyboard(staff, already),
    }),
  })
}

/** Staff pressed 👍 / 👎: lock the buttons on their message and tell the admin who answered what. */
async function handleReaction(callback: any) {
  const [, kind, adminId] = String(callback.data).split("_")
  const good = kind === "u"
  const emoji = good ? "👍" : "👎"

  await fetch(`${TELEGRAM_API}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: callback.id, text: `${emoji} Javobingiz yuborildi` }),
  })

  const msg = callback.message
  if (msg) {
    await fetch(`${TELEGRAM_API}/editMessageReplyMarkup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: msg.chat.id,
        message_id: msg.message_id,
        reply_markup: {
          inline_keyboard: [[{ text: `${emoji} Javobingiz yuborildi`, callback_data: "already_done" }]],
        },
      }),
    })
  }

  // The staff message text is "📩 Admindan xabar\n\n<matn>" — quote the matn back to the admin.
  const original = String(msg?.text ?? "").replace(STAFF_MSG_HEADER, "").trim()
  const quote = original.length > 120 ? `${original.slice(0, 120)}…` : original
  if (adminId && /^\d+$/.test(adminId)) {
    await sendHtml(
      adminId,
      `${emoji} ${who(callback.from)} xabaringizga <b>${good ? "Yaxshi" : "Yomon"}</b> deb javob berdi` +
        (quote ? `\n\n<i>«${esc(quote)}»</i>` : ""),
    )
  }
}

function helpText(admin: boolean): string {
  const common =
    "📊 /stats — statistika va ro'yxatlar\n" +
    "🔍 /qidir ism yoki telefon — arizani qidirish\n"
  return admin
    ? "👑 <b>Admin buyruqlari</b>\n\n" +
      "🔑 /code — yangi bir martalik kirish kodi\n" +
      "👥 /list — botdan foydalanuvchilar\n" +
      "🗑 /remove id — foydalanuvchini o'chirish\n" +
      "📩 /xabar matn — xodimga xabar (kimga yuborishni tugma bilan tanlaysiz)\n\n" + common
    : "<b>Buyruqlar</b>\n\n" + common + "🔕 /stop — botdan chiqish"
}

async function notifyAdminUnauthorized(userId: number, username: string | undefined, text: string) {
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: ADMIN_CHAT_ID,
      text:
        `🚨 *Ruxsatsiz kirish urinishi!*\n\n` +
        `👤 *User ID:* \`${userId}\`\n` +
        `🔖 *Username:* @${username ?? "yo'q"}\n` +
        `💬 *Xabar:* ${text}`,
      parse_mode: "Markdown",
    }),
  })
}

async function sendPasswordPrompt(chatId: number) {
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: "🔐 Botdan foydalanish uchun parolni yoki admin bergan kodni kiriting:",
    }),
  })
}

async function sendAccessDenied(chatId: number) {
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: "❌ Noto'g'ri parol. Qaytadan urinib ko'ring:",
    }),
  })
}

async function sendAccessGranted(chatId: number) {
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: "✅ Kirish ruxsat etildi! Xush kelibsiz 👋",
    }),
  })
}

// ─────────────────────────────────────────────
// 🚀 MAIN SERVER
// ─────────────────────────────────────────────

serve(async (req) => {
  try {
    const body = await req.json()

    // --- Supabase webhook eventlar (auth shart emas) ---
    if (body.type === "PENDING_REMINDER") {
      await handlePendingReminder()
      return new Response("ok", { status: 200 })
    }

    if (body.type === "DAILY_REPORT") {
      await handleDailyReport()
      return new Response("ok", { status: 200 })
    }

    if (body.type === "UPDATE") {
      await handleUpdate(body.record)
      return new Response("ok", { status: 200 })
    }

    if (body.type === "INSERT" && body.table === "users") {
      await notifyAdmin(body.record)
      return new Response("ok", { status: 200 })
    }

    if (body.type === "DELETE") {
      // Supabase DB webhooks send the deleted row in old_record (record is null).
      await handleDelete(body.old_record ?? body.record)
      return new Response("ok", { status: 200 })
    }

    // --- Telegram message/callback ---
    const message = body.message
    const callbackQuery = body.callback_query

    if (message) {
      const userId: number = message.from.id
      const username: string | undefined = message.from.username
      const text: string = message.text ?? ""

      const chatId: number = message.chat.id
      const [rawCommand = "", ...args] = text.trim().split(/\s+/)
      const command = rawCommand.toLowerCase().replace(/@\w+$/, "") // "/code@bot" → "/code"
      const admin = isAdminId(userId)

      // 🔐 Not let in yet: password, invite code (/code), or the code's one-tap link "/start CODE".
      if (!admin && !await isAllowed(userId)) {
        const candidate = command === "/start" ? args.join("") : text.trim()
        if (!candidate) {
          await sendPasswordPrompt(userId)
          return new Response("ok", { status: 200 })
        }
        // Codes only in private chats: a code typed in a group must not let the whole group in.
        const byInvite = message.chat.type === "private" && candidate !== ACCESS_PASSWORD &&
          await redeemInvite(candidate, userId)
        if (candidate === ACCESS_PASSWORD || byInvite) {
          await allowUser(userId)
          await sendAccessGranted(userId)
          await sendMainMenu(chatId)
          await notifyAdmins(
            `➕ ${who(message.from)} botga ${byInvite ? "kod bilan" : "parol bilan"} kirdi.\n` +
              `O'chirish: <code>/remove ${userId}</code>`,
          )
        } else {
          await notifyAdminUnauthorized(userId, username, text)
          await sendAccessDenied(userId)
        }
        return new Response("ok", { status: 200 })
      }

      if (command === "/start") {
        await sendMainMenu(chatId)
        return new Response("ok", { status: 200 })
      }

      // 👑 Admin commands
      if (admin && command === "/code") {
        await handleCreateCode(chatId, userId)
        return new Response("ok", { status: 200 })
      }
      if (admin && command === "/list") {
        await handleListUsers(chatId)
        return new Response("ok", { status: 200 })
      }
      if (admin && command === "/remove") {
        await handleRemoveUser(chatId, args[0])
        return new Response("ok", { status: 200 })
      }
      if (admin && (command === "/xabar" || command === "/send")) {
        await handleStaffMessage(chatId, text)
        return new Response("ok", { status: 200 })
      }
      if (command === "/help") {
        await sendHtml(chatId, helpText(admin))
        return new Response("ok", { status: 200 })
      }
      if (!admin && command === "/stop") {
        await getSupabase().from("allowed_users").delete().eq("user_id", userId)
        await sendHtml(chatId, "🔕 Siz botdan chiqdingiz. Qayta kirish uchun admindan kod so'rang.")
        await notifyAdmins(`👋 ${who(message.from)} botdan chiqdi.`)
        return new Response("ok", { status: 200 })
      }

      // ✅ Autentifikatsiya o'tgan — barcha commandlar
      if (text === "/stats" || text === "📊 Statistika") {
        await handleStats(message.chat.id)
        return new Response("ok", { status: 200 })
      }

      if (text === "/command1") {
        await handleBotInfo(message.chat.id)
        return new Response("ok", { status: 200 })
      }

      if (text.startsWith("/qidir")) {
        const query = text.replace("/qidir", "").trim()
        await handleSearch(message.chat.id, query)
        return new Response("ok", { status: 200 })
      }
    }

    // Callback query — faqat ruxsat berilganlar
    if (callbackQuery) {
      const userId: number = callbackQuery.from.id
      const username: string | undefined = callbackQuery.from.username

      if (!await isAllowed(userId)) {
        await notifyAdminUnauthorized(userId, username, callbackQuery.data)
        await fetch(`${TELEGRAM_API}/answerCallbackQuery`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            callback_query_id: callbackQuery.id,
            text: "⛔ Sizga ruxsat yo'q!",
            show_alert: true,
          }),
        })
        return new Response("ok", { status: 200 })
      }

      if (callbackQuery.data?.startsWith("xs_")) {
        await handlePickRecipient(callbackQuery)
      } else if (callbackQuery.data?.startsWith("rx_")) {
        await handleReaction(callbackQuery)
      } else if (callbackQuery.data?.startsWith("list_")) {
        await handleList(callbackQuery)
      } else {
        await handleCallback(callbackQuery)
      }
      return new Response("ok", { status: 200 })
    }

    return new Response("ok", { status: 200 })
  } catch (e) {
    console.error("Main error:", e)
    return new Response("error", { status: 500 })
  }
})

// ─────────────────────────────────────────────
// 🤖 BOT FUNCTIONS
// ─────────────────────────────────────────────

async function handleBotInfo(chatId: number) {
  const text =
    `🤖 *Telegram Bot — Qo'llanma*\n\n` +
    `→ Yangi mijoz arizalari real\\-time\n` +
    `→ Telefon, maqsad, sana, status\n` +
    `→ Bir bosishda "Yakunlangan" belgisi\n` +
    `→ O'chirilgan userlar avtomatik yangilanadi\n` +
    `→ \`/stats\` — statistika va ro'yxatlar\n` +
    `→ Faqat ichki foydalanish\n\n` +
    `✅ Monitoring yoqilgan\\.`

  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "MarkdownV2",
    }),
  })
}

async function sendMainMenu(chatId: number) {
  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text: "👋 Xush kelibsiz! Quyidagi tugmalardan foydalaning:",
      reply_markup: {
        keyboard: [
          [{ text: "📊 Statistika" }],
        ],
        resize_keyboard: true,
        persistent: true,
      },
    }),
  })
}

async function notifyAdmin(user: any) {
  const { full_name, intention, created_at, status, number } = user

  const date = formatDate(created_at)

  const text =
    (isVacancy(user) ? `🟡 *Yangi vakansiya arizasi!*\n\n` : `🟡 *Yangi Foydalanuvchi!*\n\n`) +
    `👤 *Ism:* ${full_name}\n` +
    vacancyLines(user) +
    intentionLine(user) +
    `📅 *Sana:* ${date}\n` +
    `📊 *Status:* ${status ?? "kutmoqda"}\n` +
    `📞 *Tel:* +998${number}\n` +
    (user.track_code ? `🔑 *Ariza kodi:* \`${user.track_code}\`\n` : "") +
    `\n📲 Qo'ng'iroq: +998${number}`

  const adminId = ADMIN_CHAT_ID.split(",")[0].trim()
  let json: any = null
  const tgMessages: Record<string, number> = {}

  for (const chatId of await recipients()) {
    const response = await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
        reply_markup: leadButtons(user.id, "kutmoqda"),
      }),
    })
    const res = await response.json()
    console.log("Telegram response:", chatId, JSON.stringify(res))
    if (res.ok) tgMessages[chatId] = res.result.message_id
    // tg_message_id = admin's copy; status edits (handleUpdate/handleDelete) target that one.
    if (chatId === adminId) json = res
  }

  if (Object.keys(tgMessages).length > 0) {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    )
    await supabase
      .from("users")
      .update({ tg_message_id: json?.ok ? json.result.message_id : null, tg_messages: tgMessages })
      .eq("id", user.id)
  }
}

async function handleDelete(user: any) {
  const copies = leadCopies(user)
  if (copies.length === 0) return

  // 1) Every copy of the alert turns into "🔴 O'chirilgan" (button removed).
  await editLeadCopies(
    user,
    `🔴 *O'chirilgan*\n\n` +
      `👤 *Ism:* ${user.full_name}\n` +
      vacancyLines(user) +
      `📞 *Tel:* +998${user.number}`,
    { inline_keyboard: [] },
  )

  // 2) Editing an old message is silent, so also post a short notice replying to each copy.
  await Promise.all(copies.map(([chatId, messageId]) =>
    fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `🗑 Ariza bazadan o'chirildi: *${md(user.full_name)}*, +998${md(user.number)}`,
        parse_mode: "Markdown",
        reply_parameters: { message_id: messageId, allow_sending_without_reply: true },
      }),
    })
  ))
}

async function handleCallback(callback: any) {
  const { id: callbackId, data, message } = callback
  const parts = data.split("_")
  const action = parts[0]
  const userId = parts.slice(1).join("-")

  const target = action === "done" ? "yakunlangan" : action === "accept" ? ACCEPTED : null
  if (!target) {
    // e.g. "already_done" buttons — just stop the loading spinner.
    await fetch(`${TELEGRAM_API}/answerCallbackQuery`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ callback_query_id: callbackId }),
    })
    return
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  await supabase
    .from("users")
    .update({ status: target })
    .eq("id", userId)

  const { data: user } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single()

  await fetch(`${TELEGRAM_API}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      callback_query_id: callbackId,
      text: target === ACCEPTED ? "🔵 Qabul qilindi!" : "✅ Yakunlandi!",
    }),
  })

  const date = formatDate(user.created_at)

  const header = target === ACCEPTED ? `🔵 *Qabul qilindi*` : `🟢 *Yakunlangan*`
  const updatedText =
    `${header}\n\n` +
    `👤 *Ism:* ${user.full_name}\n` +
    vacancyLines(user) +
    intentionLine(user) +
    `📅 *Sana:* ${date}\n` +
    `📊 *Status:* ${target}\n` +
    `📞 *Tel:* +998${user.number}`

  await editLeadCopies(user, updatedText, leadButtons(user.id, target), {
    chatId: message.chat.id,
    messageId: message.message_id,
  })
}

async function handleUpdate(user: any) {
  if (leadCopies(user).length === 0) return

  const statusEmoji: Record<string, string> = {
    "kutmoqda": "🕐",
    "yakunlangan": "🟢",
    "bekor qilingan": "❌",
    "ko'rib chiqilmoqda": "👀",
    [ACCEPTED]: "🔵",
  }

  const emoji = statusEmoji[user.status] ?? "🔄"

  const date = formatDate(user.created_at)

  const updatedText =
    `${emoji} *${user.status.toUpperCase()}*\n\n` +
    `👤 *Ism:* ${user.full_name}\n` +
    vacancyLines(user) +
    intentionLine(user) +
    `📅 *Sana:* ${date}\n` +
    `📊 *Status:* ${user.status}\n` +
    `📞 *Tel:* +998${user.number}`

  // Buttons follow the status: kutmoqda → both, qabul qilindi → Yakunlash, otherwise none.
  await editLeadCopies(user, updatedText, leadButtons(user.id, user.status))
}

async function handleStats(chatId: number) {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  const { data: users } = await supabase
    .from("users")
    .select("status")

  const total = users?.length ?? 0
  const kutmoqda = users?.filter((u: any) => u.status === "kutmoqda").length ?? 0
  const qabul = users?.filter((u: any) => u.status === ACCEPTED).length ?? 0
  const yakunlangan = users?.filter((u: any) => u.status === "yakunlangan").length ?? 0

  const text =
    `📊 *Statistika*\n\n` +
    `👥 *Jami:* ${total}\n` +
    `🕐 *Kutmoqda:* ${kutmoqda} ta\n` +
    `🔵 *Qabul qilingan:* ${qabul} ta\n` +
    `✅ *Yakunlangan:* ${yakunlangan} ta`

  await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "Markdown",
      reply_markup: {
        inline_keyboard: [
          [
            { text: "🕐 Kutayotganlar", callback_data: "list_kutmoqda" },
            { text: "🔵 Qabul qilinganlar", callback_data: "list_qabul" },
          ],
          [{ text: "✅ Yakunlanganlar", callback_data: "list_yakunlangan" }],
        ],
      },
    }),
  })
}

async function handleList(callback: any) {
  const { id: callbackId, data } = callback
  const chatId = callback.message?.chat?.id ?? callback.from.id
  const filter = data.replace("list_", "")

  const statusMap: Record<string, string> = {
    "kutmoqda": "kutmoqda",
    "qabul": ACCEPTED,
    "yakunlangan": "yakunlangan",
  }

  const emojiMap: Record<string, string> = {
    "kutmoqda": "🟡",
    "qabul": "🔵",
    "yakunlangan": "🟢",
  }

  const status = statusMap[filter]
  const emoji = emojiMap[filter]

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  const { data: users } = await supabase
    .from("users")
    .select(`id, full_name, number, intention, created_at, ${VACANCY_COLUMNS}`)
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(20)

  await fetch(`${TELEGRAM_API}/answerCallbackQuery`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: callbackId }),
  })

  if (!users || users.length === 0) {
    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `${emoji} *${status}* — hech kim yo'q`,
        parse_mode: "Markdown",
      }),
    })
    return
  }

  for (const u of users) {
    const date = formatDate(u.created_at)

    const text =
      `${emoji} *${status.toUpperCase()}*\n\n` +
      `👤 *Ism:* ${u.full_name}\n` +
      `📞 *Tel:* +998${u.number}\n` +
      vacancyLines(u) +
      intentionLine(u) +
      `📅 *Sana:* ${date}`

    const buttons = leadButtons(u.id, status).inline_keyboard
    const keyboard = buttons.length > 0
      ? buttons
      : [[{ text: `${emoji} ${status}`, callback_data: "already_done" }]]

    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: keyboard },
      }),
    })
  }
}

async function handleDailyReport() {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const { data: users } = await supabase
    .from("users")
    .select("status, created_at")

  const { data: todayUsers } = await supabase
    .from("users")
    .select("id")
    .gte("created_at", today.toISOString())

  const total = users?.length ?? 0
  const kutmoqda = users?.filter((u: any) => u.status === "kutmoqda").length ?? 0
  const qabul = users?.filter((u: any) => u.status === ACCEPTED).length ?? 0
  const yakunlangan = users?.filter((u: any) => u.status === "yakunlangan").length ?? 0
  const todayCount = todayUsers?.length ?? 0

  const date = new Date().toLocaleString("uz-UZ", {
    timeZone: "Asia/Tashkent",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })

  const text =
    `📅 *Kunlik Hisobot — ${date}*\n\n` +
    `📥 *Bugun kelgan:* ${todayCount} ta\n\n` +
    `👥 *Jami:* ${total}\n` +
    `🕐 *Kutmoqda:* ${kutmoqda}\n` +
    `🔵 *Qabul qilingan:* ${qabul}\n` +
    `✅ *Yakunlangan:* ${yakunlangan}`

  for (const chatId of await recipients()) {
    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [
              { text: "🟡 Kutmoqda", callback_data: "list_kutmoqda" },
              { text: "🟢 Yakunlangan", callback_data: "list_yakunlangan" },
            ],
          ],
        },
      }),
    })
  }
}

async function handleSearch(chatId: number, query: string) {
  if (!query) {
    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: "🔍 Qidirish uchun: `/qidir Ism yoki telefon`",
        parse_mode: "Markdown",
      }),
    })
    return
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  const { data: users } = await supabase
    .from("users")
    .select(`id, full_name, number, intention, created_at, status, ${VACANCY_COLUMNS}`)
    .or(`full_name.ilike.%${query}%,number.ilike.%${query}%`)
    .limit(10)

  if (!users || users.length === 0) {
    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `🔍 *"${query}"* — hech narsa topilmadi`,
        parse_mode: "Markdown",
      }),
    })
    return
  }

  const statusEmoji: Record<string, string> = {
    "kutmoqda": "🟡",
    [ACCEPTED]: "🔵",
    "yakunlangan": "🟢",
  }

  for (const u of users) {
    const date = formatDate(u.created_at)
    const emoji = statusEmoji[u.status] ?? "🔄"

    const text =
      `🔍 *Qidiruv natijasi*\n\n` +
      `👤 *Ism:* ${u.full_name}\n` +
      `📞 *Tel:* +998${u.number}\n` +
      vacancyLines(u) +
      intentionLine(u) +
      `📅 *Sana:* ${date}\n` +
      `${emoji} *Status:* ${u.status}`

    const buttons = leadButtons(u.id, u.status).inline_keyboard
    const keyboard = buttons.length > 0
      ? buttons
      : [[{ text: `${emoji} ${u.status}`, callback_data: "already_done" }]]

    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
        reply_markup: { inline_keyboard: keyboard },
      }),
    })
  }
}

async function handlePendingReminder() {
  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  )

  interface User {
    id: string
    full_name: string
    number: string
    intention: string
    created_at: string
    vacancy_country: string | null
    vacancy_title: string | null
  }

  const yesterday = new Date()
  yesterday.setHours(yesterday.getHours() - 24)

  const { data: users } = await supabase
    .from("users")
    .select("id, full_name, number, intention, created_at, vacancy_country, vacancy_title")
    .eq("status", "kutmoqda")
    .lte("created_at", yesterday.toISOString())
    .order("created_at", { ascending: true })

  if (!users || users.length === 0) return

  const text =
    `⚠️ *Javobsiz arizalar!*\n\n` +
    `24 soatdan ko'p kutayotganlar: *${users.length} ta*\n\n` +
    users.map((u: User, i: number) => {
      const hours = Math.floor(
        (Date.now() - new Date(u.created_at).getTime()) / (1000 * 60 * 60)
      )
      const vacancy = u.vacancy_title
        ? `\n    💼 ${md(u.vacancy_title)} (${md(u.vacancy_country)})`
        : ""
      return `${i + 1}. 👤 ${u.full_name}\n    📞 +998${u.number}${vacancy}\n    ⏱ ${hours} soatdan beri kutmoqda`
    }).join("\n\n")

  for (const chatId of await recipients()) {
    await fetch(`${TELEGRAM_API}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "Markdown",
        reply_markup: {
          inline_keyboard: [
            [{ text: "📋 Ro'yxatni ko'rish", callback_data: "list_kutmoqda" }],
          ],
        },
      }),
    })
  }
}
