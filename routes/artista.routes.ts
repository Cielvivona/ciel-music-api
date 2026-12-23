import { Router } from "express";

import {
  listarArtistas,
  detalleArtista,
  registrarArtista,
  modificarArtista,
  borrarArtista
} from "../controllers/artista.controller.js";

import { verificarToken } from "../middlewares/auth.middleware.js";

const router = Router();

router.get("/", listarArtistas);
router.get("/:id", detalleArtista);
router.post("/", verificarToken, registrarArtista);
router.put("/:id", verificarToken, modificarArtista);
router.delete("/:id", verificarToken, borrarArtista);

export default router;