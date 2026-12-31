"use client";

import { useState } from "react";
import Mongle from "@/components/mongle/Mongle";
import Sheet from "@/components/ui/Sheet";
import { ACCESSORIES, ROOM_ITEMS, bySlot } from "@/lib/mongle-closet";
import { SKINS } from "@/lib/mongle";
import { DISCOVER_AT, themeById } from "@/lib/discoveries";
import { activeSkin, collection, currentLook, recordedDays, unlockedSkins } from "@/lib/mongle-state";
import { cn } from "@/lib/utils";
import type { Entry, MongleState } from "@/types/journal";

type Tab = "items" | "skins" | "room";

interface Props {
  open: boolean;
  onClose: () => void;
  entries: Entry[];
  mongle: MongleState;
  today: string;
  onChange: (next: MongleState) => void;
}

/** 몽글 꾸미기 창 (원본: gratitude-lens renderCloset) */
export default function Closet({ open, onClose, entries, mongle, today, onChange }: Props) {
  const [tab, setTab] = useState<Tab>("items");
  const owned = collection(entries);
  const look = currentLook(entries, mongle, today);
  const days = recordedDays(entries);
  const skins = unlockedSkins(entries);
  const skin = activeSkin(entries, mongle);

  const toggleItem = (id: string) => {
    const base = look.filter((v) => v !== id);
    onChange({ ...mongle, customMode: true, equippedIds: look.includes(id) ? base : bySlot([...base, id]) });
  };
  const toggleRoom = (id: string) =>
    onChange({
      ...mongle,
      hiddenRoom: mongle.hiddenRoom.includes(id) ? mongle.hiddenRoom.filter((v) => v !== id) : [...mongle.hiddenRoom, id],
    });

  const tabs: Array<[Tab, string, string]> = [
    ["items", "Items", `${ACCESSORIES.filter((a) => owned[a.id]).length}/${ACCESSORIES.length}`],
    ["skins", "Skins", `${skins.size}/${SKINS.length}`],
    ["room", "Room", `${ROOM_ITEMS.filter((r) => days >= r.days).length}/${ROOM_ITEMS.length}`],
  ];

  return (
    <Sheet open={open} onClose={onClose} title="Dress up Mongle">
      <div className="mb-3 flex justify-center"><Mongle width={120} accessories={look} skinId={skin} /></div>

      <div className="mb-2 grid grid-cols-2 gap-2" role="group" aria-label="How Mongle dresses">
        {([[false, "From today’s entry"], [true, "I’ll choose"]] as const).map(([mode, label]) => (
          <button
            key={label}
            type="button"
            aria-pressed={mongle.customMode === mode}
            onClick={() => onChange({ ...mongle, customMode: mode, equippedIds: mode ? look : mongle.equippedIds })}
            className={cn("rounded-full border py-2 text-[13px]", mongle.customMode === mode ? "border-green-deep bg-green-card text-green-deep" : "border-gray-300 bg-white text-gray-600")}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="mb-4 text-center text-xs text-gray-500">
        {mongle.customMode ? "Choose from the items you have collected, one for each spot." : "Mongle dresses to match today’s entry and starts fresh tomorrow."}
      </p>

      <div className="mb-3 flex border-b border-gray-200" role="tablist">
        {tabs.map(([id, label, count]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn("flex-1 pb-2 text-sm", tab === id ? "border-b-2 border-green-deep text-green-deep" : "text-gray-500")}
          >
            {label} <small className="text-[11px]">{count}</small>
          </button>
        ))}
      </div>

      {tab === "items" && (
        <div className="grid grid-cols-3 gap-2">
          {ACCESSORIES.map((a) => (
            <Card key={a.id} on={look.includes(a.id)} locked={!owned[a.id]} onClick={() => toggleItem(a.id)}
              art={<Mongle width={64} accessories={owned[a.id] ? [a.id] : []} />}
              title={a.name} note={owned[a.id] ? `Collected ${owned[a.id]} ${owned[a.id] === 1 ? "time" : "times"}` : a.hint} />
          ))}
        </div>
      )}

      {tab === "skins" && (
        <div className="grid grid-cols-3 gap-2">
          {SKINS.map((s) => {
            const theme = s.id ? themeById(s.id) : null;
            const open = skins.has(s.id);
            return (
              <Card key={s.id || "base"} on={skin === s.id} locked={!open} onClick={() => onChange({ ...mongle, skinId: s.id })}
                art={<Mongle width={64} skinId={open ? s.id : ""} />}
                title={s.name}
                note={!theme ? "With you from the start" : open ? `Found: ${theme.title}` : `Opens after ${DISCOVER_AT} days of “${theme.clue}” lenses`} />
            );
          })}
        </div>
      )}

      {tab === "room" && (
        <ul className="space-y-2">
          {ROOM_ITEMS.map((r) => {
            const open = days >= r.days;
            const shown = open && !mongle.hiddenRoom.includes(r.id);
            return (
              <li key={r.id}>
                <button
                  type="button"
                  disabled={!open}
                  aria-pressed={shown}
                  onClick={() => toggleRoom(r.id)}
                  className={cn("flex w-full items-center gap-3 rounded-2xl border p-3 text-left", shown ? "border-green-deep/50 bg-green-card" : "border-gray-200 bg-white", !open && "opacity-60")}
                >
                  <span className="w-20 shrink-0 [&>svg]:max-h-12 [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: r.svg }} />
                  <span className="flex-1">
                    <span className="block text-sm text-gray-900">{r.name}</span>
                    <span className="block text-xs text-gray-500">{open ? `A gift for day ${r.days}` : `Opens on day ${r.days}, ${r.days - days} to go`}</span>
                  </span>
                  {open && <span className="text-xs text-gray-600">{shown ? "In the room" : "Put away"}</span>}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}

function Card({ on, locked, onClick, art, title, note }: {
  on: boolean; locked: boolean; onClick: () => void; art: React.ReactNode; title: string; note: string;
}) {
  return (
    <button
      type="button"
      disabled={locked}
      aria-pressed={on}
      onClick={onClick}
      className={cn("flex flex-col items-center rounded-2xl border px-1.5 pb-2.5 pt-4 text-center", on ? "border-green-deep/60 bg-green-card" : "border-gray-200 bg-white")}
    >
      <span className={cn("mb-1.5", locked && "opacity-30 grayscale")}>{art}</span>
      <span className="text-[12px] leading-tight text-gray-900">{title}</span>
      <span className="mt-1 text-[10.5px] leading-snug text-gray-500">{note}</span>
    </button>
  );
}
