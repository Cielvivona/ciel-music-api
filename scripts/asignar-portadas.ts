
import "dotenv/config";
import prisma from "../lib/prisma.js";

const portadas = [
  { id: 3, portadaUrl: "/covers/earls.jpg" },
  { id: 4, portadaUrl: "/covers/penetration-experience.jpg" },
  { id: 5, portadaUrl: "/covers/gravitation.jpg" },
  { id: 6, portadaUrl: "/covers/adultswing.jpg" },
  { id: 7, portadaUrl: "/covers/4.jpg" },
  { id: 8, portadaUrl: "/covers/unalagrima.jpg" }
];

async function main() {
  for (const portada of portadas) {
    const album = await prisma.album.update({
      where: { id: portada.id },
      data: { portadaUrl: portada.portadaUrl }
    });

    console.log(`${album.titulo}: ${album.portadaUrl}`);
  }
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
