"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Episode { id: string; number: number; title: string; airDate: string; status: string; cliffhanger: string; durationSec: number; }
interface Series { id: string; title: string; genre: string; synopsis: string; coverUrl: string; episodes: Episode[]; }

export default function PublicLandingBillboard() {
  const [seriesList, setSeriesList] = useState<Series[]>([]);
  const [gtTime, setGtTime] = useState("--:--:--");

  useEffect(() => {
    fetch("/api/series").then((r) => r.json()).then((d) => setSeriesList(d.series || []));
    fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "/",
        referrer: document.referrer || "Directo",
        sessionId: sessionStorage.getItem("oc_sid") || (() => { const id = "s_" + Math.random().toString(36).slice(2); sessionStorage.setItem("oc_sid", id); return id; })(),
      }),
    });
    const t = setInterval(() => {
      setGtTime(new Intl.DateTimeFormat("es-GT", { timeZone: "America/Guatemala", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).format(new Date()));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const hero = seriesList[0];

  return (
    <div className="min-h-screen flex flex-col bg-studio-950 text-marfil">
      <header className="border-b border-studio-700 bg-studio-950/95 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-xl font-bold text-marfil">Onda Carmesí</h1>
            <p className="text-xs text-ambar-300">Radionovelas Latinoamericanas · 5:00 PM Guatemala ({gtTime})</p>
          </div>
          <nav className="flex items-center gap-3 text-sm">
            <a href="#cartelera" className="px-3 py-1.5 rounded-lg bg-studio-800">Cartelera</a>
            <Link href="/studio" className="px-3 py-1.5 rounded-lg bg-studio-800 border border-studio-600 hover:border-ambar-400">Estudio Creadores</Link>
            <Link href="/admin" className="px-3 py-1.5 rounded-lg bg-ambar-500/20 border border-ambar-400/50 text-ambar-300">Analítica Admin</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto w-full px-4 py-8 space-y-10">
        <section className="relative rounded-3xl overflow-hidden border border-studio-700 min-h-[360px] flex items-end p-8">
          <img src={hero?.coverUrl || "/images/portales.jpg"} alt="Estreno" className="absolute inset-0 w-full h-full object-cover opacity-45" />
          <div className="absolute inset-0 bg-gradient-to-r from-studio-950 via-studio-950/80 to-transparent" />
          <div className="relative z-10 max-w-2xl space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-carmesi-600 text-white text-xs font-bold uppercase tracking-wider">Acceso Libre Sin Registro · 5:00 PM GT</span>
            <h2 className="font-serif text-4xl font-bold">{hero?.title || "Lluvia sobre los Portales"}</h2>
            <p className="text-stone-200 text-sm sm:text-base">{hero?.synopsis || "Pasiones prohibidas, secretos de sangre y villanas inolvidables cada tarde a las cinco, hora de Guatemala."}</p>
            <a href="#cartelera" className="inline-block px-6 py-3 rounded-xl bg-carmesi-600 hover:bg-carmesi-500 text-white font-bold text-sm">Ver Cartelera Estelar</a>
          </div>
        </section>

        <section id="cartelera" className="space-y-4">
          <h3 className="font-serif text-3xl font-bold">Cartelera Estelar en Emisión</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {seriesList.map((s) => (
              <article key={s.id} className="bg-studio-900 border border-studio-700 rounded-2xl overflow-hidden flex flex-col">
                <img src={s.coverUrl} alt={s.title} className="w-full h-44 object-cover" />
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="text-xs text-carmesi-400 font-semibold">{s.genre}</div>
                    <h4 className="font-serif text-lg font-bold mt-1">{s.title}</h4>
                    <p className="text-xs text-stone-400 mt-1 line-clamp-3">{s.synopsis}</p>
                  </div>
                  <div className="text-xs text-ambar-300 font-semibold pt-2 border-t border-studio-800">{s.episodes.length} capítulos · 30 min diarios</div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
