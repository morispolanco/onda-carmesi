import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { generateFull30MinEpisode } from "@/lib/episode-generator";

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "CREATOR" && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Acceso restringido a creadores y administradores." }, { status: 403 });
  }
  const { seriesId, airDate } = await req.json();
  const series = await prisma.series.findUnique({
    where: { id: seriesId },
    include: { characters: true, episodes: { orderBy: { number: "desc" }, take: 1 } },
  });
  if (!series) return NextResponse.json({ error: "Radionovela no encontrada." }, { status: 404 });

  const lastEp = series.episodes[0];
  const nextNumber = lastEp ? lastEp.number + 1 : 1;
  const gtDate = airDate || new Date().toLocaleDateString("en-CA", { timeZone: "America/Guatemala" });

  const generated = await generateFull30MinEpisode({
    seriesTitle: series.title,
    synopsis: series.synopsis,
    nextNumber,
    previousCliffhanger: lastEp?.cliffhanger,
    characters: series.characters,
  });

  const episode = await prisma.episode.create({
    data: {
      seriesId: series.id,
      number: nextNumber,
      title: generated.title,
      airDate: gtDate,
      status: "SCHEDULED",
      cliffhanger: generated.cliffhanger,
      durationSec: generated.durationSec,
      scriptJson: generated.lines as unknown as object,
    },
  });

  return NextResponse.json({ episode }, { status: 201 });
}
