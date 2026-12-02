import { BadgeCheck, Plane, Users } from "lucide-react";

/**
 * Hero composition: a "boarding pass" style card showing the journey
 * Namangan → abroad, with floating stat chips.
 */
export function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] lg:mx-0">
      {/* glow */}
      <div className="pointer-events-none absolute inset-6 rounded-[2.5rem] bg-orange-400/40 blur-[70px]" />

      {/* orbiting flags */}
      <div className="pointer-events-none absolute -inset-10 hidden sm:block">
        {[
          { f: "🇩🇪", c: "-top-2 right-16", d: "0s" },
          { f: "🇰🇷", c: "top-1/2 right-4", d: "-2s" },
          { f: "🇵🇱", c: "-bottom-4 left-1/3", d: "-4s" },
          { f: "🇦🇪", c: "top-[40%] -left-6", d: "-5s" },
        ].map((x, i) => (
          <span
            key={x.f}
            style={{ animationDelay: `${600 + i * 150}ms` }}
            className={`absolute ${x.c} animate-in fade-in zoom-in-50 fill-mode-both duration-700`}
          >
            <span
              style={{ animationDelay: x.d }}
              className="grid size-12 animate-float place-items-center rounded-full border border-white bg-white/90 text-2xl shadow-lg"
            >
              {x.f}
            </span>
          </span>
        ))}
      </div>

      {/* Boarding pass */}
      <div className="relative animate-in fade-in zoom-in-95 slide-in-from-bottom-6 fill-mode-both delay-200 duration-1000">
        <div className="relative rotate-[-2deg] overflow-hidden rounded-[2rem] bg-ink-900 text-white shadow-[0_40px_90px_-30px_rgb(11_32_39/0.7)]">
          <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" />
          <div className="relative flex items-center justify-between px-7 pt-7">
            <span className="text-[11px] font-bold tracking-[0.25em] text-white/50 uppercase">
              Boarding pass
            </span>
            <span className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-ink-900">
              BEST GLOBALIZE
            </span>
          </div>

          <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-7 pt-8">
            <div>
              <p className="font-display text-5xl font-bold tracking-tight">NMA</p>
              <p className="mt-1 text-xs text-white/55">Namangan</p>
            </div>
            <div className="relative h-16 w-24 sm:w-32">
              <svg viewBox="0 0 120 60" className="absolute inset-0 size-full" aria-hidden>
                <path
                  d="M4 52 Q60 -14 116 52"
                  fill="none"
                  stroke="#C6EBF7"
                  strokeOpacity="0.5"
                  strokeWidth="1.5"
                  strokeDasharray="3 5"
                  className="animate-dash"
                />
              </svg>
              <Plane className="absolute top-1 left-1/2 size-6 -translate-x-1/2 rotate-45 text-orange-400" />
            </div>
            <div className="text-right">
              <p className="font-display text-5xl font-bold tracking-tight">EU</p>
              <p className="mt-1 text-xs text-white/55">Yevropa · Osiyo</p>
            </div>
          </div>

          <dl className="relative grid grid-cols-3 gap-4 px-7 pt-8 pb-7 text-sm">
            <div>
              <dt className="text-[11px] tracking-wider text-white/45 uppercase">Yo‘lovchi</dt>
              <dd className="mt-1 font-semibold">Siz</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-wider text-white/45 uppercase">Lavozim</dt>
              <dd className="mt-1 font-semibold">Muhandis</dd>
            </div>
            <div>
              <dt className="text-[11px] tracking-wider text-white/45 uppercase">Maosh</dt>
              <dd className="mt-1 font-semibold text-orange-300">€2,000+</dd>
            </div>
          </dl>

          {/* perforation */}
          <div className="relative flex items-center">
            <span className="-ml-4 size-8 rounded-full bg-baby-100" />
            <span className="h-px flex-1 border-t-2 border-dashed border-white/15" />
            <span className="-mr-4 size-8 rounded-full bg-baby-100" />
          </div>

          <div className="relative flex items-center justify-between gap-6 px-7 py-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-full bg-baby-200 text-ink-900">
                <BadgeCheck className="size-5" />
              </span>
              <div>
                <p className="text-[11px] tracking-wider text-white/45 uppercase">Viza holati</p>
                <p className="font-semibold">Tasdiqlandi</p>
              </div>
            </div>
            {/* barcode */}
            <div aria-hidden className="flex h-10 items-end gap-[3px]">
              {[3, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 3, 1, 2, 1, 3, 1].map((w, i) => (
                <span key={i} className="h-full bg-white/70" style={{ width: w }} />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating chip: visa rate */}
      <div className="absolute -top-6 -left-3 animate-in fade-in slide-in-from-left-6 fill-mode-both delay-700 duration-700 sm:-left-10">
        <div className="flex animate-float items-center gap-3 rounded-2xl border border-white bg-white/90 p-3 pr-5 shadow-xl backdrop-blur">
          <svg viewBox="0 0 36 36" className="size-11 -rotate-90" aria-hidden>
            <circle cx="18" cy="18" r="15" fill="none" stroke="#E3F5FB" strokeWidth="4" />
            <circle
              cx="18"
              cy="18"
              r="15"
              fill="none"
              stroke="#FA9819"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="94.2"
              strokeDashoffset="4.7"
            />
          </svg>
          <div>
            <p className="font-display text-xl leading-none font-bold text-ink-900">95%</p>
            <p className="mt-1 text-xs text-muted-foreground">Viza olish darajasi</p>
          </div>
        </div>
      </div>

      {/* Floating chip: clients */}
      <div className="absolute -right-2 -bottom-8 animate-in fade-in slide-in-from-right-6 fill-mode-both delay-1000 duration-700 sm:-right-8">
        <div className="flex animate-float-slow items-center gap-3 rounded-2xl bg-primary p-3 pr-5 shadow-xl">
          <span className="grid size-11 place-items-center rounded-xl bg-ink-900 text-white">
            <Users className="size-5" />
          </span>
          <div>
            <p className="font-display text-xl leading-none font-bold text-ink-900">1000+</p>
            <p className="mt-1 text-xs font-medium text-ink-900/70">Mamnun mijozlar</p>
          </div>
        </div>
      </div>
    </div>
  );
}
