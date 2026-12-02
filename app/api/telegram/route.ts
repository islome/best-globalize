/**
 * Telegram webhook for @bot lead alerts.
 *
 * Admin (TELEGRAM_ADMIN_CHAT_ID):
 *   /code            → new random one-time code (+ a one-tap join link), valid 24h
 *   /list            → who currently receives leads
 *   /remove <id>     → stop sending leads to that chat
 * Anyone else:
 *   /start <CODE>    → join (also works by tapping the link, or just sending the code)
 *   /stop            → leave
 *
 * Telegram signs each call with X-Telegram-Bot-Api-Secret-Token = TELEGRAM_WEBHOOK_SECRET
 * (set by scripts/set-telegram-webhook.mjs). Requests without it are rejected.
 */
import { timingSafeEqual } from "node:crypto";

import {
  INVITE_TTL_HOURS,
  addSubscriber,
  adminChatIds,
  createInvite,
  escapeHtml,
  getBotUsername,
  isAdmin,
  listSubscribers,
  redeemInvite,
  removeSubscriber,
  sendMessage,
} from "@/lib/telegram";

type Update = {
  message?: {
    text?: string;
    chat: { id: number; type: string };
    from?: { first_name?: string; last_name?: string; username?: string };
  };
};

function validSecret(header: string | null) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!expected || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!validSecret(request.headers.get("x-telegram-bot-api-secret-token"))) {
    return new Response("Unauthorized", { status: 401 });
  }

  const update = (await request.json().catch(() => null)) as Update | null;
  const msg = update?.message;
  // Private chats only: a code typed in a group must not subscribe the whole group.
  if (msg?.text && msg.chat.type === "private") {
    try {
      await handle({ ...msg, text: msg.text });
    } catch (err) {
      console.error("[telegram webhook]", err);
      await sendMessage(msg.chat.id, "⚠️ Xatolik yuz berdi. Keyinroq qayta urinib ko‘ring.").catch(() => {});
    }
  }
  // Always 200 so Telegram doesn't keep retrying the same update.
  return new Response("ok");
}

async function handle(msg: NonNullable<Update["message"]> & { text: string }) {
  const chatId = msg.chat.id;
  const [rawCommand, ...args] = msg.text.trim().split(/\s+/);
  const command = rawCommand.toLowerCase().replace(/@\w+$/, ""); // "/code@bot" → "/code"
  const reply = (text: string) => sendMessage(chatId, text);

  // ------------------------------------------------ admin
  if (isAdmin(chatId)) {
    switch (command) {
      case "/code": {
        const { code } = await createInvite(chatId);
        const username = await getBotUsername();
        const link = username ? `https://t.me/${username}?start=${code}` : null;
        const lines = ["🔑 <b>Yangi bir martalik kod</b>", "", `<code>${code}</code>`, ""];
        if (link) lines.push(`Havola (bir bosishda qo‘shiladi):\n${link}`, "");
        lines.push(`⏳ ${INVITE_TTL_HOURS} soat amal qiladi, faqat 1 kishi ishlata oladi.`);
        return reply(lines.join("\n"));
      }
      case "/list": {
        const subs = await listSubscribers();
        if (subs.length === 0) return reply("📭 Hozircha obunachilar yo‘q. /code bilan kod yarating.");
        return reply(
          [
            `👥 <b>Arizalarni oluvchilar (${subs.length})</b>`,
            "",
            ...subs.map(
              (s) =>
                `• ${escapeHtml(s.name ?? "—")}${s.username ? ` (@${escapeHtml(s.username)})` : ""} — <code>${s.chat_id}</code>`
            ),
            "",
            "O‘chirish: /remove &lt;id&gt;",
          ].join("\n")
        );
      }
      case "/remove": {
        const id = args[0];
        if (!id || !/^-?\d+$/.test(id)) return reply("Foydalanish: <code>/remove 123456789</code> (id /list dan)");
        const removed = await removeSubscriber(id);
        if (!removed) return reply("Bunday obunachi topilmadi.");
        await sendMessage(id, "🔕 Siz endi yangi arizalarni olmaysiz.").catch(() => {});
        return reply(`✅ ${escapeHtml(removed.name ?? id)} o‘chirildi.`);
      }
      case "/start":
      case "/help":
        return reply(
          [
            "👋 Siz <b>admin</b>siz. Yangi arizalar sizga keladi.",
            "",
            "/code — yangi bir martalik kod",
            "/list — arizalarni oluvchilar",
            "/remove &lt;id&gt; — oluvchini o‘chirish",
          ].join("\n")
        );
      default:
        return reply("Buyruqlar: /code, /list, /remove &lt;id&gt;");
    }
  }

  // ------------------------------------------------ everyone else
  if (command === "/stop") {
    const removed = await removeSubscriber(chatId);
    if (removed) await notifyAdmins(`👋 ${describe(msg)} arizalarni olishni to‘xtatdi.`);
    return reply(removed ? "🔕 Obuna bekor qilindi." : "Siz obuna bo‘lmagansiz.");
  }

  // "/start CODE" (deep link), or the code sent as plain text
  const code = command === "/start" ? args[0] : command.startsWith("/") ? undefined : msg.text;
  if (!code) {
    return reply("🔒 Bu bot faqat xodimlar uchun. Admin bergan kodni yuboring.");
  }

  if (!(await redeemInvite(code, chatId))) {
    return reply("❌ Kod noto‘g‘ri, muddati o‘tgan yoki allaqachon ishlatilgan. Admindan yangi kod so‘rang.");
  }

  const name = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") || null;
  await addSubscriber({ chat_id: chatId, name, username: msg.from?.username ?? null });
  await notifyAdmins(`➕ ${describe(msg)} endi arizalarni oladi.\nO‘chirish: <code>/remove ${chatId}</code>`);
  return reply("✅ Tayyor! Endi saytdagi yangi arizalar sizga keladi.\nTo‘xtatish uchun: /stop");
}

function describe(msg: NonNullable<Update["message"]>) {
  const name = [msg.from?.first_name, msg.from?.last_name].filter(Boolean).join(" ") || "Foydalanuvchi";
  const user = msg.from?.username ? ` (@${msg.from.username})` : "";
  return `<b>${escapeHtml(name + user)}</b>`;
}

async function notifyAdmins(text: string) {
  await Promise.allSettled(adminChatIds().map((id) => sendMessage(id, text)));
}
