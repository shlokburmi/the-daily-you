export type MoodEmoji = "😤" | "😔" | "😐" | "🙂" | "🤩";

export function moodEmojiToScore(mood: MoodEmoji): number {
  switch (mood) {
    case "😤":
      return 2;
    case "😔":
      return 3;
    case "😐":
      return 5;
    case "🙂":
      return 7;
    case "🤩":
      return 9;
  }
}

function hashString(input: string) {
  // Simple deterministic hash for stable sparkline per edition id.
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeMoodSparklineValues(editionSeed: string, moodScore: number) {
  const rand = mulberry32(hashString(editionSeed));
  const values: number[] = [];
  const points = 14;
  for (let i = 0; i < points; i++) {
    const drift = (i - (points - 1) / 2) * 0.12;
    const noise = (rand() - 0.5) * 3.0;
    const v = Math.max(0, Math.min(10, moodScore + drift + noise));
    values.push(v);
  }
  return values;
}

