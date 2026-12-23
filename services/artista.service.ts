import prisma from "../lib/prisma.js";
import type { Prisma } from "@prisma/client";

export const obtenerArtistas = async (
  page: number,
  limit: number,
  filtros: Prisma.ArtistaWhereInput
) => {
  const artistas = await prisma.artista.findMany({
    where: filtros,
    skip: (page - 1) * limit,
    take: limit,
    orderBy: { id: "asc" }
  });

  const total = await prisma.artista.count({
    where: filtros
  });

  return {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    artistas
  };
};

export const crearArtista = async (
  data: Prisma.ArtistaCreateInput
) => {
  return await prisma.artista.create({
    data
  });
};

export const actualizarArtista = async (
  id: number,
  data: Prisma.ArtistaUpdateInput
) => {
  return await prisma.artista.update({
    where: { id },
    data
  });
};

export const eliminarArtista = async (id: number) => {
  return await prisma.artista.delete({
    where: { id }
  });
};

export const obtenerArtistaPorId = async (id: number) => {
  return await prisma.artista.findUnique({
    where: { id },
    include: {
      albums: true
    }
  });
};