"use client";

import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import type { MoodEmoji } from "@/lib/edition/mood";
import { moodEmojiToScore, makeMoodSparklineValues } from "@/lib/edition/mood";

type Edition = {
  id: string;
  created_at: string;
  is_public: boolean;
  answers_json: {
    variant: "Classic Broadsheet" | "Victorian" | "Tabloid";
    answer1: string;
    answer2: string;
    moodEmoji: MoodEmoji;
    answer4: string;
    answer5: string;
    answer6: string;
  };
  generated_json: {
    headline: string;
    subheadline: string;
    main_article: string;
    editorial: string;
    weather_text: string;
    tomorrow_outlook: string;
  };
};

function formatForParagraphs(text: string) {
  const parts = text
    .split(/\n{2,}/g)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length ? parts : [text.trim()];
}

function Sparkline({ seed, moodScore }: { seed: string; moodScore: number }) {
  const values = makeMoodSparklineValues(seed, moodScore);
  const w = 180;
  const h = 48;
  const pad = 6;

  const points = values
    .map((v, i) => {
      const x = pad + (i * (w - pad * 2)) / (values.length - 1);
      const y = pad + (1 - v / 10) * (h - pad * 2);
      return `${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <div className="mt-2">
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        <polyline points={points} fill="none" stroke="#1a1a1a" strokeWidth="2" />
        <polyline points={`${points} ${w - pad},${h - pad} ${pad},${h - pad}`} fill="rgba(26,26,26,0.06)" stroke="none" />
      </svg>
      <div className="mt-1 text-[11px] text-[var(--muted-ink)]">Mood index: {moodScore}/10</div>
    </div>
  );
}

export default function EditionClient({ edition }: { edition: Edition }) {
  const captureRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const variant = edition.answers_json.variant;
  const moodScore = useMemo(() => moodEmojiToScore(edition.answers_json.moodEmoji), [edition]);
  const paragraphs = useMemo(
    () => formatForParagraphs(edition.generated_json.main_article),
    [edition.generated_json.main_article],
  );

  const { dateText, cityText } = useMemo(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const city = tz.includes("/") ? tz.split("/").pop() : tz;
    const d = edition.created_at ? new Date(edition.created_at) : new Date();
    const date = d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
    return { dateText: date, cityText: city ?? "Your city" };
  }, [edition.created_at]);

  async function onCopyShareLink() {
    const url = `${window.location.origin}/edition/${edition.id}`;
    await navigator.clipboard.writeText(url);
  }

  async function onDownloadPng() {
    if (!captureRef.current) return;
    setDownloading(true);
    setDownloaded(false);

    try {
      const canvas = await html2canvas(captureRef.current, {
        backgroundColor: "#f5f0e8",
        scale: 2,
        useCORS: true,
      });
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob((b) => resolve(b)));
      if (!blob) throw new Error("Failed to create PNG.");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "the-daily-you-edition.png";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setDownloaded(true);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto w-full max-w-5xl">
        <div className="no-print mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-[var(--muted-ink)]">
            Your edition link:{" "}
            <span className="font-semibold text-[var(--ink)]">/edition/{edition.id}</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onDownloadPng}
              disabled={downloading}
              className="rounded-2xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--paper-bg)] transition disabled:opacity-60"
            >
              {downloading ? "Preparing..." : downloaded ? "Downloaded!" : "Download PNG"}
            </button>
            <button
              type="button"
              onClick={onCopyShareLink}
              className="rounded-2xl border border-[var(--rule)] bg-white/40 px-4 py-2 text-sm font-semibold transition hover:bg-white/60"
            >
              Copy share link
            </button>
          </div>
        </div>

        <div
          ref={captureRef}
          className={`relative rounded-3xl bg-[var(--paper-bg)] p-6 ${
            variant === "Victorian"
              ? "border border-[var(--rule)]"
              : variant === "Tabloid"
                ? "border-[3px] border-[var(--ink)]/25"
                : "border border-[var(--rule)]"
          }`}
        >
          <div className="pointer-events-none absolute inset-0 rounded-3xl bg-[radial-gradient(circle_at_10%_5%,rgba(26,26,26,0.06),transparent_50%),radial-gradient(circle_at_85%_0%,rgba(26,26,26,0.04),transparent_45%)]" />

          <div className="relative">
            {/* Masthead */}
            <div className="text-center">
              <div
                className={`pt-4 ${
                  variant === "Victorian" ? "border-t-2 border-[var(--ink)]/20" : "border-t border-[var(--ink)]/20"
                }`}
              />
              <div className="mt-2 text-[42px] font-[var(--font-playfair)] font-bold tracking-wider text-[var(--ink)]">
                THE DAILY YOU
              </div>
              <div
                className={`mx-auto mt-3 max-w-xl ${
                  variant === "Tabloid" ? "border-t-2 border-[var(--ink)]/25" : "border-t border-[var(--ink)]/20"
                }`}
              />

              <div className="mt-3 flex flex-col items-center justify-center gap-1 text-xs font-semibold text-[var(--muted-ink)] sm:flex-row sm:gap-6">
                <div>{dateText}</div>
                <div>City: {cityText}</div>
                <div>Price: One day well lived</div>
              </div>

              <div
                className={`mx-auto mt-3 max-w-xl ${
                  variant === "Victorian" ? "border-t-2 border-[var(--ink)]/20" : "border-t border-[var(--ink)]/20"
                }`}
              />

              {variant === "Victorian" ? (
                <div className="mt-1 text-[var(--muted-ink)] text-xs tracking-widest">✦ ✦ ✦</div>
              ) : null}
            </div>

            <div className="mt-6 grid grid-cols-3 gap-6">
              {/* Main (2/3) */}
              <section className="col-span-2">
                <div className="newspaper-divider border-b border-[var(--ink)]/20 pb-4">
                  <div className="text-[48px] font-[var(--font-playfair)] font-bold leading-[1.02] text-[var(--ink)]">
                    {edition.generated_json.headline}
                  </div>
                  <div className="mt-2 text-[22px] italic text-[var(--ink)]/90">
                    {edition.generated_json.subheadline}
                  </div>
                </div>

                <div className="mt-5 flex items-start gap-5">
                  {/* Photo placeholder */}
                  <figure className="w-[180px] shrink-0">
                    <div
                      className="relative overflow-hidden rounded-xl border border-[var(--rule)] bg-white/20 p-4"
                      style={{ filter: "sepia(0.8) contrast(1.1) grayscale(0.3)" }}
                    >
                      <div className="absolute inset-0 pointer-events-none bg-[repeating-linear-gradient(90deg,rgba(26,26,26,0.06)_0,rgba(26,26,26,0.06)_1px,transparent_1px,transparent_6px)] opacity-60" />
                      <div className="relative flex h-28 items-center justify-center">
                        <span className="text-[56px]">{edition.answers_json.moodEmoji}</span>
                      </div>
                    </div>
                    <figcaption className="mt-2 text-[11px] text-[var(--muted-ink)]">
                      Mood photograph, grayscale
                    </figcaption>
                  </figure>

                  <article className="flex-1">
                    <div className="newspaper-columns text-[13px] leading-6 text-[var(--ink)]/95">
                      {paragraphs.map((p, idx) => {
                        if (idx === 0) {
                          return (
                            <div key={idx} className="newspaper-dropcap">
                              <p>{p}</p>
                            </div>
                          );
                        }
                        return (
                          <p key={idx} className="break-inside-avoid">
                            {p}
                          </p>
                        );
                      })}
                    </div>
                  </article>
                </div>
              </section>

              {/* Sidebar (1/3) */}
              <aside className="col-span-1">
                <div className="rounded-2xl border border-[var(--rule)] bg-white/35 p-4">
                  <div className="text-xs font-bold tracking-widest text-[var(--ink)]">WEATHER REPORT</div>
                  <div className="mt-2 text-[13px] leading-6 text-[var(--muted-ink)]">
                    {edition.generated_json.weather_text}
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-[var(--rule)] bg-white/35 p-4">
                  <div className="text-xs font-bold tracking-widest text-[var(--ink)]">MARKET REPORT</div>
                  <Sparkline seed={edition.id} moodScore={moodScore} />
                </div>

                <div className="mt-4 rounded-2xl border border-[var(--rule)] bg-white/35 p-4">
                  <div className="text-xs font-bold tracking-widest text-[var(--ink)]">EDITORIAL</div>
                  <div className="mt-2 text-[13px] leading-6 text-[var(--muted-ink)]">
                    {edition.generated_json.editorial}
                  </div>
                </div>
              </aside>
            </div>

            <footer className="mt-6 border-t border-[var(--ink)]/20 pt-4">
              <div className="text-center">
                <div className="text-xs font-bold tracking-widest text-[var(--ink)]">
                  TOMORROW&apos;S OUTLOOK
                </div>
                <div className="mt-2 text-sm font-semibold text-[var(--ink)]/90">
                  {edition.generated_json.tomorrow_outlook}
                </div>
              </div>
            </footer>
          </div>
        </div>

        <div className="mt-5 text-center text-[11px] leading-5 text-[var(--muted-ink)] no-print">
          Print styling is enabled. For best results, download as PNG or use your browser print dialog.
        </div>
      </div>
    </main>
  );
}

