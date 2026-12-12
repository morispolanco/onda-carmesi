"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface User { id: string; name: string; email: string; role: string; }
interface Episode { id: string; number: number; title: string; airDate: string; status: string; cliffhanger: string; durationSec: number; scriptJson: any[]; }
interface Series { id: string; title: string; genre: string; synopsis: string; coverUrl: string; characters: any[]; episodes: Episode[]; }

export default function PublicPortalPage() {
  const [user, setUser] = useState<User | null>(null);
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [authMode, setAuthMode] = useState<"login" | "register" | null>(null);
  const [form, setForm] = useState({ name: "", email: "", password: "", city: "Ciudad de Guatemala" });
  const [msg, setMsg] = useState("");
  const [gtTime, setGtTime] = useState("--:--:--");

  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user || null));
    fetch("/api/series").then((r) => r.json()).then((d) => setSeriesList(d.series || []));
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: "/", referrer: document.referrer || "Directo", sessionId: sessionStorage.getItem("oc_sid") || (() => { const id = "s_" + Math.random().toString(36).slice(2); sessionStorage.setItem("oc_sid", id); return id; })() }),
    });
    const t = setInterval(() => {
      setGtTime(new Intl.DateTimeFormat("es-GT", { timeZone: "America/Guatemala", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date()));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setMsg("");
    const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
    const res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
    const data = await res.json();
    if (!res.ok) { setMsg(data.error || "Error"); return; }
    setUser(data.user);
    setAuthMode(null);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-studio-700 bg-studio-950/90 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-xl font-bold text-marfil">Onda Carmesí</h1>
            <p className="text-xs text-ambar-300">Portal Público de Oyentes · 5:00 PM Guatemala ({gtTime})</p>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            {(user?.role === "CREATOR" || user?.role === "ADMIN") && (
              <Link href="/studio" className="px-3 py-1.5 rounded-lg bg-studio-800 border border-studio-600 hover:border-ambar-400">Estudio Creadores</Link>
            )}
            {user?.role === "ADMIN" && (
              <Link href="/admin" className="px-3 py-1.5 rounded-lg bg-ambar-500/20 border border-ambar-400/50 text-ambar-300">Admin</Link>
            )}
            {user ? (
              <button onClick={logout} className="px-3 py-1.5 rounded-lg bg-studio-800 text-xs">Salir ({user.name})</button>
            ) : (
              <>
                <button onClick={() => setAuthMode("login")} className="px-3 py-1.5 rounded-lg bg-studio-800 text-xs">Ingresar</button>
                <button onClick={() => setAuthMode("register")} className="px-3 py-1.5 rounded-lg bg-carmesi-600 text-white text-xs font-semibold">Registrarse</button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full px-4 py-8 space-y-6">
        <section className="bg-studio-900 border border-studio-700 rounded-2xl p-6 space-y-4">
          <span className="text-xs uppercase tracking-wider text-carmesi-400 font-bold">Emisión Diaria · 30 Minutos · 5:00 PM GT</span>
          <h2 className="font-serif text-3xl font-bold">Cartelera de Radionovelas Románticas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {seriesList.map((s) => (
              <div key={s.id} className="bg-studio-950 border border-studio-800 rounded-2xl overflow-hidden">
                <img src={s.coverUrl} alt={s.title} className="w-full h-52 object-cover" />
                <div className="p-5 space-y-2">
                  <div className="text-xs text-ambar-300 font-semibold">{s.genre}</div>
                  <h3 className="font-serif text-2xl font-bold">{s.title}</h3>
                  <p className="text-sm text-stone-300">{s.synopsis}</p>
                  <div className="pt-3 space-y-2">
                    {s.episodes.map((ep) => (
                      <div key={ep.id} className="p-3 rounded-xl bg-studio-900 border border-studio-700 flex items-center justify-between gap-2">
                        <div>
                          <div className="text-xs text-ambar-300">Cap. {ep.number} · {ep.airDate} · 5:00 PM GT</div>
                          <div className="font-semibold text-sm">{ep.title}</div>
                        </div>
                        <span className="text-xs px-2.5 py-1 rounded-full bg-carmesi-600/30 text-carmesi-400">30:00 min</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      {authMode && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleAuth} className="bg-studio-900 border border-studio-700 rounded-2xl p-6 max-w-md w-full space-y-4">
            <h3 className="font-serif text-xl font-bold">{authMode === "register" ? "Registro de Oyente" : "Iniciar Sesión"}</h3>
            {authMode === "register" && (
              <input required placeholder="Nombre completo" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full bg-studio-950 border border-studio-700 rounded-xl px-3 py-2 text-sm" />
            )}
            <input required type="email" placeholder="Correo electrónico" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full bg-studio-950 border border-studio-700 rounded-xl px-3 py-2 text-sm" />
            <input required type="password" placeholder="Contraseña" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full bg-studio-950 border border-studio-700 rounded-xl px-3 py-2 text-sm" />
            {msg && <p className="text-xs text-carmesi-400">{msg}</p>}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAuthMode(null)} className="px-4 py-2 rounded-xl bg-studio-800 text-sm">Cancelar</button>
              <button type="submit" className="px-4 py-2 rounded-xl bg-carmesi-600 text-white text-sm font-semibold">Continuar</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
