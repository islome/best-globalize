// Points the Telegram bot at this site's webhook and registers its command menu.
//
//   npm run telegram:webhook -- https://your-domain.uz      → set webhook
//   npm run telegram:webhook -- --delete                    → remove webhook
//
// Reads TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET from .env.local.

const token = process.env.TELEGRAM_BOT_TOKEN;
const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
const arg = process.argv[2];

if (!token) {
  console.error("TELEGRAM_BOT_TOKEN is not set (.env.local)");
  process.exit(1);
}

async function call(method, body) {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json();
  if (!data.ok) throw new Error(`${method}: ${data.description}`);
  return data.result;
}

if (arg === "--delete") {
  await call("deleteWebhook", { drop_pending_updates: true });
  console.log("Webhook removed.");
  process.exit(0);
}

if (!arg || !/^https:\/\//.test(arg)) {
  console.error("Usage: npm run telegram:webhook -- https://your-domain.uz   (must be https)");
  process.exit(1);
}
if (!secret || !/^[A-Za-z0-9_-]{16,256}$/.test(secret)) {
  console.error("TELEGRAM_WEBHOOK_SECRET must be set to 16-256 chars of A-Z a-z 0-9 _ -");
  process.exit(1);
}

let url = `${arg.replace(/\/$/, "")}/api/telegram`;
// Telegram does not follow redirects (e.g. apex → www), so resolve them up front.
for (let i = 0; i < 3; i++) {
  const res = await fetch(url, { method: "POST", redirect: "manual" });
  const location = res.headers.get("location");
  if (res.status < 300 || res.status >= 400 || !location) break;
  const next = new URL(location, url).toString();
  console.log(`${url} redirects to ${next} — using that instead.`);
  url = next;
}
await call("setWebhook", {
  url,
  secret_token: secret,
  allowed_updates: ["message"],
  drop_pending_updates: true,
});

// Menu everyone sees, plus an extended one shown only in the admins' chats.
await call("setMyCommands", {
  commands: [{ command: "stop", description: "Arizalarni olishni to‘xtatish" }],
});
const adminCommands = [
  { command: "code", description: "Yangi bir martalik kod" },
  { command: "list", description: "Arizalarni oluvchilar" },
  { command: "remove", description: "Oluvchini o‘chirish" },
];
for (const id of (process.env.TELEGRAM_ADMIN_CHAT_ID ?? "").split(/[,\s]+/).filter(Boolean)) {
  await call("setMyCommands", { commands: adminCommands, scope: { type: "chat", chat_id: id } });
}

const info = await call("getWebhookInfo");
console.log(`Webhook set: ${info.url}`);
