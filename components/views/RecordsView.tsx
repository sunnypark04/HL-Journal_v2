"use client";

import { useState } from "react";
import { EMOTION_FAMILIES, EMOTIONS, MAX_INTENSITY, hasMoodData, moodValue, strongestEmotion, type FamilyKey, type Moods } from "@/lib/emotions";
import { parseDayKey } from "@/lib/dates";
import { cn } from "@/lib/utils";
import type { Entry } from "@/types/journal";

interface Props {
  entries: Entry[];
  today: string;
  onOpen: (id: string) => void;
  onWrite: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const longDate = (key: string) => {
  const d = parseDayKey(key);
  return `${WEEKDAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
};

/** 기록 — 달력에서 날짜를 골라 그날의 일기를 본다 (원본: gratitude-lens renderJournal) */
export default function RecordsView({ entries, today, onOpen, onWrite }: Props) {
  const [ty, tm] = today.split("-").map(Number);
  const [month, setMonth] = useState({ y: ty, m: tm });
  const [day, setDay] = useState(today);

  const byDay = new Map<string, Entry[]>();
  for (const e of entries) byDay.set(e.occurredOn, [...(byDay.get(e.occurredOn) ?? []), e]);

  function move(delta: number) {
    const d = new Date(month.y, month.m - 1 + delta, 1);
    const next = { y: d.getFullYear(), m: d.getMonth() + 1 };
    const prefix = `${next.y}-${pad(next.m)}`;
    setMonth(next);
    // 그 달의 가장 최근 기록, 없으면 이번 달은 오늘, 다른 달은 1일
    setDay(entries.find((e) => e.occurredOn.startsWith(prefix))?.occurredOn ?? (today.startsWith(prefix) ? today : `${prefix}-01`));
  }

  const first = new Date(month.y, month.m - 1, 1).getDay();
  const total = new Date(month.y, month.m, 0).getDate();
  const isThisMonth = month.y === ty && month.m === tm;
  const list = byDay.get(day) ?? [];

  return (
    <div className="min-h-full bg-cream px-5 pb-28 pt-5">
      <h1 className="mb-3 text-[19px] text-gray-900">My diary</h1>

      <div className="rounded-3xl bg-white p-4 shadow-sm">
        <div className="mb-2 flex items-center justify-between">
          <button type="button" onClick={() => move(-1)} aria-label="Previous month" className="px-3 py-1 text-xl text-gray-600">‹</button>
          <p className="text-[16px] text-gray-900">{MONTHS[month.m - 1]} {month.y}</p>
          <button type="button" onClick={() => move(1)} disabled={isThisMonth} aria-label="Next month" className="px-3 py-1 text-xl text-gray-600 disabled:opacity-25">›</button>
        </div>
        <div className="grid grid-cols-7 text-center text-[11px] text-gray-500">{WEEKDAYS.map((w) => <span key={w}>{w.slice(0, 3)}</span>)}</div>
        <div className="mt-1 grid grid-cols-7 gap-y-1">
          {Array.from({ length: first }, (_, i) => <span key={`x${i}`} />)}
          {Array.from({ length: total }, (_, i) => {
            const key = `${month.y}-${pad(month.m)}-${pad(i + 1)}`;
            const its = byDay.get(key) ?? [];
            return (
              <button
                key={key}
                type="button"
                onClick={() => setDay(key)}
                disabled={key > today}
                aria-pressed={key === day}
                aria-label={`${MONTHS[month.m - 1]} ${i + 1}${its.length ? `, ${its.length} ${its.length === 1 ? "entry" : "entries"}` : ""}`}
                className={cn("flex h-[50px] flex-col items-center rounded-2xl pt-1 disabled:opacity-30", key === day && "bg-green-card")}
              >
                <span className={cn("text-[12px] leading-5", key === today ? "text-green-deep underline underline-offset-2" : "text-gray-700")}>{i + 1}</span>
                {its.length > 0 && <MoodMark moods={its[0].moods} />}
              </button>
            );
          })}
        </div>
        <ul className="mt-3 flex flex-wrap justify-center gap-x-3 gap-y-1 border-t border-gray-100 pt-3 text-[11px] text-gray-600">
          {EMOTION_FAMILIES.map((f) => (
            <li key={f.key} className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full" style={{ background: f.color }} />{f.title}</li>
          ))}
        </ul>
      </div>

      <div className="mb-2 mt-6 flex items-baseline justify-between">
        <h2 className="text-[16px] text-gray-900">{longDate(day)}</h2>
        <span className="text-xs text-gray-500">{list.length} {list.length === 1 ? "entry" : "entries"}</span>
      </div>
      {list.length === 0 && (
        <div className="rounded-3xl border border-dashed border-gray-300 px-5 py-7 text-center">
          <p className="text-sm text-gray-600">No entries for this day yet.</p>
          {day === today && <button type="button" onClick={onWrite} className="mt-3 rounded-full bg-green-deep px-6 py-2.5 text-sm text-white">Write</button>}
        </div>
      )}
      <ul className="space-y-2.5">
        {list.map((e) => <li key={e.id}><EntryCard entry={e} onOpen={() => onOpen(e.id)} /></li>)}
      </ul>
    </div>
  );
}

const ORDER: FamilyKey[] = ["energized", "calm", "low", "tense"];

/** 네 갈래를 한 원에 담은 표시. 진할수록 그 마음이 컸다 (원본: calendarMoodMark) */
function MoodMark({ moods }: { moods: Moods | null }) {
  if (!hasMoodData(moods)) return <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-gray-400" />;
  const slices = ORDER.map((family, i) => {
    const max = Math.max(0, ...EMOTIONS.filter((e) => e.family === family).map((e) => moodValue(moods, e.key)));
    const alpha = Math.round(Math.max(0.12, max / MAX_INTENSITY) * 255).toString(16).padStart(2, "0");
    return `${EMOTION_FAMILIES.find((f) => f.key === family)!.color}${alpha} ${i * 25}% ${(i + 1) * 25}%`;
  });
  return <span className="h-[22px] w-[22px] rounded-full" style={{ background: `conic-gradient(${slices.join(",")})` }} />;
}

export function EntryCard({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const top = strongestEmotion(entry.moods);
  const answer = entry.reflection?.body;
  return (
    <button type="button" onClick={onOpen} className="block w-full rounded-3xl bg-white p-4 text-left shadow-sm">
      <p className="line-clamp-3 whitespace-pre-line text-[15px] leading-relaxed text-gray-900">{entry.content}</p>
      <p className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-gray-600">
        {top && top.value > 0 && <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full" style={{ background: top.color }} />{top.label} {top.value}/{MAX_INTENSITY}</span>}
        {entry.tags.slice(0, 3).map((t) => <span key={t}>#{t}</span>)}
      </p>
      {answer && <p className="mt-3 border-t border-gray-100 pt-3 text-[13px] leading-relaxed text-gray-700"><span className="text-gray-500">Mongle:</span> {answer}</p>}
    </button>
  );
}
