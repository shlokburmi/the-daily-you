"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthCallbackClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createSupabaseBrowserClient();

  const [status, setStatus] = useState("Signing you in...");

  useEffect(() => {
    async function run() {
      const code = searchParams.get("code");
      if (!code) {
        router.replace("/saved");
        return;
      }

      try {
        if (!supabase) throw new Error("Supabase is not configured (missing env vars).");
        setStatus("Finalizing sign-in...");
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) throw error;
        router.replace("/saved");
      } catch (err) {
        setStatus(err instanceof Error ? err.message : "Sign-in failed.");
      }
    }

    run();
  }, [searchParams, router, supabase]);

  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-[var(--rule)] bg-white/30 p-8 text-center backdrop-blur">
      <div className="font-[var(--font-playfair)] text-2xl font-bold text-[var(--ink)]">
        The Daily You
      </div>
      <div className="mt-4 text-sm text-[var(--muted-ink)]">{status}</div>
    </div>
  );
}

