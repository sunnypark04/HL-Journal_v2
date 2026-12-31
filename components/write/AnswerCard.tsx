"use client";

import { useState } from "react";
import Mongle from "@/components/mongle/Mongle";
import { api } from "@/lib/api";
import { faceForLens } from "@/lib/mongle";
import type { Entry, Reflection } from "@/types/journal";

interface Props {
  entry: Entry;
  skinId: string;
  /** 질문에 남긴 한 줄이 저장됐을 때 */
  onChange: (entry: Entry) => void;
  /** 남긴 한 줄에 위기 표현이 있을 때 */
  onCrisis: (entry: Entry) => void;
  /** 다 읽고 끝낼 때 (쓰기 흐름에서만) */
  onDone?: (entry: Entry) => void;
}

/**
 * 일기 하나에 답변 하나 — 몽글의 쪽지 한 장
 * 공감, 이어지는 말, (있으면) 일기 속 좋은 순간, 질문이 한 글로 읽힌다.
 * 어느 방향으로 답했는지는 화면에 드러내지 않고, 고르거나 평가하는 버튼도 두지 않는다.
 */
export default function AnswerCard({ entry, skinId, onChange, onCrisis, onDone }: Props) {
  const r = entry.reflection!;
  const [reply, setReply] = useState(r.reply ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const changed = reply.trim() !== (r.reply ?? "");

  async function finish() {
    if (!changed) return onDone?.(entry);
    setBusy(true);
    setError("");
    try {
      const res = await api<{ entry: Entry; crisis?: boolean }>("/api/reflect", "PATCH", { entryId: entry.id, reply });
      onChange(res.entry);
      if (res.crisis) return onCrisis(res.entry);
      setSaved(true);
      onDone?.(res.entry);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div aria-busy={busy}>
      <div className="relative z-10 -mb-3 flex justify-center">
        <Mongle width={112} skinId={skinId} face={r.lensId ? faceForLens(r.lensId) : "default"} />
      </div>

      <article className="space-y-3.5 rounded-3xl bg-white px-5 pb-5 pt-7 text-[16px] leading-[1.7] text-gray-900 shadow-sm">
        {r.acknowledgment && <p>{r.acknowledgment}</p>}
        <p>{r.body}</p>
        {r.clue && <p>You also wrote, “{r.clue.replace(/[\s.,;:]+$/, "").replace(/([^!?])$/, "$1.")}”</p>}
        {r.question && (
          <div>
            <label htmlFor="answer-reply" className="block">{r.question}</label>
            <input id="answer-reply" value={reply} onChange={(e) => { setReply(e.target.value); setSaved(false); }} maxLength={280} placeholder="One line, if something comes to mind"
              className="mt-3 w-full border-b border-gray-300 bg-transparent pb-2 text-[16px] outline-none placeholder:text-gray-400 focus:border-green-deep" />
          </div>
        )}
      </article>

      <Source r={r} />

      {saved && !changed && <p role="status" className="mt-3 rounded-xl bg-green-card px-3 py-2 text-[13px] text-green-deep">Saved.</p>}
      {error && <p role="alert" className="mt-3 rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}

      {(onDone || changed) && (
        <button type="button" disabled={busy} onClick={finish}
          className="mt-5 w-full rounded-full bg-green-deep py-3.5 text-[16px] text-white disabled:opacity-60">
          {busy ? "Saving..." : onDone ? "Done" : "Save"}
        </button>
      )}
    </div>
  );
}

/** 접어 둔 출처. 궁금한 사람만 연다 */
function Source({ r }: { r: Reflection }) {
  if (!r.basis && r.evidence.length === 0) return null;
  return (
    <details className="mt-3 px-2 text-[13px] leading-relaxed text-gray-600">
      <summary className="cursor-pointer py-1">Where this comes from</summary>
      {r.evidence.length > 0 && <p className="mt-1">Your diary: {r.evidence.map((q) => `“${q}”`).join(", ")}</p>}
      {r.basis && (
        <div className="mt-1.5">
          <p>{r.basis.label}: {r.basis.text}</p>
          {r.basis.sources.map((s) => (
            <p key={s.text} className="mt-1 text-xs text-gray-500">
              {s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{s.text}</a> : s.text}
            </p>
          ))}
        </div>
      )}
    </details>
  );
}
