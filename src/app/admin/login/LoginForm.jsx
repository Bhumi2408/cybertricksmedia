"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Lock, User } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Login failed");
      router.replace("/admin");
      router.refresh();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const input =
    "h-12 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-[15px] text-ink outline-none transition focus:border-brand-400 focus:ring-4 focus:ring-brand-100";

  return (
    <div
      className="grid min-h-screen place-items-center px-4"
      style={{ background: "linear-gradient(140deg, #0e1230 0%, #1a2152 38%, #241b52 68%, #2e1a48 100%)" }}
    >
      <form onSubmit={submit} className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)]">
        <span className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 via-plum-600 to-accent-500 text-white">
          <Lock className="size-5" />
        </span>
        <h1 className="mt-5 text-[24px] font-extrabold text-ink">Admin Login</h1>
        <p className="mt-1 text-[14px] text-ink-mute">Cybertricks Media website panel</p>

        <div className="mt-7 space-y-4">
          <label className="relative block">
            <User className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
            <input className={input} placeholder="Username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </label>
          <label className="relative block">
            <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-ink-mute" />
            <input className={input} type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
        </div>

        {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-[13px] font-medium text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand-600 via-plum-600 to-accent-500 text-[15px] font-semibold text-white transition hover:brightness-110 disabled:opacity-70"
        >
          {busy && <Loader2 className="size-4 animate-spin" />}
          Log in
        </button>
      </form>
    </div>
  );
}
