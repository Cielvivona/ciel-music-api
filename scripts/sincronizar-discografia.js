import "dotenv/config";
import prisma from "../lib/prisma.js";

const albums = [
  { id: 3, titulo: "Earl's Portrait", anio: 2015 },
  { id: 4, titulo: "The Penetration Experience", anio: 2016 },
  { id: 5, titulo: "Gravitation", anio: 2018 },
  { id: 6, titulo: "Adult Swing", anio: 2020 },
  { id: 7, titulo: "四", anio: 2022 },
  { id: 8, titulo: "Una lagrima en el oceano", anio: 2024 },
  { id: 9, titulo: "消えていく（この世界）", anio: 2025 }
];

async function main() {
  await prisma.$transaction(
    albums.map(({ id, titulo, anio }) =>
      prisma.album.update({
        where: { id },
        data: { titulo, anio }
      })
    )
  );

  console.log("Discografía sincronizada correctamente.");
  console.log("Portadas originales conservadas.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());