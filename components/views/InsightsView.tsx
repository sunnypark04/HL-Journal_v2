"use client";

import { useState } from "react";
import Mongle from "@/components/mongle/Mongle";
import { EntryCard } from "@/components/views/RecordsView";
import {
  MAX_INTENSITY, customEmotions, hasMoodData, moodAverages, selectedEmotions, topEmotions, valenceBalance, type Moods,
} from "@/lib/emotions";
import { DISCOVER_AT } from "@/lib/discoveries";
import { parseDayKey, localDayKey } from "@/lib/dates";
import { recordedDays, themes } from "@/lib/mongle-state";
import { cn } from "@/lib/utils";
import type { Entry } from "@/types/journal";

interface Props {
  entries: Entry[];
  today: string;
  onOpen: (id: string) => void;
}

/** 인사이트 — 감정의 흐름과 큰 발견 (원본: gratitude-lens renderInsights, renderDiscoveries) */
export default function InsightsView({ entries, today, onOpen }: Props) {
  const withMood = entries.filter((e) => hasMoodData(e.moods));
  const weekAgo = parseDayKey(today);
  weekAgo.setDate(weekAgo.getDate() - 6);
  const weekKey = localDayKey(weekAgo);
  const answered = entries.filter((e) => e.reflection);

  return (
    <div className="min-h-full bg-cream px-5 pb-28 pt-5">
      <h1 className="mb-3 text-[19px] text-gray-900">My insights</h1>
      <dl className="grid grid-cols-3 gap-2">
        <Stat label="Last 7 days" value={entries.filter((e) => e.occurredOn >= weekKey).length} />
        <Stat label="Days written" value={recordedDays(entries)} />
        <Stat label="Mongle’s notes" value={answered.length} />
      </dl>

      <Section title="How it felt over time" note={withMood.length >= 2 ? `Last ${Math.min(10, withMood.length)} entries` : ""}>
        <Trend entries={withMood.slice(0, 10).reverse()} />
      </Section>
      <Section title="Frequent feelings" note={withMood.length >= 6 ? "Last 3 entries vs. 3 before" : ""}>
        <TopEmotions list={withMood.map((e) => e.moods)} />
      </Section>
      <Section title="Emotion map" note="Bigger means stronger">
        <EmotionMap list={withMood.map((e) => e.moods)} />
      </Section>
      <Section title="Big discoveries" note={`Opens after ${DISCOVER_AT} similar days`}>
        <Discoveries entries={entries} onOpen={onOpen} />
      </Section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col-reverse rounded-2xl bg-white px-2 py-3 text-center shadow-sm">
      <dt className="mt-0.5 text-[11px] text-gray-500">{label}</dt>
      <dd className="text-[20px] text-gray-900">{value}</dd>
    </div>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mt-4 rounded-3xl bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h2 className="text-[16px] text-gray-900">{title}</h2>
        <span className="text-[11px] text-gray-500">{note}</span>
      </div>
      {children}
    </section>
  );
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-4 text-center text-[13px] leading-relaxed text-gray-500">{children}</p>;

// ── 마음의 흐름: 기록마다 가장 컸던 좋은 마음과 힘든 마음 ────────────────────

const W = 320, H = 150, L = 26, R = 12, T = 10, B = 22;
const SERIES = [
  { key: "positive", label: "Good feelings", color: "#4A7C3F" },
  { key: "negative", label: "Hard feelings", color: "#8A63B0" },
] as const;

function Trend({ entries }: { entries: Entry[] }) {
  const [pick, setPick] = useState<number | null>(null);
  const points = entries
    .map((e) => ({ day: e.occurredOn, ...valenceBalance(e.moods) }));
  if (points.length < 2) return <Empty>Pick your feelings in two or more entries<br />to see how they change.</Empty>;

  const step = (W - L - R) / (points.length - 1);
  const x = (i: number) => L + i * step;
  const y = (v: number) => T + ((MAX_INTENSITY - v) * (H - T - B)) / MAX_INTENSITY;
  const active = pick ?? points.length - 1;
  const p = points[active];
  const short = (key: string) => `${Number(key.slice(5, 7))}/${Number(key.slice(8))}`;

  return (
    <div data-no-swipe>
      <div className="mb-1 flex flex-wrap items-center gap-x-4 text-[12px] text-gray-700" aria-live="polite">
        <span className="tabular-nums text-gray-500">{short(p.day)}</span>
        {SERIES.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5">
            <i className="h-[3px] w-3.5 rounded-full" style={{ background: s.color }} />{s.label} <b className="tabular-nums">{p[s.key]}</b>
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label="Strength of good and hard feelings in each entry">
        {[0, 1, 2, 3, 4, 5].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#E7E5E0" strokeWidth={1} />
            <text x={L - 6} y={y(v) + 3} textAnchor="end" fontSize={9} fill="#6B7280">{v}</text>
          </g>
        ))}
        <line x1={x(active)} x2={x(active)} y1={T} y2={H - B} stroke="#C9C5BC" strokeWidth={1} />
        {SERIES.map((s) => (
          <polyline key={s.key} points={points.map((q, i) => `${x(i)},${y(q[s.key])}`).join(" ")} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        ))}
        {SERIES.map((s) => <circle key={s.key} cx={x(active)} cy={y(p[s.key])} r={4.5} fill={s.color} stroke="#fff" strokeWidth={2} />)}
        {points.map((q, i) => (
          <g key={i}>
            {(points.length <= 6 || i % 2 === (points.length - 1) % 2) && (
              <text x={x(i)} y={H - 6} textAnchor={i === points.length - 1 ? "end" : i === 0 ? "start" : "middle"} fontSize={9} fill="#6B7280">{short(q.day)}</text>
            )}
            <rect x={x(i) - step / 2} y={0} width={step} height={H} fill="transparent" onPointerEnter={() => setPick(i)} onClick={() => setPick(i)} />
          </g>
        ))}
      </svg>
      <details className="mt-1 text-[12px] text-gray-600">
        <summary className="cursor-pointer">See the numbers</summary>
        <table className="mt-1.5 w-full text-center tabular-nums">
          <thead><tr><th className="font-normal">Date</th><th className="font-normal">Good</th><th className="font-normal">Hard</th></tr></thead>
          <tbody>{points.map((q, i) => <tr key={i}><td>{short(q.day)}</td><td>{q.positive}</td><td>{q.negative}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}

function TopEmotions({ list }: { list: Array<Moods | null> }) {
  const top = topEmotions(list, 5);
  const averages = moodAverages(list);
  const recent = moodAverages(list.slice(0, 3));
  const before = moodAverages(list.slice(3, 6));
  const customs = new Map<string, number>();
  list.forEach((m) => customEmotions(m).forEach((c) => customs.set(c, (customs.get(c) ?? 0) + 1)));
  if (!top.length) return <Empty>Pick feelings when you write to see which ones come up most.</Empty>;
  const has = (part: Array<Moods | null>, key: string) => part.some((m) => selectedEmotions(m).some((e) => e.key === key));
  return (
    <>
      <ul className="space-y-3">
        {top.map((e) => {
          const count = list.filter((m) => m && e.key in m).length;
          // 두 구간에 모두 나온 감정만 비교한다. 한쪽에만 있으면 0과 비교하게 되어 뜻이 달라진다
          const both = has(list.slice(0, 3), e.key) && has(list.slice(3, 6), e.key);
          const delta = Math.round((recent[e.key] - before[e.key]) * 10) / 10;
          return (
            <li key={e.key}>
              <p className="mb-1 flex justify-between text-[13px] text-gray-800">
                <span>{e.label} <span className="text-gray-500">{count}×</span></span>
                <span className="tabular-nums text-gray-600">avg {averages[e.key]}{both && delta !== 0 && ` (${delta > 0 ? "+" : ""}${delta})`}</span>
              </p>
              <div className="h-2 rounded-r bg-gray-100"><div className="h-2 rounded-r" style={{ width: `${(averages[e.key] / MAX_INTENSITY) * 100}%`, background: e.color }} /></div>
            </li>
          );
        })}
      </ul>
      {customs.size > 0 && <p className="mt-3 text-[12px] leading-relaxed text-gray-600">In your own words: {[...customs].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([c, n]) => (n > 1 ? `${c} ${n}×` : c)).join(", ")}</p>}
    </>
  );
}

/** 가까운 감정끼리 이름이 겹치지 않을 만큼만 서로 민다. 이름이 가로로 길어서 좌우를 더 벌리고, 양 끝의 축 이름은 비워 둔다 (300×230 상자 기준 %) */
function placeDots(defs: Array<{ key: string; valence: number; arousal: number }>, averages: Record<string, number>) {
  const [w, h] = [300, 230];
  const dots = defs.map((d) => ({ key: d.key, size: 18 + (averages[d.key] / MAX_INTENSITY) * 22, x: (0.5 + d.valence * 0.34) * w, y: (0.5 - d.arousal * 0.38) * h }));
  for (let round = 0; round < 60; round++) {
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const [a, b] = [dots[i], dots[j]];
        const [dx, dy] = [b.x - a.x || 0.1, b.y - a.y || 0.1];
        const gap = Math.hypot(dx * 0.62, dy);
        const push = (Math.max(30, (a.size + b.size) / 2 + 6) - gap) / 2;
        if (push <= 0) continue;
        a.x -= (dx / gap) * push; a.y -= (dy / gap) * push;
        b.x += (dx / gap) * push; b.y += (dy / gap) * push;
      }
    }
    for (const d of dots) { d.x = Math.min(w - 56, Math.max(56, d.x)); d.y = Math.min(h - 32, Math.max(32, d.y)); }
  }
  return dots.map((d) => ({ ...d, left: (d.x / w) * 100, top: (d.y / h) * 100 }));
}

