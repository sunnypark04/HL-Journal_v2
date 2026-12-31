"use client";

import { useState } from "react";
import CrisisScreen from "@/components/direction/CrisisScreen";
import ScreenHeader from "@/components/ui/ScreenHeader";
import AnswerCard from "@/components/write/AnswerCard";
import { MoodGauges } from "@/components/write/EmotionPicker";
import { getSettings } from "@/hooks/useSettings";
import { api } from "@/lib/api";
import { MAX_INTENSITY, customEmotions, moodValue, selectedEmotions, type Moods } from "@/lib/emotions";
import { maskPII } from "@/lib/utils";
import { longDate } from "@/components/views/RecordsView";
import type { Entry } from "@/types/journal";

interface Props {
  entry: Entry;
  today: string;
  skinId: string;
  onBack: () => void;
  onChange: (e: Entry) => void;
  onDelete: (id: string) => void;
}

/** 기록 하나 보기·고치기·지우기 */
export default function EntryView({ entry, today, skinId, onBack, onChange, onDelete }: Props) {
  const [edit, setEdit] = useState<{ content: string; tags: string; occurredOn: string; moods: Moods | null } | null>(null);
  const [asking, setAsking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [crisis, setCrisis] = useState(false);

  // 답변의 근거였던 구절이 고친 일기에 없으면, 이 답변은 예전 일기의 것이다
  // (구절은 개인정보를 가린 글에서 나왔으므로 같은 방식으로 가리고 견준다)
  const stale = !!entry.reflection?.evidence.some((q) => !maskPII(entry.content).includes(q));

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError("");
    setNotice("");
    try { await work(); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  const save = () => run(async () => {
    const res = await api<{ entry: Entry }>(`/api/entries/${entry.id}`, "PATCH", {
      content: edit!.content, occurredOn: edit!.occurredOn, tags: edit!.tags.split(","), ...(edit!.moods && { moods: edit!.moods }),
    });
    onChange(res.entry);
    setEdit(null);
    if (res.entry.crisisFlag && !entry.crisisFlag) setCrisis(true);
    else setNotice("Your changes are saved.");
  });

  const ask = () => run(async () => {
    const res = await api<{ entry?: Entry; crisis?: boolean }>("/api/reflect", "POST", { entryId: entry.id, tone: getSettings().feedbackTone, again: stale });
    if (res.entry) return onChange(res.entry);
    onChange({ ...entry, crisisFlag: true });
    setCrisis(true);
  });

  const remove = () => run(async () => {
    await api(`/api/entries/${entry.id}`, "DELETE");
    onDelete(entry.id);
  });

  if (crisis) return <CrisisScreen onClose={onBack} />;

  return (
    <div className="min-h-dvh bg-cream pb-12 pt-2">
      <ScreenHeader title={edit ? "Edit entry" : "Diary entry"} onBack={edit ? () => setEdit(null) : onBack} />
      <main className="px-5">
        {error && <p role="alert" className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}
        {notice && <p role="status" className="mb-3 rounded-xl bg-green-card px-3 py-2 text-[13px] text-green-deep">{notice}</p>}

        {edit ? (
          <div className="space-y-4">
            <label className="block text-[13px] text-gray-600">Date
              <input type="date" max={today} value={edit.occurredOn} onChange={(e) => setEdit({ ...edit, occurredOn: e.target.value })}
                className="mt-1 block w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-[16px] text-gray-900" />
            </label>
            <label className="block text-[13px] text-gray-600">Diary
              <textarea value={edit.content} rows={7} maxLength={4000} onChange={(e) => setEdit({ ...edit, content: e.target.value })}
                className="mt-1 block w-full resize-none rounded-xl border border-gray-200 bg-white p-3 text-[16px] leading-relaxed text-gray-900" />
            </label>
            <label className="block text-[13px] text-gray-600">Tags (separated by commas)
              <input value={edit.tags} onChange={(e) => setEdit({ ...edit, tags: e.target.value })}
                className="mt-1 block w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-[16px] text-gray-900" />
            </label>
            {edit.moods && selectedEmotions(edit.moods).length > 0 && (
              <div className="rounded-2xl bg-white p-4"><MoodGauges moods={edit.moods} onChange={(moods) => setEdit({ ...edit, moods })} /></div>
            )}
            <button type="button" disabled={busy} onClick={save} className="w-full rounded-full bg-green-deep py-3.5 text-[15px] text-white disabled:opacity-60">Save changes</button>
          </div>
        ) : (
          <>
            <article className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="mb-2 text-xs text-gray-500">{longDate(entry.occurredOn)}, {entry.occurredOn.slice(0, 4)}</p>
              <p className="whitespace-pre-line text-[16px] leading-[1.8] text-gray-900">{entry.content}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-xs text-gray-700">
                {selectedEmotions(entry.moods).map((e) => <span key={e.key} className="rounded-full px-2.5 py-1" style={{ background: e.soft }}>{e.label} {moodValue(entry.moods, e.key)}/{MAX_INTENSITY}</span>)}
                {customEmotions(entry.moods).map((c) => <span key={c} className="rounded-full bg-cream px-2.5 py-1">{c}</span>)}
                {entry.tags.map((t) => <span key={t} className="py-1 text-gray-600">#{t}</span>)}
              </div>
              <div className="mt-4 flex gap-4 border-t border-gray-100 pt-3 text-[13px] text-gray-600">
                <button type="button" onClick={() => setEdit({ content: entry.content, tags: entry.tags.join(", "), occurredOn: entry.occurredOn, moods: entry.moods })} className="underline underline-offset-4">Edit</button>
                <button type="button" onClick={() => setAsking(true)} className="text-red-700 underline underline-offset-4">Delete</button>
              </div>
              {asking && (
                <div role="alertdialog" aria-label="Delete entry" className="mt-3 rounded-2xl bg-red-50 p-3 text-[13px] text-gray-800">
                  <p>Delete this entry and its reply? This can’t be undone.</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" disabled={busy} onClick={remove} className="rounded-full bg-red-700 px-4 py-2 text-white">Delete</button>
                    <button type="button" onClick={() => setAsking(false)} className="rounded-full bg-white px-4 py-2">Keep it</button>
                  </div>
                </div>
              )}
            </article>

            <div className="mt-5">
              {entry.crisisFlag ? (
                <button type="button" onClick={() => setCrisis(true)} className="w-full rounded-2xl bg-white p-4 text-left text-sm leading-relaxed text-gray-700 shadow-sm">
                  This was a very heavy day. If it’s still hard, <span className="text-green-deep underline underline-offset-4">see who you can talk to</span>
                </button>
              ) : entry.reflection && !stale ? (
                <AnswerCard key={entry.reflection.body + entry.reflection.question} entry={entry} skinId={skinId} onCrisis={() => setCrisis(true)} onChange={onChange} />
              ) : (
                <>
                  {stale && <p className="mb-3 text-center text-[13px] leading-relaxed text-gray-600">You changed the diary, so the old reply no longer fits.</p>}
                  <button type="button" disabled={busy} onClick={ask} className="w-full rounded-full bg-green-deep py-3.5 text-[15px] text-white disabled:opacity-60">
                    {busy ? "Reading your diary..." : stale ? "Get a new reply" : "Get a reply from Mongle"}
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
