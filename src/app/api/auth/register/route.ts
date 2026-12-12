import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionToken, SESSION_COOKIE } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { name, email, password, city, country } = await req.json();
    if (!name || !email || !password || password.length < 6) {
      return NextResponse.json({ error: "Nombre, correo y contraseña (mín. 6 caracteres) son obligatorios." }, { status: 400 });
    }
    const normalized = String(email).trim().toLowerCase();
    const exists = await prisma.user.findUnique({ where: { email: normalized } });
    if (exists) {
      return NextResponse.json({ error: "Ya existe una cuenta registrada con este correo." }, { status: 409 });
    }
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: {
        name: String(name).trim(),
        email: normalized,
        passwordHash,
        role: "LISTENER",
        city: city || req.headers.get("x-vercel-ip-city") || "Ciudad de Guatemala",
        country: country || req.headers.get("x-vercel-ip-country") || "Guatemala",
        lastLoginAt: new Date(),
      },
      select: { id: true, name: true, email: true, role: true, city: true, country: true },
    });

    const token = await createSessionToken({ userId: user.id, email: user.email, role: user.role });
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });
    return res;
  } catch (err) {
    return NextResponse.json({ error: "Error al registrar usuario." }, { status: 500 });
  }
}
