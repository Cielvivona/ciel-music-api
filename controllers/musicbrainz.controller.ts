import type { Request, Response } from "express";

import {
  buscarArtistas,
  MusicBrainzError
} from "../services/musicbrainz.service.js";

export const consultarArtistas = async (
  req: Request,
  res: Response
) => {
  const nombre = req.query.nombre;

  if (typeof nombre !== "string" || !nombre.trim()) {
    return res.status(400).json({
      error: "Debes ingresar un nombre"
    });
  }

  try {
    const resultado = await buscarArtistas(nombre.trim());

    res.json(resultado);

  } catch (error) {
    console.error(
      error instanceof Error ? error.message : error
    );

    if (
      error instanceof MusicBrainzError &&
      [429, 503].includes(error.status)
    ) {
      return res.status(503).json({
        error: "MusicBrainz está temporalmente saturado. Intenta nuevamente en unos minutos."
      });
    }

    res.status(502).json({
      error: "No se pudo consultar MusicBrainz"
    });
  }
};