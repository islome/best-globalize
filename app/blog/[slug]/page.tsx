import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays } from "lucide-react";

import { formatDate, posts, site } from "@/lib/site";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Reveal } from "@/components/site/reveal";
import { TelegramIcon } from "@/components/site/brand-icons";

export function generateStaticParams() {
  return posts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) return {};
  return { title: post.title, description: post.excerpt };
}

export default function PostPage({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<PostSkeleton />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const more = posts.filter((p) => p.slug !== slug).slice(0, 2);

  return (
    <article className="pt-36 pb-24 sm:pt-44">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <Reveal effect="fade">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-ink-900"
          >
            <ArrowLeft className="size-4" /> Barcha maqolalar
          </Link>
        </Reveal>
        <Reveal delay={80}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Badge variant={post.category === "Yangiliklar" ? "default" : "soft"}>{post.category}</Badge>
            <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <CalendarDays className="size-4" /> {formatDate(post.date)}
            </span>
          </div>
        </Reveal>
        <Reveal delay={140}>
          <h1 className="mt-6 text-4xl leading-[1.08] font-semibold text-ink-900 sm:text-6xl">{post.title}</h1>
        </Reveal>
        <Reveal delay={200}>
          <div className="mt-10 h-2 w-24 rounded-full bg-gradient-to-r from-orange-500 to-baby-300" />
        </Reveal>
        <div className="mt-10 space-y-6 text-lg leading-relaxed text-ink-700">
          {post.body.map((para, i) => (
            <Reveal as="p" key={i} delay={240 + i * 60} className={i === 0 ? "text-xl font-medium text-ink-900" : ""}>
              {para}
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-14">
          <div className="flex flex-col items-start gap-5 rounded-3xl bg-baby-100 p-8 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-display text-xl font-semibold text-ink-900">Savollaringiz bormi?</p>
              <p className="text-muted-foreground">Telegramda yozing — 1 soat ichida javob beramiz.</p>
            </div>
            <Button asChild variant="ink">
              <a href={site.socials.telegramChat} target="_blank" rel="noopener noreferrer">
                <TelegramIcon className="size-4" />
                Yozish
              </a>
            </Button>
          </div>
        </Reveal>

        <Separator className="my-14" />
        <h2 className="text-2xl font-semibold text-ink-900">Boshqa maqolalar</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {more.map((p) => (
            <Link
              key={p.slug}
              href={`/blog/${p.slug}`}
              className="group rounded-2xl border border-ink-900/8 p-6 transition hover:border-orange-300"
            >
              <p className="text-xs font-semibold text-orange-700">{formatDate(p.date)}</p>
              <p className="mt-2 font-display text-lg font-semibold text-ink-900">{p.title}</p>
              <ArrowUpRight className="mt-4 size-5 text-ink-900/30 transition group-hover:text-ink-900" />
            </Link>
          ))}
        </div>
      </div>
    </article>
  );
}

function PostSkeleton() {
  return (
    <div aria-busy="true" aria-label="Yuklanmoqda" className="mx-auto max-w-3xl px-5 pt-36 pb-24 sm:px-8 sm:pt-44">
      <div className="h-4 w-36 rounded bg-muted" />
      <div className="mt-8 h-6 w-48 rounded-full bg-muted" />
      <div className="mt-6 h-14 w-full animate-pulse rounded-2xl bg-muted" />
      <div className="mt-3 h-14 w-2/3 animate-pulse rounded-2xl bg-muted" />
      <div className="mt-12 space-y-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-4 animate-pulse rounded bg-muted" style={{ width: `${95 - i * 12}%` }} />
        ))}
      </div>
    </div>
  );
}
