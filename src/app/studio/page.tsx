"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function CreatorStudioPage() {
  const [seriesList, setSeriesList] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  async function load() {
    const res = await fetch("/api/series");
    const data = await res.json();
    setSeriesList(data.series || []);
    if (!selectedId && data.series?.[0]) setSelectedId(data.series[0].id);
  }

  useEffect(() => { load(); }, []);

  async function generateOneClick() {
    if (!selectedId) return;
    setGenerating(true);
    setStatusMsg("");
    const res = await fetch("/api/episodes/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ seriesId: selectedId }),
    });
    const data = await res.json();
    setGenerating(false);
    if (!res.ok) {
      setStatusMsg(data.error || "Inicia sesión como Creador o Admin para generar capítulos.");
      return;
    }
    setStatusMsg(`Capítulo ${data.episode.number} ("${data.episode.title}") generado con duración exacta de 30:00 min y programado para las 5:00 PM GT.`);
    load();
  }

  const active = seriesList.find((s) => s.id === selectedId);

  return (
    <div className="min-h-screen bg-studio-950 text-marfil p-6 max-w-6xl mx-auto space-y-6">
      <header className="flex items-center justify-between border-b border-studio-700 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold">Estudio de Creadores · Onda Carmesí</h1>
          <p className="text-xs text-ambar-300">Producción diaria automatizada de capítulos románticos de 30 minutos</p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link href="/" className="px-3 py-1.5 rounded-lg bg-studio-800">Portal Público</Link>
          <Link href="/admin" className="px-3 py-1.5 rounded-lg bg-studio-800">Panel Admin</Link>
        </div>
      </header>

      <div className="bg-studio-900 border border-studio-700 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <label className="text-xs text-stone-400 block">Radionovela activa</label>
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className="bg-studio-950 border border-studio-600 rounded-xl px-3 py-2 text-sm">
            {seriesList.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
        </div>
        <button disabled={generating} onClick={generateOneClick} className="px-5 py-3 rounded-xl bg-carmesi-600 hover:bg-carmesi-500 text-white font-semibold text-sm shadow-lg disabled:opacity-50">
          {generating ? "Generando capítulo de 30 min..." : "✨ Generar Capítulo Completo (30 min) en 1 Clic"}
        </button>
      </div>

      {statusMsg && <div className="p-4 rounded-xl bg-ambar-500/15 border border-ambar-400/50 text-ambar-300 text-sm">{statusMsg}</div>}

      {active && (
        <div className="space-y-3">
          <h2 className="font-serif text-xl font-bold">Capítulos de {active.title}</h2>
          {active.episodes.map((ep: any) => (
            <div key={ep.id} className="p-4 rounded-xl bg-studio-900 border border-studio-700 flex items-center justify-between">
              <div>
                <div className="text-xs text-ambar-300">Capítulo {ep.number} · {ep.airDate} · 5:00 PM GT · {ep.status}</div>
                <div className="font-serif font-bold text-lg">{ep.title}</div>
                <div className="text-xs text-stone-400 italic">Cliffhanger: {ep.cliffhanger}</div>
              </div>
              <span className="font-mono text-xs px-3 py-1 rounded-full bg-studio-800">{Math.round(ep.durationSec / 60)}:00 min</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
