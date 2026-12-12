import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Requiere permisos de administrador." }, { status: 403 });
  }

  const [users, visits, plays, episodes] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true, name: true, email: true, role: true, city: true, country: true,
        active: true, createdAt: true, lastLoginAt: true,
        _count: { select: { visits: true, plays: true } },
      },
    }),
    prisma.pageVisit.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    prisma.episodePlay.findMany({ orderBy: { createdAt: "desc" }, take: 500 }),
    prisma.episode.findMany({ include: { series: { select: { title: true } } }, orderBy: { playsCount: "desc" }, take: 10 }),
  ]);

  const uniqueSessions = new Set(visits.map((v) => v.sessionId)).size;
  const avgRetentionSec = plays.length
    ? Math.round(plays.reduce((a, p) => a + p.listenedSec, 0) / plays.length)
    : 0;

  return NextResponse.json({
    kpis: {
      totalUsers: users.length,
      totalVisits: visits.length,
      uniqueVisitors: uniqueSessions,
      totalPlays: plays.length,
      avgRetentionMin: Number((avgRetentionSec / 60).toFixed(1)),
    },
    users,
    visits: visits.slice(0, 100),
    topEpisodes: episodes,
  });
}
