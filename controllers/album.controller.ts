import { Prisma } from "@prisma/client";
import type { Request, Response } from "express";
import { obtenerAlbumPorId } from "../services/album.service.js";

import {
  obtenerAlbums,
  crearAlbum,
  actualizarAlbum,
  eliminarAlbum
} from "../services/album.service.js";

import { albumSchema } from "../validators/album.schema.js";

export const listarAlbums = async (req: Request, res: Response) => {
  try {
    const albums = await obtenerAlbums();
    res.json(albums);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "No se pudieron obtener los álbumes"
    });
  }
};

export const registrarAlbum = async (req: Request, res: Response) => {
  try {
    const resultado = albumSchema.safeParse(req.body);

    if (!resultado.success) {
      return res.status(400).json({
        error: "Datos inválidos",
        detalles: resultado.error.issues
      });
    }

    const album = await crearAlbum(resultado.data);
    res.status(201).json(album);

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return res.status(400).json({
        error: "El artista indicado no existe"
      });
    }

    console.error(error);
    res.status(500).json({
      error: "No se pudo crear el álbum"
    });
  }
};

export const modificarAlbum = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({
        error: "ID inválido"
      });
    }

    const resultado = albumSchema.partial().safeParse(req.body);

    if (!resultado.success) {
      return res.status(400).json({
        error: "Datos inválidos",
        detalles: resultado.error.issues
      });
    }

    const album = await actualizarAlbum(id, resultado.data);
    res.json(album);

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return res.status(404).json({
        error: "Álbum no encontrado"
      });
    }

    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2003") {
      return res.status(400).json({
        error: "El artista indicado no existe"
      });
    }

    console.error(error);
    res.status(500).json({
      error: "No se pudo actualizar el álbum"
    });
  }
};

export const borrarAlbum = async (req: Request, res: Response) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isSafeInteger(id) || id < 1) {
      return res.status(400).json({
        error: "ID inválido"
      });
    }

    await eliminarAlbum(id);
    res.status(204).send();

  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return res.status(404).json({
        error: "Álbum no encontrado"
      });
    }

    console.error(error);
    res.status(500).json({
      error: "No se pudo eliminar el álbum"
    });
  }
};

export const detalleAlbum = async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      error: "ID inválido"
    });
  }

  try {
    const album = await obtenerAlbumPorId(id);

    if (!album) {
      return res.status(404).json({
        error: "Álbum no encontrado"
      });
    }

    res.json(album);

  } catch (error) {
    console.error(error);

    res.status(500).json({
      error: "No se pudo consultar el álbum"
    });
  }
};