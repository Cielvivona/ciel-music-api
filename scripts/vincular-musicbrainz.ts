import "dotenv/config";
import prisma from "../lib/prisma.js";

const albums = [
  {
    id: 3,
    musicbrainzId: "7135f4ea-8175-4e6d-bc8a-dd908019da76",
    fechaLanzamiento: "2015-12-07"
  },
  {
    id: 4,
    musicbrainzId: "d319cd6a-74e8-4628-8791-e7f6487e5bc8",
    fechaLanzamiento: "2016-07-07"
  },
  {
    id: 5,
    musicbrainzId: "4712d219-8e6b-437a-b418-de80c40a793f",
    fechaLanzamiento: "2018-11-10"
  },
  {
    id: 6,
    musicbrainzId: "efa89e4c-01ee-4488-8a68-f21806e64805",
    fechaLanzamiento: "2020-04-21"
  },
  {
    id: 7,
    musicbrainzId: "3bd1b920-c94c-4116-b937-a30f1b180672",
    fechaLanzamiento: "2022-04-04"
  },
  {
    id: 8,
    musicbrainzId: "faebc618-a442-4e38-8a85-614c3f8ca4e1",
    fechaLanzamiento: "2024-12-27"
  },
  {
    id: 9,
    musicbrainzId: "4d16de42-9cf7-494d-9367-32fb3e566db9",
    fechaLanzamiento: "2025-07-16"
  }
];

async function main() {
  await prisma.$transaction([
    prisma.artista.update({
      where: { id: 1 },
      data: {
        musicbrainzId: "c38451cb-e0ce-49f3-a842-71f4060f08ae"
      }
    }),

    ...albums.map(({ id, ...data }) =>
      prisma.album.update({
        where: { id },
        data
      })
    )
  ]);

  console.log("Ciel Vivona vinculado con MusicBrainz.");
  console.log("7 álbumes vinculados correctamente.");
  console.log("Portadas originales conservadas.");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());