function EmotionMap({ list }: { list: Array<Moods | null> }) {
  const defs = topEmotions(list, 10);
  const averages = moodAverages(list);
  if (!defs.length) return <Empty>The feelings you pick appear here by how pleasant and how active they are.</Empty>;
  return (
    <div className="affect-preview" role="img" aria-label={`Emotion map: ${defs.map((d) => `${d.label} average ${averages[d.key]} out of ${MAX_INTENSITY}`).join(", ")}`}>
      <span className="axis-label axis-top">High energy</span><span className="axis-label axis-bottom">Low energy</span>
      <span className="axis-label axis-left">Hard</span><span className="axis-label axis-right">Good</span>
      <i className="axis-horizontal" /><i className="axis-vertical" />
      {placeDots(defs, averages).map((p, i) => (
        <b key={p.key} className="affect-dot" style={{ ["--dot-size" as string]: `${p.size}px`, ["--dot-color" as string]: defs[i].color, left: `${p.left}%`, top: `${p.top}%` }}>{defs[i].label}</b>
      ))}
    </div>
  );
}

function Discoveries({ entries, onOpen }: { entries: Entry[]; onOpen: (id: string) => void }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const progress = themes(entries);
  const found = progress.filter((t) => t.level >= 1).sort((a, b) => b.count - a.count);
  const growing = progress.filter((t) => t.level === 0 && t.count > 0).sort((a, b) => b.count - a.count).slice(0, 3);
  if (!found.length && !growing.length) return <Empty>The more you write,<br />the clearer it gets what you are grateful for.</Empty>;

  return (
    <div className="space-y-2">
      {found.map((t) => {
        const open = openId === t.id;
        const mine = entries.filter((e) => e.reflection?.lensId && t.lenses.includes(e.reflection.lensId));
        return (
          <div key={t.id}>
            <button type="button" aria-expanded={open} onClick={() => setOpenId(open ? null : t.id)} className="flex w-full items-center gap-3 rounded-2xl bg-cream p-3 text-left">
              <Mongle width={64} skinId={t.id} face="happy" />
              <span>
                <span className="block text-[15px] text-gray-900">I’m {t.title}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-gray-600">{t.line}</span>
                <span className="mt-1 block text-[11px] text-green-deep">{t.count} days, {t.level >= 2 ? "a deeper discovery" : "new skin unlocked"}</span>
              </span>
            </button>
            {open && <ul className="mt-2 space-y-2 rounded-3xl bg-cream p-2">{mine.map((e) => <li key={e.id}><EntryCard entry={e} onOpen={() => onOpen(e.id)} /></li>)}</ul>}
          </div>
        );
      })}
      {growing.map((t) => (
        <div key={t.id} className="flex items-center gap-3 px-1 py-1.5 text-[13px] text-gray-700">
          <span className="flex gap-1" aria-hidden="true">
            {Array.from({ length: t.next ?? 0 }, (_, i) => <i key={i} className={cn("h-2.5 w-2.5 rounded-full border border-green-progress", i < t.count && "bg-green-progress")} />)}
          </span>
          “{t.clue}” on {t.count} {t.count === 1 ? "day" : "days"}. {(t.next ?? 0) - t.count} more for a big discovery.
        </div>
      ))}
    </div>
  );
}
