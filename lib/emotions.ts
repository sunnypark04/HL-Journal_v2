/**
 * 감정 체크인 — 카드 네 장(valence × arousal)과 세부 감정 18개, 정도 1–5
 *
 * 카드와 세부 감정은 팀 문서 "감정 세분화"(2026-12-30)를 따른다.
 * 계산 함수의 원본: gratitude-lens/app.js 의 emotionFamilies, moodValue, moodAverages 등
 * 저장 모양: { joy: 4, anxiety: 2, custom: ["Freed"] }
 */

import type { MoodType } from "@/types";

export type FamilyKey = "energized" | "calm" | "tense" | "low";

/** { [감정 key]: 1–5, custom?: string[] } — MoodCheckIn.emotionIntensities 에 그대로 저장 */
export type Moods = Record<string, number | string[]> & { custom?: string[] };

export interface EmotionFamily {
  key: FamilyKey;
  /** 카드의 큰 단어 */
  title: string;
  /** 뜻을 돕는 비슷한 단어 */
  helper: string;
  /** 어느 사분면인지 */
  axis: string;
  color: string;
  soft: string;
  emotions: Array<[key: string, label: string, valence: number, arousal: number]>;
}

export const EMOTION_FAMILIES: EmotionFamily[] = [
  {
    key: "energized", title: "Energized", helper: "Excited", axis: "Good · High energy", color: "#E6B95E", soft: "#F6E5B8",
    emotions: [
      ["joy", "Happy", .78, .62], ["excitement", "Excited", .72, .82], ["pride", "Proud", .64, .61],
      ["interest", "Interested", .52, .57], ["confidence", "Confident", .68, .55],
    ],
  },
  {
    key: "calm", title: "Calm", helper: "Peaceful", axis: "Good · Low energy", color: "#8FA879", soft: "#DDE7D1",
    emotions: [
      ["calm", "Calm", .72, -.72], ["satisfaction", "Satisfied", .66, -.32], ["relief", "Relieved", .58, -.46],
      ["gratitude", "Grateful", .78, -.28], ["love", "Loving", .88, -.12],
    ],
  },
  {
    key: "tense", title: "Tense", helper: "Stressed", axis: "Hard · High energy", color: "#B791B5", soft: "#E9DCE8",
    emotions: [
      ["tension", "Tense", -.46, .72], ["anxiety", "Anxious", -.64, .76], ["anger", "Angry", -.76, .82], ["fear", "Afraid", -.82, .86],
    ],
  },
  {
    key: "low", title: "Low", helper: "Tired", axis: "Hard · Low energy", color: "#8FA7C5", soft: "#DCE5F0",
    emotions: [
      ["sadness", "Sad", -.72, -.58], ["loneliness", "Lonely", -.78, -.64], ["disappointment", "Disappointed", -.62, -.38],
      ["fatigue", "Tired", -.42, -.74],
    ],
  },
];

export interface EmotionDef {
  key: string;
  label: string;
  valence: number;
  arousal: number;
  family: FamilyKey;
  color: string;
  soft: string;
}

export const EMOTIONS: EmotionDef[] = EMOTION_FAMILIES.flatMap((family) =>
  family.emotions.map(([key, label, valence, arousal]) => ({
    key, label, valence, arousal, family: family.key, color: family.color, soft: family.soft,
  }))
);

const BY_KEY = new Map(EMOTIONS.map((e) => [e.key, e]));

export const MAX_CUSTOM = 8;
export const MAX_CUSTOM_LEN = 20;
/** 정도의 가장 큰 값 */
export const MAX_INTENSITY = 5;
/** 감정을 처음 눌렀을 때의 정도 */
export const DEFAULT_INTENSITY = 3;
/** 1–5를 읽는 말. PANAS(Watson, Clark & Tellegen, 1988)의 5점 척도 표현을 따랐다 */
const INTENSITY_LABELS = ["Very slightly", "A little", "Moderately", "Quite a bit", "Extremely"];

export const emotionByKey = (key: string) => BY_KEY.get(key) ?? null;

export function moodValue(moods: Moods | null | undefined, key: string): number {
  return Math.max(0, Math.min(MAX_INTENSITY, Number(moods?.[key]) || 0));
}

export function customEmotions(moods: Moods | null | undefined): string[] {
  return Array.isArray(moods?.custom) ? moods.custom.map(String).filter(Boolean).slice(0, MAX_CUSTOM) : [];
}

export function selectedEmotions(moods: Moods | null | undefined): EmotionDef[] {
  return EMOTIONS.filter(({ key }) => Object.prototype.hasOwnProperty.call(moods ?? {}, key));
}

export function hasMoodData(moods: Moods | null | undefined): boolean {
  return selectedEmotions(moods).some(({ key }) => moodValue(moods, key) > 0) || customEmotions(moods).length > 0;
}

export const intensityLabel = (value: number): string => INTENSITY_LABELS[value - 1] ?? "";

