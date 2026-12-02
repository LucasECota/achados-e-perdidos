import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

const isInstitutional = (email) => {
  const domain = email.split('@')[1]?.toLowerCase();
  return env.allowedEmailDomains.length === 0 || env.allowedEmailDomains.includes(domain);
};

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Informe seu nome'),
  email: z
    .email('Email inválido')
    .transform((e) => e.toLowerCase())
    .refine(isInstitutional, 'Use seu email institucional'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
});

export const loginSchema = z.object({
  email: z.email('Email inválido').transform((e) => e.toLowerCase()),
  password: z.string().min(1, 'Informe a senha'),
});

const publicUser = ({ id, name, email }) => ({ id, name, email });
const signToken = (user) =>
  jwt.sign({}, env.jwtSecret, { subject: String(user.id), expiresIn: env.jwtExpiresIn });

export async function register(req, res) {
  const { name, email, password } = req.body;
  if (await prisma.user.findUnique({ where: { email } })) {
    throw new HttpError(409, 'Este email já está cadastrado');
  }
  const user = await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10) },
  });
  res.status(201).json({ user: publicUser(user), token: signToken(user) });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new HttpError(401, 'Email ou senha incorretos');
  }
  res.json({ user: publicUser(user), token: signToken(user) });
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) throw new HttpError(401, 'Usuário não encontrado');
  res.json({ user: publicUser(user) });
}
