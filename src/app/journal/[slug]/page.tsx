import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowLeft } from "lucide-react";
import { getDb } from "@/lib/db";
import { journalPosts } from "@/db/schema";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const db = await getDb();
  const rows = await db.select().from(journalPosts).where(eq(journalPosts.slug, slug)).limit(1);
  if (rows.length === 0) return { title: "Essay not found" };
  return { title: rows[0].title, description: rows[0].excerpt ?? undefined };
}

export default async function JournalPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  const rows = await db.select().from(journalPosts).where(eq(journalPosts.slug, slug)).limit(1);
  if (rows.length === 0) notFound();
  const post = rows[0];

  return (
    <main className="pt-[72px]">
      <article className="mx-auto max-w-3xl px-5 py-16 sm:px-8 sm:py-20">
        <Link href="/journal" className="mb-8 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-ink-muted hover:text-accent">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden /> Journal
        </Link>
        {post.category && <p className="eyebrow mb-4">{post.category}</p>}
        <h1 className="serif-display text-4xl leading-tight text-ink sm:text-6xl">{post.title}</h1>
        <p className="mt-5 text-sm text-ink-faint">{formatDate(post.publishedAt)} · VLOCK STUDIO by RC</p>
        {post.excerpt && <p className="mt-8 border-l-2 border-accent pl-5 text-lg italic text-ink-muted">{post.excerpt}</p>}
        <div className="prose-light mt-10">
          {post.content?.split("\n").map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </article>
    </main>
  );
}
