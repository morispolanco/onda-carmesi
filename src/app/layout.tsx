import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Onda Carmesí — Radionovelas Románticas (5:00 PM Guatemala)",
  description: "Plataforma full-stack de creación, transmisión diaria de 30 minutos y analítica de radionovelas románticas.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="dark">
      <body className="min-h-screen bg-studio-950 text-marfil antialiased">{children}</body>
    </html>
  );
}
