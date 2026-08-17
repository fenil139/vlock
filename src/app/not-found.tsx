import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-[80vh] flex-col items-center justify-center bg-background px-5 text-center">
      <p className="eyebrow mb-6">Error 404</p>
      <h1 className="serif-display text-6xl text-ink sm:text-8xl">Lost in space</h1>
      <p className="mt-6 max-w-md text-base leading-relaxed text-ink-muted">
        The page you are looking for doesn&rsquo;t exist — perhaps it has been moved, or the
        address is incomplete.
      </p>
      <div className="mt-10 flex flex-wrap justify-center gap-4">
        <Link
          href="/"
          className="inline-flex h-12 items-center rounded-sm bg-ink px-7 text-sm font-medium text-background transition-colors hover:bg-accent"
        >
          Back to Home
        </Link>
        <Link
          href="/projects"
          className="inline-flex h-12 items-center rounded-sm border border-line px-7 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
        >
          Explore Projects
        </Link>
      </div>
    </main>
  );
}
