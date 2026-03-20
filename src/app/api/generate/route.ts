import { NextResponse } from "next/server";
import { z } from "zod";
import Anthropic from "@anthropic-ai/sdk";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { MoodEmoji } from "@/lib/edition/mood";

export const runtime = "nodejs";

const requestSchema = z.object({
  variant: z.enum(["Classic Broadsheet", "Victorian", "Tabloid"]).default("Classic Broadsheet"),
  answers: z.object({
    answer1: z.string().min(1).max(200), // What happened today?
    answer2: z.string().min(1).max(80), // Headline moment
    moodEmoji: z.enum(["😤", "😔", "😐", "🙂", "🤩"] as unknown as [MoodEmoji, ...MoodEmoji[]]),
    answer4: z.string().min(1).max(100), // Interactions
    answer5: z.string().min(1).max(150), // Insight
    answer6: z.string().min(1).max(80), // Sensory detail
  }),
});

const responseSchema = z.object({
  headline: z.string(),
  subheadline: z.string(),
  main_article: z.string(),
  editorial: z.string(),
  weather_text: z.string(),
  tomorrow_outlook: z.string(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = requestSchema.parse(body);

    const anthropicApiKey = process.env.ANTHROPIC_API_KEY;
    if (!anthropicApiKey) {
      return NextResponse.json({ error: "Missing ANTHROPIC_API_KEY" }, { status: 500 });
    }

    const anthropic = new Anthropic({ apiKey: anthropicApiKey });

    const system = `You are a newspaper editor from the 1920s. Write in a formal, slightly dramatic journalistic voice. Be specific and personal using the details given. Make mundane events sound like major news.`;

    const user = `Create a newspaper front page from this person's day:
- Main event: ${parsed.answers.answer1}
- Headline moment: ${parsed.answers.answer2}
- Mood: ${parsed.answers.moodEmoji}
- Interactions: ${parsed.answers.answer4}
- Insight: ${parsed.answers.answer5}
- Sensory detail: ${parsed.answers.answer6}

Newspaper style variant: ${parsed.variant}

Return JSON: {headline, subheadline, main_article (400 words), editorial (60 words), weather_text (20 words), tomorrow_outlook (20 words)}
Return ONLY valid JSON. No markdown. No extra keys.`;

    const model = process.env.CLAUDE_MODEL ?? "claude-3-5-sonnet-latest";

    const msg = await anthropic.messages.create({
      model,
      max_tokens: 1100,
      temperature: 0.7,
      system,
      messages: [{ role: "user", content: user }],
    });

    const content = msg.content?.[0];
    const text =
      content && typeof content === "object" && "type" in content && content.type === "text"
        ? (content as any).text
        : "";

    const raw = text.trim();
    const firstBrace = raw.indexOf("{");
    const lastBrace = raw.lastIndexOf("}");
    const jsonCandidate =
      firstBrace >= 0 && lastBrace > firstBrace ? raw.slice(firstBrace, lastBrace + 1) : raw;

    const json = JSON.parse(jsonCandidate);
    const generated = responseSchema.parse(json);

    const supabase = createSupabaseServerClient();
    const { data: userData } = await supabase.auth.getUser();
    const userId = userData.user?.id ?? null;

    const { data: insertData, error: insertError } = await supabase
      .from("editions")
      .insert({
        user_id: userId,
        answers_json: {
          variant: parsed.variant,
          answer1: parsed.answers.answer1,
          answer2: parsed.answers.answer2,
          moodEmoji: parsed.answers.moodEmoji,
          answer4: parsed.answers.answer4,
          answer5: parsed.answers.answer5,
          answer6: parsed.answers.answer6,
        },
        generated_json: generated,
        is_public: true,
      })
      .select("id")
      .single();

    if (insertError) {
      return NextResponse.json(
        { error: insertError.message ?? "Failed to insert edition." },
        { status: 500 },
      );
    }

    return NextResponse.json({ id: insertData.id, generated });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Generation failed." },
      { status: 500 },
    );
  }
}

