"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function LandingAuth() {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  const [email, setEmail] = useState("");
  const [userId, setUserId] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    if (!supabase) {
      setUserId(null);
      return;
    }
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!mounted) return;
        setUserId(data.user?.id ?? null);
      })
      .catch(() => {
        // Missing env vars / not configured Supabase: keep widget in signed-out state.
      });
    return () => {
      mounted = false;
    };
  }, [supabase]);

  async function onSendLink(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    try {
      if (!supabase) throw new Error("Supabase is not configured (missing env vars).");
      const origin = window.location.origin;
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
        },
      });
      if (error) throw error;
      setStatus("Check your inbox for the sign-in link.");
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Failed to send link.");
    }
  }

  async function onSignOut() {
    try {
      if (!supabase) throw new Error("Supabase is not configured (missing env vars).");
      await supabase.auth.signOut();
      setUserId(null);
      setStatus(null);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : "Sign-out failed.");
    }
  }

  if (userId) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-[var(--rule)] bg-white/40 px-4 py-3 backdrop-blur">
        <div className="text-sm">
          <div className="font-semibold text-[var(--ink)]">Signed in</div>
          <div className="text-[var(--muted-ink)]">Your editions will save to your account.</div>
        </div>
        <div className="ml-auto flex items-center gap-3">
          <Link
            href="/saved"
            className="rounded-xl border border-[var(--rule)] bg-white/60 px-3 py-2 text-sm font-semibold transition hover:bg-white"
          >
            Saved
          </Link>
          <button
            type="button"
            onClick={onSignOut}
            className="rounded-xl bg-[var(--ink)] px-3 py-2 text-sm font-semibold text-[var(--paper-bg)] transition hover:opacity-90"
          >
            Sign out
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[var(--rule)] bg-white/40 px-4 py-4 backdrop-blur">
      <div className="mb-2 text-sm font-semibold text-[var(--ink)]">Save your editions</div>
      <form onSubmit={onSendLink} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
          className="w-full rounded-xl border border-[var(--rule)] bg-white/70 px-3 py-2 text-sm outline-none placeholder:text-[var(--muted-ink)]/70"
          type="email"
          required
          autoComplete="email"
        />
        <button
          type="submit"
          className="rounded-xl bg-[var(--ink)] px-4 py-2 text-sm font-semibold text-[var(--paper-bg)] transition hover:opacity-90"
        >
          Email me a link
        </button>
      </form>
      {status ? <div className="mt-2 text-xs text-[var(--muted-ink)]">{status}</div> : null}
    </div>
  );
}

