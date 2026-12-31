/** 내 기록에서 몽글의 상태를 계산한다 (원본: gratitude-lens/app.js 의 currentLook, unlockedSkins 등) */

import { accessoryForLens, bySlot } from "@/lib/mongle-closet";
import { discoveryLevels, themeProgress, type SavorEntry } from "@/lib/discoveries";
import type { Entry, MongleState } from "@/types/journal";

/** 서로 다른 기록 날짜 수. 연속일 필요는 없다 */
export const recordedDays = (entries: Entry[]) => new Set(entries.map((e) => e.occurredOn)).size;

/**
 * 기록이 주는 소품. 좋았던 날은 렌즈에 맞는 소품, 힘들었던 날은 하트 반창고.
 * 위기 안내가 나온 날에는 보상을 주지 않는다.
 */
export function accessoryForEntry(entry: Entry): string | null {
  if (entry.crisisFlag) return null;
  if (!entry.reflection) return "sparkle";
  return entry.reflection.direction === "REFRAME" ? "heart_patch" : accessoryForLens(entry.reflection.lensId);
}

export function collection(entries: Entry[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const e of entries) {
    const id = accessoryForEntry(e);
    if (id) counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}

/** 답변에 나온 렌즈를 큰 발견에 센다 */
export const answeredLenses = (entries: Entry[]): SavorEntry[] =>
  entries
    .filter((e) => e.reflection?.lensId)
    .map((e) => ({ lensId: e.reflection!.lensId!, confirmedAt: `${e.occurredOn}T00:00:00Z` }));

export const themes = (entries: Entry[]) => themeProgress(answeredLenses(entries));

export function unlockedSkins(entries: Entry[]): Set<string> {
  const levels = discoveryLevels(answeredLenses(entries));
  return new Set(["", ...Object.keys(levels).filter((id) => levels[id] >= 1)]);
}

export const activeSkin = (entries: Entry[], m: MongleState) => (unlockedSkins(entries).has(m.skinId) ? m.skinId : "");

export function currentLook(entries: Entry[], m: MongleState, today: string): string[] {
  if (m.customMode) {
    const owned = collection(entries);
    return bySlot(m.equippedIds.filter((id) => owned[id]));
  }
  // entries는 최신순이라 뒤집어야 가장 최근 소품이 같은 부위에서 이긴다
  const todays = entries.filter((e) => e.occurredOn === today).map(accessoryForEntry).filter((v): v is string => Boolean(v));
  return bySlot(todays.reverse());
}
