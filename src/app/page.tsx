import Image from "next/image";
import Link from "next/link";
import LandingAuth from "@/components/auth/LandingAuth";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden px-4 py-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 lg:flex-row lg:items-start">
        <section className="flex-1">
          <div className="inline-flex items-center gap-3 rounded-full border border-[var(--rule)] bg-white/40 px-4 py-2 backdrop-blur">
            <span className="text-sm font-semibold text-[var(--ink)]">The Daily You</span>
            <span className="text-xs text-[var(--muted-ink)]">
              Vintage front pages, made from your day.
            </span>
          </div>

          <h1 className="mt-6 text-[clamp(34px,4.2vw,56px)] font-[var(--font-playfair)] font-bold leading-[1.02] tracking-tight text-[var(--ink)]">
            Your day. Front page news.
          </h1>

          <p className="mt-4 max-w-[62ch] text-sm leading-6 text-[var(--muted-ink)]">
            Answer six prompts. Claude typesets your story into a 1920s-style newspaper edition.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/create"
              className="rounded-2xl bg-[var(--ink)] px-5 py-3 text-center font-semibold text-[var(--paper-bg)] shadow-sm transition hover:opacity-95"
            >
              Create today&apos;s edition
            </Link>
            <div className="text-xs text-[var(--muted-ink)]">
              Download the PNG or share your edition link.
            </div>
          </div>

          <div className="mt-8 max-w-md">
            <LandingAuth />
          </div>
        </section>

        <section className="flex-1">
          <div className="relative overflow-hidden rounded-3xl border border-[var(--rule)] bg-white/30 p-3 backdrop-blur">
            <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_20%_10%,rgba(26,26,26,0.08),transparent_55%),radial-gradient(circle_at_75%_0%,rgba(26,26,26,0.05),transparent_40%)]" />
            <Image
              src="/sample-frontpage.svg"
              alt="Sample vintage newspaper front page"
              width={880}
              height={480}
              className="relative mx-auto h-auto w-full"
              priority
            />
          </div>

          <div className="mt-5 text-xs leading-5 text-[var(--muted-ink)]">
            Built with Next.js + Claude + Supabase. Paper-colored backgrounds and print-friendly layout included.
          </div>
        </section>
      </div>
    </main>
  );
}

