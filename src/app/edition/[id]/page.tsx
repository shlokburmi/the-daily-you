import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import EditionClient from "./EditionClient";

export const dynamic = "force-dynamic";

export default async function EditionPage({ params }: { params: { id: string } }) {
  const supabase = createSupabaseServerClient();

  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id ?? null;

  let query = supabase
    .from("editions")
    .select("id,user_id,created_at,is_public,answers_json,generated_json")
    .eq("id", params.id);

  if (!userId) {
    query = query.eq("is_public", true);
  }

  const { data, error } = await query.maybeSingle();

  if (error || !data) {
    notFound();
  }

  return <EditionClient edition={data as any} />;
}

