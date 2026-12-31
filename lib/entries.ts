/** DB의 일기와 답변을 화면이 쓰는 모양으로 바꾼다 (서버 전용) */

import type { CBTInsight, JournalEntry, MoodCheckIn, Prisma, ReflectDirection, SavorResult } from "@prisma/client";
import { ANGLES, LENSES, sourcesFor } from "@/lib/lens-bank";
import type { Moods } from "@/lib/emotions";
import type { Entry, Reflection, Source } from "@/types/journal";

/** SavorResult.reflectionLog */
export interface SavorLog {
  acknowledgment: string;
  question: string;
  evidence: string[];
  variantId: string;
}

export const REFRAME_VERSION = 3;

/** CBTInsight.bookInsights (v2 앱은 version 3) */
export interface ReframeLog {
  version: typeof REFRAME_VERSION;
  view: string;
  question: string;
  clue: string | null;
  evidence: string[];
  book: { id: string; label: string; idea: string; source: Source } | null;
  reflectionAnswer: string | null;
}

export const ENTRY_INCLUDE = { checkIn: true, savorResult: true, insight: true } satisfies Prisma.JournalEntryInclude;

export type FullEntry = JournalEntry & {
  checkIn: MoodCheckIn | null;
  savorResult: SavorResult | null;
  insight: CBTInsight | null;
};

function fromSavor(r: SavorResult): Reflection {
  const log = r.reflectionLog as unknown as SavorLog;
  const lens = LENSES[r.lensId];
  return {
    direction: "SAVOR",
    acknowledgment: log.acknowledgment ?? "",
    body: r.confirmedText ?? r.lensStatement, // confirmedText: 문장을 고칠 수 있던 때의 기록
    question: log.question ?? "",
    clue: null,
    evidence: log.evidence ?? [],
    basis: lens
      ? {
          label: lens.label,
          text: lens.basis || ANGLES[r.angle]?.basis || "",
          sources: sourcesFor(r.frameworkIds).map(({ citation, url }) => ({ text: citation, url })),
        }
      : null,
    lensId: r.lensId,
    reply: r.confirmedAnswer,
  };
}

function fromReframe(r: CBTInsight): Reflection | null {
  const log = r.bookInsights as unknown as ReframeLog;
  if (log?.version !== REFRAME_VERSION) return null; // 예전 영어 형식
  return {
    direction: "REFRAME",
    acknowledgment: r.entrySummary,
    body: r.confirmedText ?? log.view,
    question: log.question,
    clue: log.clue,
    evidence: log.evidence ?? [],
    basis: log.book ? { label: "An idea from a book", text: log.book.idea, sources: [log.book.source] } : null,
    lensId: null,
    reply: log.reflectionAnswer,
  };
}

export function reflectionOf(entry: FullEntry, direction: ReflectDirection | null = entry.direction): Reflection | null {
  if (direction === "SAVOR") return entry.savorResult ? fromSavor(entry.savorResult) : null;
  if (direction === "REFRAME") return entry.insight ? fromReframe(entry.insight) : null;
  return null;
}

export function toEntry(entry: FullEntry): Entry {
  return {
    id: entry.id,
    content: entry.content,
    tags: entry.tags,
    occurredOn: entry.occurredOn ?? entry.createdAt.toISOString().slice(0, 10),
    createdAt: entry.createdAt.toISOString(),
    moods: (entry.checkIn?.emotionIntensities as Moods | null) ?? null,
    crisisFlag: entry.crisisFlag,
    reflection: entry.crisisFlag ? null : reflectionOf(entry),
  };
}

// ── 입력 거르기 ──────────────────────────────────────────────────────────────

export const MAX_CONTENT = 4000;

export const cleanContent = (raw: unknown) =>
  typeof raw === "string" ? raw.replace(/\r\n/g, "\n").trim().slice(0, MAX_CONTENT) : "";

export function cleanTags(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw
    .filter((t): t is string => typeof t === "string")
    .map((t) => t.replace(/^#+/, "").replace(/\s+/g, " ").trim().slice(0, 40))
    .filter(Boolean))].slice(0, 8);
}

export function cleanDate(raw: unknown): string | null {
  if (typeof raw !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) return null;
  const d = new Date(`${raw}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(raw) ? raw : null;
}

export const titleFrom = (content: string) => content.split("\n")[0].slice(0, 60);
