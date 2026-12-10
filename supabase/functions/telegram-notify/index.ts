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
      text: "🔐 Botdan foydalanish uchun parolni kiriting:",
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

      // /start — hamma uchun ochiq, parol so'raladi
      if (text === "/start") {
        if (await isAllowed(userId)) {
          await sendMainMenu(message.chat.id)
        } else {
          await sendPasswordPrompt(userId)
        }
        return new Response("ok", { status: 200 })
      }

      // Parol tekshiruvi — hali allowlistda yo'q bo'lsa
      if (!await isAllowed(userId)) {
        if (text === ACCESS_PASSWORD) {
          await allowUser(userId)
          await sendAccessGranted(userId)
          await sendMainMenu(message.chat.id)
        } else {
          await notifyAdminUnauthorized(userId, username, text)
          await sendAccessDenied(userId)
        }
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

      if (callbackQuery.data?.startsWith("list_")) {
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
