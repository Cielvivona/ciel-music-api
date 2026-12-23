import prisma from "../lib/prisma.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";
import type { Usuario } from "@prisma/client";

interface DatosRegistro {
  nombre: string;
  email: string;
  password: string;
}

export const crearUsuario = async (data: DatosRegistro) => {
  const { nombre, email, password } = data;

  const passwordHash = await bcrypt.hash(password, 12);

  return await prisma.usuario.create({
    data: {
      nombre,
      email: email.toLowerCase(),
      password: passwordHash
    },
    select: {
      id: true,
      nombre: true,
      email: true,
      createdAt: true
    }
  });
};

export const buscarUsuario = async (email: string) => {
  return await prisma.usuario.findUnique({
    where: {
      email: email.trim().toLowerCase()
    }
  });
};

export const verificarPassword = async (
  password: string,
  hash: string
) => {
  return await bcrypt.compare(password, hash);
};

export const generarToken = (
  usuario: Pick<Usuario, "id" | "email">
) => {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET no está configurado");
  }

  const expiresIn = (
    process.env.JWT_EXPIRES_IN || "7d"
  ) as SignOptions["expiresIn"];

  return jwt.sign(
    {
      id: usuario.id,
      email: usuario.email
    },
    secret,
    {
      expiresIn,
      algorithm: "HS256"
    }
  );
};