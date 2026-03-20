"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import type { MoodEmoji } from "@/lib/edition/mood";

type Variant = "Classic Broadsheet" | "Victorian" | "Tabloid";

const VARIANTS: Variant[] = ["Classic Broadsheet", "Victorian", "Tabloid"];

const MOODS: MoodEmoji[] = ["😤", "😔", "😐", "🙂", "🤩"];

type Answers = {
  answer1: string;
  answer2: string;
  moodEmoji: MoodEmoji;
  answer4: string;
  answer5: string;
  answer6: string;
};

const INITIAL: Answers = {
  answer1: "",
  answer2: "",
  moodEmoji: "😐",
  answer4: "",
  answer5: "",
  answer6: "",
};

function PressSpinner() {
  return (
    <div className="flex items-center justify-center gap-4">
      <svg
        width="56"
        height="56"
        viewBox="0 0 56 56"
        className="animate-spin [transform-origin:50%_50%]"
        aria-hidden="true"
      >
        <g fill="none" stroke="#1a1a1a" strokeWidth="2">
          <circle cx="28" cy="28" r="22" opacity="0.25" />
          <path d="M18 28h20" />
          <path d="M28 18v20" />
          <path d="M19.5 19.5l17 17" opacity="0.75" />
          <path d="M36.5 19.5l-17 17" opacity="0.75" />
        </g>
      </svg>
      <div className="text-left">
        <div className="text-sm font-semibold text-[var(--ink)]">Typesetting your edition...</div>
        <div className="mt-1 text-xs text-[var(--muted-ink)]">Please keep this tab open.</div>
      </div>
    </div>
  );
}

