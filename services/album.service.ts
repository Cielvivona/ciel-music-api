import prisma from "../lib/prisma.js";
import type { Prisma } from "@prisma/client";

export const obtenerAlbums = async () => {
  return await prisma.album.findMany({
    include: {
      artista: true
    }
  });
};

export const crearAlbum = async (
  data: Prisma.AlbumUncheckedCreateInput
) => {
  return await prisma.album.create({
    data
  });
};

export const actualizarAlbum = async (
  id: number,
  data: Prisma.AlbumUncheckedUpdateInput
) => {
  return await prisma.album.update({
    where: { id },
    data
  });
};

export const eliminarAlbum = async (id: number) => {
  return await prisma.album.delete({
    where: { id }
  });
};

export const obtenerAlbumPorId = async (id: number) => {
  return prisma.album.findUnique({
    where: { id },
    include: {
      artista: true,
      canciones: {
        orderBy: [
          { disco: "asc" },
          { numero: "asc" }
        ]
      }
    }
  });
};