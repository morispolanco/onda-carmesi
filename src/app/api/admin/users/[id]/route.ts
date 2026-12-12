import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }
  const { id } = await params;
  const { role, active } = await req.json();
  const updated = await prisma.user.update({
    where: { id },
    data: { ...(role ? { role } : {}), ...(typeof active === "boolean" ? { active } : {}) },
    select: { id: true, name: true, email: true, role: true, active: true },
  });
  return NextResponse.json({ user: updated });
}
