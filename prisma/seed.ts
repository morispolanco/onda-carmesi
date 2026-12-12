import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateFull30MinEpisode } from "../src/lib/episode-generator";

const prisma = new PrismaClient();

async function main() {
  const adminHash = await bcrypt.hash("Admin2026!", 10);
  const creatorHash = await bcrypt.hash("Creador2026!", 10);

  await prisma.user.upsert({
    where: { email: "admin@ondacarmesi.gt" },
    update: {},
    create: {
      email: "admin@ondacarmesi.gt",
      name: "Dirección General",
      passwordHash: adminHash,
      role: "ADMIN",
      city: "Antigua Guatemala",
      country: "Guatemala",
    },
  });

  await prisma.user.upsert({
    where: { email: "guionista@ondacarmesi.gt" },
    update: {},
    create: {
      email: "guionista@ondacarmesi.gt",
      name: "Sofía Castellanos",
      passwordHash: creatorHash,
      role: "CREATOR",
      city: "Ciudad de Guatemala",
      country: "Guatemala",
    },
  });

  const series = await prisma.series.upsert({
    where: { slug: "lluvia-sobre-los-portales" },
    update: {},
    create: {
      slug: "lluvia-sobre-los-portales",
      title: "Lluvia sobre los Portales",
      genre: "Melodrama clásico de época",
      synopsis:
        "En una Antigua Guatemala envuelta en neblina y campanas de las cinco, Clara Montalvo descubre que el hombre que salvó la imprenta familiar guarda la carta que separó a sus padres.",
      coverUrl: "/images/portales.jpg",
      characters: {
        create: [
          { name: "Narrador Clásico", role: "Narrador", bio: "Voz profunda de la radio clásica.", color: "#e8ae54", pitch: 0.85, rate: 0.92 },
          { name: "Clara Montalvo", role: "Protagonista", bio: "Joven apasionada y decidida.", color: "#e05d6f", pitch: 1.25, rate: 0.98 },
          { name: "Sebastián Valdivia", role: "Interés romántico", bio: "Arquitecto marcado por una promesa.", color: "#60a5fa", pitch: 0.78, rate: 0.94 },
          { name: "Doña Beatriz", role: "Antagonista", bio: "Matriarca dispuesta a ocultar el pasado.", color: "#c084fc", pitch: 0.92, rate: 0.88 },
          { name: "Padre Mateo", role: "Confidente", bio: "Párroco custodio de archivos antiguos.", color: "#34d399", pitch: 0.72, rate: 0.86 },
        ],
      },
    },
    include: { characters: true },
  });

  const existingEp = await prisma.episode.findFirst({ where: { seriesId: series.id, number: 1 } });
  if (!existingEp) {
    const gen = await generateFull30MinEpisode({
      seriesTitle: series.title,
      synopsis: series.synopsis,
      nextNumber: 1,
      characters: series.characters,
    });
    const todayGt = new Date().toLocaleDateString("en-CA", { timeZone: "America/Guatemala" });
    await prisma.episode.create({
      data: {
        seriesId: series.id,
        number: 1,
        title: gen.title,
        airDate: todayGt,
        status: "SCHEDULED",
        cliffhanger: gen.cliffhanger,
        durationSec: gen.durationSec,
        scriptJson: gen.lines as unknown as object,
      },
    });
  }
  console.log("Seed completado con éxito.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
