
import "dotenv/config";
import prisma from "../lib/prisma.js";

async function main() {
  await prisma.album.update({
    where: { id: 7 },
    data: {
      titulo: "四"
    }
  });

  await prisma.album.update({
    where: { id: 9 },
    data: {
      titulo: "消えていく（この世界）",
      portadaUrl: "/covers/flowersofeternity.jpg"
    }
  });

  console.log("Álbumes actualizados correctamente");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
