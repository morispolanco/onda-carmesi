"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminDashboardPage() {
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/overview");
    const json = await res.json();
    if (!res.ok) { setError(json.error || "Acceso restringido a administradores."); return; }
    setData(json);
  }

  useEffect(() => { load(); }, []);

  async function toggleRole(userId: string, role: string) {
    await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    load();
  }

  if (error) {
    return (
      <div className="min-h-screen bg-studio-950 text-marfil p-8 flex flex-col items-center justify-center gap-4">
        <p className="text-carmesi-400">{error}</p>
        <Link href="/" className="px-4 py-2 rounded-xl bg-studio-800 text-sm">Volver al Portal Público</Link>
      </div>
    );
  }

  if (!data) return <div className="min-h-screen bg-studio-950 text-marfil p-8">Cargando analítica...</div>;

  return (
    <div className="min-h-screen bg-studio-950 text-marfil p-6 max-w-7xl mx-auto space-y-6">
      <header className="flex items-center justify-between border-b border-studio-700 pb-4">
        <div>
          <h1 className="font-serif text-2xl font-bold">Panel Administrativo · Onda Carmesí</h1>
          <p className="text-xs text-ambar-300">Usuarios registrados y analítica completa de visitas y reproducciones</p>
        </div>
        <div className="flex gap-2 text-sm">
          <Link href="/" className="px-3 py-1.5 rounded-lg bg-studio-800">Portal Público</Link>
          <Link href="/studio" className="px-3 py-1.5 rounded-lg bg-studio-800">Estudio Creadores</Link>
        </div>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-studio-900 border border-studio-700 rounded-2xl p-4"><div className="text-xs text-stone-400">Usuarios Registrados</div><div className="text-2xl font-bold text-marfil">{data.kpis.totalUsers}</div></div>
        <div className="bg-studio-900 border border-studio-700 rounded-2xl p-4"><div className="text-xs text-stone-400">Visitas Totales</div><div className="text-2xl font-bold text-ambar-300">{data.kpis.totalVisits}</div></div>
        <div className="bg-studio-900 border border-studio-700 rounded-2xl p-4"><div className="text-xs text-stone-400">Visitantes Únicos</div><div className="text-2xl font-bold text-marfil">{data.kpis.uniqueVisitors}</div></div>
        <div className="bg-studio-900 border border-studio-700 rounded-2xl p-4"><div className="text-xs text-stone-400">Reproducciones</div><div className="text-2xl font-bold text-carmesi-400">{data.kpis.totalPlays}</div></div>
        <div className="bg-studio-900 border border-studio-700 rounded-2xl p-4"><div className="text-xs text-stone-400">Retención Media</div><div className="text-2xl font-bold text-emerald-400">{data.kpis.avgRetentionMin} min</div></div>
      </div>

      <section className="bg-studio-900 border border-studio-700 rounded-2xl p-5 space-y-3 overflow-x-auto">
        <h2 className="font-serif text-xl font-bold">Usuarios Registrados</h2>
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-stone-400 border-b border-studio-700">
            <tr><th className="py-2">Nombre</th><th>Correo</th><th>Ubicación</th><th>Rol</th><th>Visitas</th><th>Registro</th></tr>
          </thead>
          <tbody className="divide-y divide-studio-800">
            {data.users.map((u: any) => (
              <tr key={u.id}>
                <td className="py-2.5 font-medium">{u.name}</td>
                <td className="text-stone-300">{u.email}</td>
                <td className="text-stone-400">{u.city}, {u.country}</td>
                <td>
                  <select value={u.role} onChange={(e) => toggleRole(u.id, e.target.value)} className="bg-studio-950 border border-studio-700 rounded px-2 py-1 text-xs">
                    <option value="LISTENER">Oyente</option>
                    <option value="CREATOR">Creador</option>
                    <option value="ADMIN">Admin</option>
                  </select>
                </td>
                <td>{u._count.visits}</td>
                <td className="text-xs text-stone-400">{new Date(u.createdAt).toLocaleDateString("es-GT")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
