import { Suspense } from "react";
import AuthCallbackClient from "./AuthCallbackClient";

export default function AuthCallbackPage() {
  return (
    <main className="min-h-screen px-4 py-10">
      <Suspense
        fallback={
          <div className="mx-auto max-w-xl rounded-3xl border border-[var(--rule)] bg-white/30 p-8 text-center backdrop-blur">
            <div className="font-[var(--font-playfair)] text-2xl font-bold text-[var(--ink)]">
              The Daily You
            </div>
            <div className="mt-4 text-sm text-[var(--muted-ink)]">Loading...</div>
          </div>
        }
      >
        <AuthCallbackClient />
      </Suspense>
    </main>
  );
}