/** 고른 감정 중 가장 강한 것 */
export function strongestEmotion(moods: Moods | null | undefined): (EmotionDef & { value: number }) | null {
  return selectedEmotions(moods)
    .map((e) => ({ ...e, value: moodValue(moods, e.key) }))
    .sort((a, b) => b.value - a.value)[0] ?? null;
}

/** 감정별 평균 정도, 소수 한 자리 (그 감정을 고른 기록만으로 계산) */
export function moodAverages(list: Array<Moods | null>, defs: EmotionDef[] = EMOTIONS): Record<string, number> {
  return Object.fromEntries(defs.map(({ key }) => {
    const withMood = list.filter((m) => m && Object.prototype.hasOwnProperty.call(m, key));
    const sum = withMood.reduce((acc, m) => acc + moodValue(m, key), 0);
    return [key, withMood.length ? Math.round((sum / withMood.length) * 10) / 10 : 0];
  }));
}

/** 자주 고른 감정부터 */
export function topEmotions(list: Array<Moods | null>, limit = 4): EmotionDef[] {
  const counts = new Map<string, number>();
  list.forEach((m) => selectedEmotions(m).forEach(({ key }) => counts.set(key, (counts.get(key) ?? 0) + 1)));
  const averages = moodAverages(list);
  return EMOTIONS
    .filter(({ key }) => counts.has(key))
    .sort((a, b) => counts.get(b.key)! - counts.get(a.key)! || averages[b.key] - averages[a.key])
    .slice(0, limit);
}

/** 2026-12-31 전의 기록에만 있는 감정. 같은 뜻이면 합치고, 아니면 사용자가 고른 말을 그대로 남긴다 */
const OLD_EMOTIONS: Record<string, { key: string } | { word: string }> = {
  irritation: { key: "anger" }, lethargy: { key: "fatigue" },
  elation: { word: "Elated" }, tenderness: { word: "Tender" }, moved: { word: "Moved" },
  jealousy: { word: "Jealous" }, depression: { word: "Depressed" },
};

/** 예전 기록은 0–100이었다. 5보다 크면 다섯 칸으로 줄인다 (60 → 3) */
function toScale(raw: unknown): number {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.max(1, Math.min(MAX_INTENSITY, n > MAX_INTENSITY ? Math.ceil(n / 20) : Math.round(n)));
}

/** 클라이언트가 보낸 값과 DB의 예전 기록을 같은 모양으로 거른다 (서버에서 쓴다) */
export function sanitizeMoods(raw: unknown): Moods {
  const out: Moods = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const src = raw as Record<string, unknown>;
  const words: string[] = [];
  for (const [name, value] of Object.entries(src)) {
    const old = Object.prototype.hasOwnProperty.call(OLD_EMOTIONS, name) ? OLD_EMOTIONS[name] : { key: name };
    const v = toScale(value);
    if (!v) continue;
    if ("word" in old) words.push(old.word);
    else if (BY_KEY.has(old.key)) out[old.key] = Math.max(v, moodValue(out, old.key));
  }
  const typed = Array.isArray(src.custom) ? src.custom.filter((v): v is string => typeof v === "string") : [];
  const custom = [...new Set([...typed, ...words]
    .map((v) => v.replace(/\s+/g, " ").trim().slice(0, MAX_CUSTOM_LEN))
    .filter(Boolean))].slice(0, MAX_CUSTOM);
  if (custom.length) out.custom = custom;
  return out;
}

// ── HL-Journal의 8가지 기분과 잇기 ────────────────────────────────────────────
// DB의 Mood 칸을 그대로 쓰기 위한 표

const MOOD_OF_EMOTION: Record<string, MoodType> = {
  joy: "Happy", excitement: "Energetic", pride: "Happy", interest: "Hopeful", confidence: "Energetic",
  calm: "Calm", satisfaction: "Calm", relief: "Calm", gratitude: "Happy", love: "Happy",
  tension: "Anxious", anxiety: "Anxious", anger: "Angry", fear: "Anxious",
  sadness: "Sad", loneliness: "Sad", disappointment: "Sad", fatigue: "Overwhelmed",
};

/** 가장 강한 감정을 기존 Mood 값 하나로 바꾼다. 고른 감정이 없으면 NotSure */
export function moodTypeOf(moods: Moods | null | undefined): MoodType | "NotSure" {
  const top = strongestEmotion(moods);
  return top && top.value > 0 ? MOOD_OF_EMOTION[top.key] ?? "Calm" : "NotSure";
}

/** 좋은 감정과 힘든 감정 가운데 가장 큰 정도 (0–5, 없으면 0) */
export function valenceBalance(moods: Moods | null | undefined): { positive: number; negative: number } {
  let positive = 0;
  let negative = 0;
  for (const e of selectedEmotions(moods)) {
    const v = moodValue(moods, e.key);
    if (e.valence > 0) positive = Math.max(positive, v);
    else negative = Math.max(negative, v);
  }
  return { positive, negative };
}
