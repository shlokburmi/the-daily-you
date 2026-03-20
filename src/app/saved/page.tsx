import Link from "next/link";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function SavedPage() {
  const supabase = createSupabaseServerClient();

  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;
  if (!userId) redirect("/auth/callback");

  const { data: editions, error } = await supabase
    .from("editions")
    .select("id,created_at,is_public")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(20);

  if (error) {
    redirect("/");
  }

  return (
    <main className="min-h-screen px-4 py-10">
      <div className="mx-auto w-full max-w-3xl">
        <div className="rounded-3xl border border-[var(--rule)] bg-white/30 p-6 backdrop-blur">
          <div className="text-center font-[var(--font-playfair)] text-3xl font-bold text-[var(--ink)]">
            Saved editions
          </div>
          <div className="mt-2 text-center text-sm text-[var(--muted-ink)]">
            Your personal archive from Supabase.
          </div>

          <div className="mt-6 space-y-3">
            {editions && editions.length ? (
              editions.map((e: any) => (
                <Link
                  key={e.id}
                  href={`/edition/${e.id}`}
                  className="flex items-center justify-between rounded-2xl border border-[var(--rule)] bg-white/40 px-4 py-3 transition hover:bg-white/60"
                >
                  <div className="text-sm font-semibold text-[var(--ink)]">Edition {e.id.slice(0, 8)}</div>
                  <div className="text-xs text-[var(--muted-ink)]">
                    {new Date(e.created_at).toLocaleDateString()}
                  </div>
                </Link>
              ))
            ) : (
              <div className="rounded-2xl border border-[var(--rule)] bg-white/40 px-4 py-4 text-sm text-[var(--muted-ink)]">
                No editions saved yet. Create your first one!
              </div>
            )}
          </div>

          <div className="mt-6 text-center">
            <Link
              href="/create"
              className="inline-flex rounded-2xl bg-[var(--ink)] px-5 py-3 text-sm font-semibold text-[var(--paper-bg)] transition hover:opacity-95"
            >
              Create a new edition
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

