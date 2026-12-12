import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || (user.role !== "CREATOR" && user.role !== "ADMIN")) {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json();
  const updated = await prisma.episode.update({
    where: { id },
    data: {
      title: body.title,
      airDate: body.airDate,
      status: body.status,
      cliffhanger: body.cliffhanger,
      durationSec: body.durationSec,
      scriptJson: body.scriptJson,
    },
  });
  return NextResponse.json({ episode: updated });
}