export default function CreatePage() {
  const router = useRouter();

  const [step, setStep] = useState(0); // 0..5
  const [variant, setVariant] = useState<Variant>("Classic Broadsheet");
  const [answers, setAnswers] = useState<Answers>(INITIAL);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const stepCount = 6;
  const canGoBack = step > 0;
  const isLast = step === stepCount - 1;

  const progress = useMemo(() => Array.from({ length: stepCount }, (_, i) => i), []);

  function goNext() {
    setError(null);
    setStep((s) => Math.min(stepCount - 1, s + 1));
  }

  function goBack() {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  }

  async function generateEdition() {
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ variant, answers }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.error ?? "Generation failed.");

      router.push(`/edition/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed.");
      setGenerating(false);
    }
  }

  const stepContent = (() => {
    const commonHeader = (
      <div className="text-center">
        <div className="text-sm font-semibold text-[var(--ink)]">Answer {step + 1} of 6</div>
      </div>
    );

    switch (step) {
      case 0:
        return (
          <div className="w-full">
            {commonHeader}
            <div className="mt-5 text-center font-[var(--font-playfair)] text-[28px] font-bold">
              What happened today?
            </div>
            <div className="mt-3 text-center text-xs text-[var(--muted-ink)]">
              200 characters max.
            </div>
            <textarea
              value={answers.answer1}
              onChange={(e) => setAnswers((a) => ({ ...a, answer1: e.target.value }))}
              className="mt-5 w-full resize-none rounded-2xl border border-[var(--rule)] bg-white/60 px-4 py-3 text-[13px] leading-5 outline-none placeholder:text-[var(--muted-ink)]/60"
              placeholder="A moment you’ll remember..."
              maxLength={200}
            />
            <div className="mt-2 text-right text-[11px] text-[var(--muted-ink)]">
              {answers.answer1.length}/200
            </div>
          </div>
        );
      case 1:
        return (
          <div className="w-full">
            {commonHeader}
            <div className="mt-5 text-center font-[var(--font-playfair)] text-[28px] font-bold">
              What was today&apos;s headline moment?
            </div>
            <div className="mt-3 text-center text-xs text-[var(--muted-ink)]">80 characters max.</div>
            <input
              value={answers.answer2}
              onChange={(e) => setAnswers((a) => ({ ...a, answer2: e.target.value }))}
              className="mt-5 w-full rounded-2xl border border-[var(--rule)] bg-white/60 px-4 py-3 text-[13px] outline-none placeholder:text-[var(--muted-ink)]/60"
              placeholder="The line that could go on the paper..."
              maxLength={80}
            />
            <div className="mt-2 text-right text-[11px] text-[var(--muted-ink)]">
              {answers.answer2.length}/80
            </div>
          </div>
        );
      case 2:
        return (
          <div className="w-full">
            {commonHeader}
            <div className="mt-5 text-center font-[var(--font-playfair)] text-[28px] font-bold">
              How would you rate today&apos;s mood?
            </div>
            <div className="mt-3 text-center text-xs text-[var(--muted-ink)]">Pick one emoji.</div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {MOODS.map((m) => {
                const active = answers.moodEmoji === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, moodEmoji: m }))}
                    className={`grid h-12 w-12 place-items-center rounded-2xl border transition ${
                      active
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper-bg)]"
                        : "border-[var(--rule)] bg-white/60"
                    }`}
                    aria-pressed={active}
                  >
                    <span className="text-[22px]">{m}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 text-center text-xs text-[var(--muted-ink)]">
              Mood score will appear in the market report.
            </div>
          </div>
        );
      case 3:
        return (
          <div className="w-full">
            {commonHeader}
            <div className="mt-5 text-center font-[var(--font-playfair)] text-[28px] font-bold">
              Who did you interact with?
            </div>
            <div className="mt-3 text-center text-xs text-[var(--muted-ink)]">100 characters max.</div>
            <textarea
              value={answers.answer4}
              onChange={(e) => setAnswers((a) => ({ ...a, answer4: e.target.value }))}
              className="mt-5 w-full resize-none rounded-2xl border border-[var(--rule)] bg-white/60 px-4 py-3 text-[13px] leading-5 outline-none placeholder:text-[var(--muted-ink)]/60"
              placeholder="A person (or people) worth noting..."
              maxLength={100}
            />
            <div className="mt-2 text-right text-[11px] text-[var(--muted-ink)]">
              {answers.answer4.length}/100
            </div>
          </div>
        );
      case 4:
        return (
          <div className="w-full">
            {commonHeader}
            <div className="mt-5 text-center font-[var(--font-playfair)] text-[28px] font-bold">
              What&apos;s one thing you learned or realized?
            </div>
            <div className="mt-3 text-center text-xs text-[var(--muted-ink)]">150 characters max.</div>
            <textarea
              value={answers.answer5}
              onChange={(e) => setAnswers((a) => ({ ...a, answer5: e.target.value }))}
              className="mt-5 w-full resize-none rounded-2xl border border-[var(--rule)] bg-white/60 px-4 py-3 text-[13px] leading-5 outline-none placeholder:text-[var(--muted-ink)]/60"
              placeholder="A quiet insight that stuck."
              maxLength={150}
            />
            <div className="mt-2 text-right text-[11px] text-[var(--muted-ink)]">
              {answers.answer5.length}/150
            </div>
          </div>
        );
      case 5:
        return (
          <div className="w-full">
            {commonHeader}
            <div className="mt-5 text-center font-[var(--font-playfair)] text-[28px] font-bold">
              Any weather, food, or color that defined today?
            </div>
            <div className="mt-3 text-center text-xs text-[var(--muted-ink)]">80 characters max.</div>
            <textarea
              value={answers.answer6}
              onChange={(e) => setAnswers((a) => ({ ...a, answer6: e.target.value }))}
              className="mt-5 w-full resize-none rounded-2xl border border-[var(--rule)] bg-white/60 px-4 py-3 text-[13px] leading-5 outline-none placeholder:text-[var(--muted-ink)]/60"
              placeholder="The sensory details..."
              maxLength={80}
            />
            <div className="mt-2 text-right text-[11px] text-[var(--muted-ink)]">
              {answers.answer6.length}/80
            </div>
          </div>
        );
      default:
        return null;
    }
  })();

  if (generating) {
    return (
      <main className="relative min-h-screen bg-[var(--paper-bg)] px-4 py-10">
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center justify-center rounded-3xl border border-[var(--rule)] bg-white/30 p-8 text-center backdrop-blur">
          <div className="text-[var(--muted-ink)]">Paper is warming up...</div>
          <div className="mt-2">
            <PressSpinner />
          </div>
          <div className="mt-6 flex items-center gap-2 rounded-2xl border border-[var(--rule)] bg-white/40 px-4 py-2 text-xs text-[var(--muted-ink)]">
            <span className="font-semibold text-[var(--ink)]">Tip:</span> Your edition link will appear next.
          </div>
          {error ? <div className="mt-4 text-sm text-red-600">{error}</div> : null}
        </div>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen bg-[var(--paper-bg)] px-4 py-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2" aria-label="Progress">
            {progress.map((i) => {
              const active = i <= step;
              return (
                <div
                  key={i}
                  className={`h-2 w-2 rounded-full ${active ? "bg-[var(--ink)]" : "bg-[var(--rule)]"}`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <label className="text-xs font-semibold text-[var(--muted-ink)]" htmlFor="variant">
              Style
            </label>
            <select
              id="variant"
              value={variant}
              onChange={(e) => setVariant(e.target.value as Variant)}
              className="rounded-xl border border-[var(--rule)] bg-white/60 px-3 py-2 text-xs outline-none"
            >
              {VARIANTS.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-[var(--rule)] bg-white/30 p-6 backdrop-blur">
          <div className="relative min-h-[520px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.28 }}
                className="absolute inset-0 px-2 py-4"
              >
                {stepContent}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goBack}
              disabled={!canGoBack}
              className="rounded-2xl border border-[var(--rule)] bg-white/50 px-4 py-2 text-sm font-semibold text-[var(--muted-ink)] transition disabled:opacity-40"
            >
              Back
            </button>

            <div className="flex items-center gap-3">
              {error ? <div className="text-sm text-red-600">{error}</div> : null}

              {!isLast ? (
                <button
                  type="button"
                  onClick={goNext}
                  className="rounded-2xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--paper-bg)] shadow-sm transition hover:opacity-95"
                >
                  Next
                </button>
              ) : (
                <button
                  type="button"
                  onClick={generateEdition}
                  className="rounded-2xl bg-[var(--ink)] px-5 py-2 text-sm font-semibold text-[var(--paper-bg)] shadow-sm transition hover:opacity-95"
                >
                  Generate edition
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-6 text-center text-[11px] leading-5 text-[var(--muted-ink)]">
          This is a demo-friendly flow. In production, you&apos;ll tune validations, RLS policies, and Claude model settings.
        </div>
      </div>
    </main>
  );
}

