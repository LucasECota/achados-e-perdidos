import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/HttpError.js';

/**
 * Exige um token JWT válido no header Authorization: Bearer <token>
 * e que a conta ainda exista (um token antigo de conta excluída é recusado).
 */
export async function requireAuth(req, _res, next) {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new HttpError(401, 'Autenticação necessária');

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret);
  } catch {
    throw new HttpError(401, 'Sessão inválida ou expirada');
  }

  const userId = Number(payload.sub);
  const exists = await prisma.user.count({ where: { id: userId } });
  if (!exists) throw new HttpError(401, 'Conta não encontrada');

  req.userId = userId;
  next();
}
