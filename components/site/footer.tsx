import Link from "next/link";
import { ArrowUpRight, Clock, Mail, MapPin, Phone } from "lucide-react";

import { site } from "@/lib/site";
import { Logo } from "@/components/site/logo";
import { InstagramIcon, TelegramIcon, WhatsappIcon } from "@/components/site/brand-icons";

const columns = [
  {
    title: "Havolalar",
    links: [
      { href: "/countries", label: "Davlatlar" },
      { href: "/vacancies", label: "Vakansiyalar" },
      { href: "/services", label: "Xizmatlar" },
      { href: "/guide", label: "Qo‘llanma" },
      { href: "/blog", label: "Blog" },
    ],
  },
  {
    title: "Yordam",
    links: [
      { href: "/faq", label: "Ko‘p so‘raladigan savollar" },
      { href: "/contact", label: "Bog‘lanish" },
      { href: "/register", label: "Ma’lumot qoldirish" },
      { href: "/status", label: "Arizam qayerda?" },
    ],
  },
];

export const socialLinks = [
  { href: site.socials.telegramChat, label: "Telegram", Icon: TelegramIcon },
  { href: site.socials.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: site.socials.whatsapp, label: "WhatsApp", Icon: WhatsappIcon },
];

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-ink-900 text-white">
      <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40 mask-fade-b" />
      <div className="pointer-events-none absolute -top-40 right-[-10%] size-[520px] rounded-full bg-orange-500/20 blur-[120px]" />

      <div className="container-page relative">
        {/* Big CTA strip */}
        <div className="flex flex-col items-start justify-between gap-8 border-b border-white/10 py-16 md:flex-row md:items-end">
          <h2 className="max-w-2xl font-display text-4xl leading-[1.05] font-semibold sm:text-5xl md:text-6xl">
            Kelajagingizni{" "}
            <span className="font-serif font-normal text-orange-400 italic">bugun</span>{" "}
            rejalashtiring.
          </h2>
          <Link
            href="/register"
            className="group flex items-center gap-3 rounded-full bg-primary py-2 pr-2 pl-6 font-semibold text-ink-900 transition hover:bg-orange-400"
          >
            Ariza qoldirish
            <span className="grid size-11 place-items-center rounded-full bg-ink-900 text-white transition-transform duration-500 group-hover:rotate-45">
              <ArrowUpRight className="size-5" />
            </span>
          </Link>
        </div>

        <div className="grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Logo light />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">{site.tagline}.</p>
            <div className="mt-6 flex gap-2">
              {socialLinks.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="grid size-11 place-items-center rounded-full border border-white/15 text-white/80 transition hover:-translate-y-1 hover:border-orange-400 hover:bg-orange-500 hover:text-ink-900"
                >
                  <Icon className="size-[18px]" />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title} className="lg:col-span-2">
              <h3 className="text-xs font-bold tracking-[0.2em] text-white/40 uppercase">{col.title}</h3>
              <ul className="mt-5 space-y-3">
                {col.links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      className="text-sm text-white/75 transition hover:text-orange-300"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="md:col-span-2 lg:col-span-4">
            <h3 className="text-xs font-bold tracking-[0.2em] text-white/40 uppercase">Aloqa</h3>
            <ul className="mt-5 space-y-4 text-sm text-white/75">
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-orange-400" />
                <span className="flex flex-col gap-1">
                  {site.phones.map((p) => (
                    <a key={p.href} href={p.href} className="transition hover:text-white">
                      {p.label}
                    </a>
                  ))}
                </span>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-orange-400" />
                <a href={`mailto:${site.email}`} className="transition hover:text-white">
                  {site.email}
                </a>
              </li>
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-orange-400" />
                <a
                  href={site.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition hover:text-white"
                >
                  {site.address}
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-orange-400" />
                <span>
                  {site.hours.days}, {site.hours.time}
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 py-7 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {site.legalName}. Barcha huquqlar himoyalangan.</p>
          <p>Litsenziyaga ega xususiy bandlik agentligi</p>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div
        aria-hidden
        className="pointer-events-none relative -mb-[3vw] text-center font-display text-[13vw] leading-none font-bold tracking-tighter whitespace-nowrap text-white/[0.04] select-none"
      >
        Best Globalize
      </div>
    </footer>
  );
}
