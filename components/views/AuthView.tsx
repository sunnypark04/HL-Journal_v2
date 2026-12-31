"use client";

import { useEffect, useState } from "react";
import Mongle from "@/components/mongle/Mongle";
import { api } from "@/lib/api";
import { localDayKey } from "@/lib/dates";
import { cn } from "@/lib/utils";

/** 로그인·회원가입 (화면 원본: gratitude-lens renderAuth) */
export default function AuthView({ onDone }: { onDone: () => Promise<void> }) {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sample, setSample] = useState(false);
  const signUp = mode === "signup";

  useEffect(() => {
    api<{ enabled: boolean }>("/api/auth/sample").then((r) => setSample(r.enabled)).catch(() => {});
  }, []);

  async function run(work: () => Promise<unknown>) {
    setBusy(true);
    setError("");
    try {
      await work();
      await onDone();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const body = Object.fromEntries(form.entries());
    void run(() => api(signUp ? "/api/auth/signup" : "/api/auth/login", "POST", body));
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-cream px-6 py-10">
      <div className="text-center">
        <p className="text-[26px] text-gray-900">HL Journal</p>
        <p className="mt-1.5 text-sm leading-relaxed text-gray-600">A gratitude journal<br />with room for hard days, too.</p>
      </div>
      <div className="my-5 flex justify-center"><Mongle width={150} /></div>

      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <div className="mb-4 grid grid-cols-2 rounded-full bg-cream p-1" role="tablist">
          {(["login", "signup"] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => { setMode(m); setError(""); }}
              className={cn("rounded-full py-2 text-sm", mode === m ? "bg-white text-green-deep shadow-sm" : "text-gray-500")}
            >
              {m === "login" ? "Log in" : "Sign up"}
            </button>
          ))}
        </div>

        <form onSubmit={submit} className="space-y-3">
          {signUp && <Field label="Name" name="name" autoComplete="name" placeholder="What should we call you?" maxLength={20} />}
          <Field label="Email" name="email" type="email" autoComplete="email" placeholder="name@example.com" />
          <Field label="Password" name="password" type="password" minLength={signUp ? 8 : undefined}
            autoComplete={signUp ? "new-password" : "current-password"} placeholder={signUp ? "At least 8 characters" : "Password"} />
          {error && <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-[13px] text-red-700">{error}</p>}
          <button type="submit" disabled={busy} className="w-full rounded-full bg-green-deep py-3.5 text-[15px] text-white disabled:opacity-60">
            {busy ? "One moment..." : signUp ? "Get started" : "Open my diary"}
          </button>
        </form>

        {sample && (
          <button
            type="button"
            disabled={busy}
            onClick={() => run(() => api("/api/auth/sample", "POST", { today: localDayKey(new Date()) }))}
            className="mt-3 w-full rounded-full border border-dashed border-gray-400 py-3 text-sm text-gray-700 disabled:opacity-60"
          >
            Look around with sample entries
          </button>
        )}
      </div>
      <p className="mt-4 text-center text-xs text-gray-500">Only your own entries are loaded.</p>
    </div>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1 block text-[13px] text-gray-600">{label}</span>
      <input required {...props} className="w-full rounded-xl border border-gray-200 bg-cream/50 px-3.5 py-2.5 text-[16px] outline-none placeholder:text-gray-400 focus:border-green-deep" />
    </label>
  );
}
