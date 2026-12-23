import jwt from "jsonwebtoken";
import type {
  Request,
  Response,
  NextFunction
} from "express";

export const verificarToken = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Token no proporcionado"
    });
  }

  const token = authorization.split(" ")[1];
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({
      error: "Error de configuración del servidor"
    });
  }

  try {
    const datos = jwt.verify(token, secret, {
      algorithms: ["HS256"]
    });

    if (
      typeof datos === "string" ||
      typeof datos.id !== "number" ||
      typeof datos.email !== "string"
    ) {
      return res.status(401).json({
        error: "Token inválido"
      });
    }

    req.usuario = {
      ...datos,
      id: datos.id,
      email: datos.email
    };

    next();

  } catch (error) {
    return res.status(401).json({
      error: "Token inválido o expirado"
    });
  }
};