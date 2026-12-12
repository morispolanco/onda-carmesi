import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    const body = await req.json();
    const ua = req.headers.get("user-agent") || "";
    const deviceType = /mobile/i.test(ua) ? "mobile" : /tablet|ipad/i.test(ua) ? "tablet" : "desktop";
    const browser = /firefox/i.test(ua) ? "Firefox" : /safari/i.test(ua) && !/chrome/i.test(ua) ? "Safari" : /edg/i.test(ua) ? "Edge" : "Chrome";
    const country = req.headers.get("x-vercel-ip-country") || body.country || "Guatemala";
    const city = req.headers.get("x-vercel-ip-city") || body.city || "Ciudad de Guatemala";

    if (body.event === "play" && body.episodeId) {
      await prisma.episodePlay.create({
        data: {
          episodeId: body.episodeId,
          userId: user?.id,
          sessionId: String(body.sessionId || "anon"),
          listenedSec: Number(body.listenedSec || 0),
          completed: Boolean(body.completed),
        },
      });
      await prisma.episode.update({
        where: { id: body.episodeId },
        data: { playsCount: { increment: 1 } },
      });
      return NextResponse.json({ ok: true });
    }

    await prisma.pageVisit.create({
      data: {
        path: String(body.path || "/"),
        userId: user?.id,
        sessionId: String(body.sessionId || "anon"),
        deviceType,
        browser,
        country,
        city,
        referrer: String(body.referrer || "Directo"),
        durationSec: Number(body.durationSec || 0),
      },
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 200 });
  }
}
