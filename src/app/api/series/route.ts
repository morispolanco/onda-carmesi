import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET() {
  const series = await prisma.series.findMany({
    include: {
      characters: true,
      episodes: { orderBy: { number: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ series });
}

export async function POST(req: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "CREATOR" && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "Solo creadores o administradores pueden crear radionovelas." }, { status: 403 });
  }
  const { title, genre, synopsis, coverUrl } = await req.json();
  const slug = String(title || "serie").toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + Date.now().toString().slice(-4);
  const created = await prisma.series.create({
    data: {
      slug,
      title,
      genre: genre || "Melodrama clásico romántico",
      synopsis: synopsis || "Radionovela diaria transmitida a las 5:00 PM hora de Guatemala.",
      coverUrl: coverUrl || "/images/portales.jpg",
      characters: {
        create: [
          { name: "Narrador Clásico", role: "Narrador", bio: "Voz cálida de presentación.", color: "#e8ae54", pitch: 0.85, rate: 0.92 },
          { name: "Protagonista", role: "Protagonista", bio: "Corazón apasionado.", color: "#e05d6f", pitch: 1.22, rate: 0.96 },
          { name: "Galán", role: "Interés romántico", bio: "Voz grave y decidida.", color: "#60a5fa", pitch: 0.78, rate: 0.93 },
          { name: "Antagonista", role: "Antagonista", bio: "Custodia un gran secreto.", color: "#c084fc", pitch: 0.92, rate: 0.88 }
        ],
      },
    },
    include: { characters: true, episodes: true },
  });
  return NextResponse.json({ series: created }, { status: 201 });
}
