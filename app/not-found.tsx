import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-gradient-to-b from-baby-100 to-white pt-28">
      <div className="pointer-events-none absolute inset-0 bg-dots mask-fade-b opacity-60" />
      <div className="container-page relative text-center">
        <Compass className="mx-auto size-14 animate-spin-slow text-orange-500" strokeWidth={1.4} />
        <p className="mt-6 font-display text-[22vw] leading-none font-bold tracking-tighter text-ink-900 sm:text-[12rem]">
          404
        </p>
        <h1 className="mt-2 text-3xl font-semibold text-ink-900">Bu sahifa yo‘ldan adashdi</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Siz qidirgan sahifa topilmadi. Ehtimol, u ko‘chirilgan yoki o‘chirilgan.
        </p>
        <Button asChild size="lg" className="mt-8">
          <Link href="/">
            <ArrowLeft /> Bosh sahifaga qaytish
          </Link>
        </Button>
      </div>
    </section>
  );
}
