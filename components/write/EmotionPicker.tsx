"use client";

import { useEffect, useId, useRef, useState } from "react";
import Mongle from "@/components/mongle/Mongle";
import {
  DEFAULT_INTENSITY, EMOTION_FAMILIES, MAX_CUSTOM, MAX_CUSTOM_LEN, MAX_INTENSITY,
  customEmotions, intensityLabel, moodValue, selectedEmotions, type FamilyKey, type Moods,
} from "@/lib/emotions";
import { cn } from "@/lib/utils";

interface Props {
  moods: Moods;
  skinId: string;
  onChange: (next: Moods) => void;
}

/**
 * 감정 고르기 — 카드 네 장 → 누른 카드의 세부 감정 → 정도 1–5
 * 처음에는 카드만 보인다. 여러 카드를 오가며 골라도 앞에서 고른 감정은 그대로 남는다.
 */
export default function EmotionPicker({ moods, skinId, onChange }: Props) {
  const [open, setOpen] = useState<FamilyKey | null>(null);
  const [typing, setTyping] = useState(false);
  const [draft, setDraft] = useState("");
  const panelRef = useRef<HTMLElement>(null);
  const panelId = useId();
  const selected = selectedEmotions(moods);
  const custom = customEmotions(moods);
  const family = EMOTION_FAMILIES.find((f) => f.key === open);

  useEffect(() => { if (open) panelRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }); }, [open]);

  function toggle(key: string) {
    const next = { ...moods };
    if (key in next) delete next[key];
    else next[key] = DEFAULT_INTENSITY;
    onChange(next);
  }

  function addCustom() {
    const label = draft.replace(/\s+/g, " ").trim().slice(0, MAX_CUSTOM_LEN);
    if (!label || custom.includes(label) || custom.length >= MAX_CUSTOM) return;
    onChange({ ...moods, custom: [...custom, label] });
    setDraft("");
  }

  function removeCustom(label: string) {
    const { custom: _, ...rest } = moods;
    const left = custom.filter((c) => c !== label);
    onChange((left.length ? { ...rest, custom: left } : rest) as Moods);
  }

  return (
    <div>
      <p className="mb-3 text-center text-sm leading-relaxed text-gray-600">Tap a card. You can pick from more than one.</p>

      <div className="grid grid-cols-2 gap-2.5">
        {EMOTION_FAMILIES.map((f) => {
          const isOpen = f.key === open;
          const count = selected.filter((e) => e.family === f.key).length;
          return (
            <button
              key={f.key}
              type="button"
              aria-expanded={isOpen}
              aria-controls={isOpen ? panelId : undefined}
              onClick={() => setOpen(isOpen ? null : f.key)}
              className="relative flex flex-col items-center rounded-3xl border-2 px-2 pb-3.5 pt-4 text-center transition-colors"
              style={{ background: isOpen || count ? f.soft : "#fff", borderColor: isOpen ? f.color : "transparent" }}
            >
              <div aria-hidden="true" className={cn("card-mongle", isOpen && `is-${f.key}`)}><Mongle width={104} skinId={skinId} face={f.key} /></div>
              <span className="mt-2 text-[15px] leading-snug text-gray-900"><b>{f.title}</b> <span className="text-gray-700">/ {f.helper}</span></span>
              <span className="mt-0.5 text-[12px] text-gray-600">{f.axis}</span>
              {count > 0 && (
                <span className="absolute right-2.5 top-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-gray-800 px-1.5 text-[12px] tabular-nums text-white">
                  {count}<span className="sr-only"> picked</span>
                </span>
              )}
            </button>
          );
        })}
      </div>

      {family && (
        <section ref={panelRef} id={panelId} aria-label={`${family.title} feelings`} className="mt-2.5 scroll-mb-4 rounded-3xl p-4" style={{ background: family.soft }}>
          <h2 className="mb-2.5 text-[14px] text-gray-800">Which feels closest? Pick all that fit.</h2>
          <div className="flex flex-wrap gap-2">
            {family.emotions.map(([key, label]) => {
              const on = key in moods;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(key)}
                  className={cn("min-h-[40px] rounded-full border px-4 text-[14px]", on ? "border-gray-800 bg-gray-800 text-white" : "border-transparent bg-white text-gray-800")}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {selected.length > 0 && (
        <section className="mt-2.5 rounded-3xl bg-white p-4 shadow-sm">
          <h2 className="mb-3 text-[14px] text-gray-800">How strong was it?</h2>
          <MoodGauges moods={moods} onChange={onChange} />
        </section>
      )}

      {typing || custom.length > 0 ? (
        <section className="mt-2.5 rounded-3xl bg-white p-4 shadow-sm">
          <label htmlFor="custom-emotion" className="mb-2 block text-[14px] text-gray-800">Any other feelings?</label>
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addCustom(); }}>
            <input
              id="custom-emotion"
              autoFocus={typing}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={MAX_CUSTOM_LEN}
              placeholder="e.g. torn, freed"
              className="min-w-0 flex-1 rounded-full border border-gray-200 px-4 py-2 text-[16px] outline-none placeholder:text-gray-400 focus:border-green-deep"
            />
            <button type="submit" disabled={!draft.trim()} className="shrink-0 rounded-full bg-green-deep px-4 text-sm text-white disabled:opacity-40">Add</button>
          </form>
          {custom.length > 0 && (
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {custom.map((label) => (
                <span key={label} className="flex items-center rounded-full bg-cream py-1 pl-3 text-[13px] text-gray-800">
                  {label}
                  <button type="button" onClick={() => removeCustom(label)} aria-label={`Remove ${label}`} className="px-2.5 text-gray-500">×</button>
                </span>
              ))}
            </div>
          )}
        </section>
      ) : (
        <button type="button" onClick={() => setTyping(true)} className="mx-auto mt-2 block px-4 py-2.5 text-[13px] text-gray-600 underline underline-offset-4">Any other feelings?</button>
      )}
    </div>
  );
}

const STEPS = Array.from({ length: MAX_INTENSITY }, (_, i) => i + 1);

/** 감정별 정도 1–5. 다섯 칸 중 하나를 누르면 거기까지 찬다 */
export function MoodGauges({ moods, onChange }: { moods: Moods; onChange: (next: Moods) => void }) {
  const group = useId();
  return (
    <div className="space-y-4">
      {selectedEmotions(moods).map(({ key, label, color }) => {
        const value = moodValue(moods, key);
        return (
          <fieldset key={key}>
            <legend className="sr-only">How {label.toLowerCase()}, from 1 to {MAX_INTENSITY}</legend>
            <p className="mb-0.5 flex justify-between text-[14px]">
              <span className="text-gray-900">{label}</span>
              <span className="tabular-nums text-gray-600">{value} · {intensityLabel(value)}</span>
            </p>
            <div className="flex gap-1">
              {STEPS.map((step) => (
                <label key={step} className="flex-1 cursor-pointer py-2.5">
                  <input
                    type="radio" name={`${group}-${key}`} value={step} checked={step === value}
                    onChange={() => onChange({ ...moods, [key]: step })}
                    aria-label={`${step}, ${intensityLabel(step)}`}
                    className="peer sr-only"
                  />
                  <span
                    className={cn("block h-3 bg-gray-200 transition-colors peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gray-800", step === 1 && "rounded-l-full", step === MAX_INTENSITY && "rounded-r-full")}
                    style={step <= value ? { background: color } : undefined}
                  />
                </label>
              ))}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
