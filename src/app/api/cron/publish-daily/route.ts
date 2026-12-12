import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Ejecutado automáticamente por Vercel Cron todos los días a las 23:00 UTC (5:00 PM Guatemala)
export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (process.env.CRON_SECRET && authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const todayGt = new Date().toLocaleDateString("en-CA", { timeZone: "America/Guatemala" });
  const result = await prisma.episode.updateMany({
    where: { airDate: todayGt, status: "SCHEDULED" },
    data: { status: "ON_AIR" },
  });
  return NextResponse.json({ ok: true, dateGt: todayGt, publishedCount: result.count });
}
