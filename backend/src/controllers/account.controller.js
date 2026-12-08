import fs from 'node:fs/promises';
import path from 'node:path';
import { compare } from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { UPLOAD_DIR } from '../middlewares/upload.js';
import { HttpError } from '../utils/HttpError.js';
import { isVisibleTo } from './conversations.controller.js';

export const deleteAccountSchema = z.object({
  password: z.string().min(1, 'Informe sua senha para confirmar'),
});

/** Dados da conta do usuário logado e um resumo da sua atividade. */
export async function getAccount(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.userId },
    select: { id: true, name: true, email: true, createdAt: true },
  });
  if (!user) throw new HttpError(404, 'Conta não encontrada');

  const [lost, found, resolved, conversations] = await Promise.all([
    prisma.item.count({ where: { authorId: req.userId, type: 'LOST' } }),
    prisma.item.count({ where: { authorId: req.userId, type: 'FOUND' } }),
    prisma.item.count({ where: { authorId: req.userId, status: 'RESOLVED' } }),
    // Não conta as conversas que a pessoa excluiu
    prisma.conversation
      .findMany({
        where: { OR: [{ requesterId: req.userId }, { item: { authorId: req.userId } }] },
        include: { messages: { orderBy: { createdAt: 'desc' }, take: 1 } },
      })
      .then((list) => list.filter((c) => isVisibleTo(c, req.userId, c.messages[0])).length),
  ]);

  res.json({ ...user, stats: { lost, found, resolved, conversations } });
}

/**
 * Exclui a conta após confirmar a senha. Publicações, conversas e mensagens
 * são removidas em cascata pelo banco; as fotos são apagadas do disco.
 */
export async function deleteAccount(req, res) {
  const user = await prisma.user.findUnique({ where: { id: req.userId } });
  if (!user) throw new HttpError(404, 'Conta não encontrada');
  if (!(await compare(req.body.password, user.passwordHash))) {
    throw new HttpError(400, 'Senha incorreta', [{ field: 'password', message: 'Senha incorreta' }]);
  }

  const images = await prisma.item.findMany({
    where: { authorId: user.id, imageUrl: { not: null } },
    select: { imageUrl: true },
  });

  await prisma.user.delete({ where: { id: user.id } });

  await Promise.all(
    images.map(({ imageUrl }) => fs.rm(path.join(UPLOAD_DIR, path.basename(imageUrl)), { force: true })),
  );

  res.status(204).end();
}
