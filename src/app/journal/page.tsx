import type { Metadata } from "next";
import Link from "next/link";
import { desc } from "drizzle-orm";
import { ArrowRight } from "lucide-react";
import { getDb } from "@/lib/db";
import { journalPosts } from "@/db/schema";
import { ImageWithFallback } from "@/components/ImageWithFallback";
import { Stagger, StaggerItem } from "@/components/Motion";
import { formatDate } from "@/lib/utils";
import { SITE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Journal",
  description: `Essays and notes on architecture, materiality and practice from ${SITE.fullName}, Ahmedabad.`,
};

export default async function JournalPage() {
  const db = await getDb();
  const posts = await db.select().from(journalPosts).orderBy(desc(journalPosts.publishedAt));

  return (
    <main className="pt-[72px]">
      <header className="border-b border-line bg-surface-muted">
        <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
          <p className="eyebrow mb-4">Notes From the Studio</p>
          <h1 className="serif-display text-5xl text-ink sm:text-6xl">Journal</h1>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8">
        {posts.length === 0 ? (
          <p className="rounded-sm border border-dashed border-line bg-surface-muted/60 px-6 py-16 text-center text-sm text-ink-muted">
            New journal essays are being written — please check back soon.
          </p>
        ) : (
          <Stagger className="space-y-10">
            {posts.map((post) => (
              <StaggerItem key={post.id}>
                <Link href={`/journal/${post.slug}`} className="group grid gap-6 rounded-sm border border-line-soft bg-surface p-5 shadow-soft transition-all duration-500 hover:-translate-y-0.5 hover:shadow-card sm:grid-cols-12">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-sm sm:col-span-5">
                    <div className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04]">
                      <ImageWithFallback src={post.coverImage} alt={post.title} className="h-full w-full" />
                    </div>
                  </div>
                  <div className="flex flex-col justify-center sm:col-span-7">
                    {post.category && <p className="eyebrow mb-3">{post.category}</p>}
                    <h2 className="serif-display text-3xl text-ink transition-colors group-hover:text-accent">{post.title}</h2>
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">{post.excerpt}</p>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="text-xs text-ink-faint">{formatDate(post.publishedAt)}</span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent">
                        Read Essay <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                      </span>
                    </div>
                  </div>
                </Link>
              </StaggerItem>
            ))}
          </Stagger>
        )}
      </div>
    </main>
  );
}
