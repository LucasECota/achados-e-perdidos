import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { CATEGORIES, ITEM_STATUSES, ITEM_TYPES } from '../config/constants.js';
import { UPLOAD_DIR } from '../middlewares/upload.js';
import { HttpError } from '../utils/HttpError.js';

const authorSelect = { select: { id: true, name: true } };

export const itemSchema = z.object({
  type: z.enum(ITEM_TYPES, 'Informe se o objeto foi perdido ou encontrado'),
  title: z.string().trim().min(3, 'Informe o nome do objeto').max(100),
  description: z.string().trim().min(5, 'Descreva o objeto').max(1000),
  category: z.enum(CATEGORIES, 'Categoria inválida'),
  location: z.string().trim().min(2, 'Informe o local').max(150),
  date: z.coerce.date('Data inválida').max(new Date(Date.now() + 86_400_000), 'A data não pode estar no futuro'),
});

export const itemUpdateSchema = itemSchema.partial().extend({
  status: z.enum(ITEM_STATUSES).optional(),
});

export const listQuerySchema = z.object({
  q: z.string().trim().optional(),
  type: z.enum(ITEM_TYPES).optional(),
  status: z.enum(ITEM_STATUSES).optional().default('OPEN'),
  category: z.string().optional(),
  location: z.string().trim().optional(),
  mine: z.stringbool().optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
});

async function removeImage(imageUrl) {
  if (!imageUrl) return;
  await fs.rm(path.join(UPLOAD_DIR, path.basename(imageUrl)), { force: true });
}

async function findOwnedItem(id, userId) {
  const item = await prisma.item.findUnique({ where: { id } });
  if (!item) throw new HttpError(404, 'Publicação não encontrada');
  if (item.authorId !== userId) throw new HttpError(403, 'Você não é o autor desta publicação');
  return item;
}

export function listCategories(_req, res) {
  res.json(CATEGORIES);
}

export async function listItems(req, res) {
  const { q, type, status, category, location, mine, page, pageSize } = req.validatedQuery;

  const where = {
    type,
    status,
    category: category || undefined,
    location: location ? { contains: location } : undefined,
    authorId: mine ? req.userId : undefined,
    // Busca por palavra-chave no nome e na descrição
    OR: q ? [{ title: { contains: q } }, { description: { contains: q } }] : undefined,
  };

  const [total, items] = await Promise.all([
    prisma.item.count({ where }),
    prisma.item.findMany({
      where,
      include: { author: authorSelect },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  res.json({ items, total, page, pageSize, totalPages: Math.ceil(total / pageSize) });
}

export async function getItem(req, res) {
  const item = await prisma.item.findUnique({
    where: { id: Number(req.params.id) },
    include: { author: authorSelect },
  });
  if (!item) throw new HttpError(404, 'Publicação não encontrada');
  res.json(item);
}

export async function createItem(req, res) {
  const item = await prisma.item.create({
    data: {
      ...req.body,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : null,
      authorId: req.userId,
    },
    include: { author: authorSelect },
  });
  res.status(201).json(item);
}

export async function updateItem(req, res) {
  const current = await findOwnedItem(Number(req.params.id), req.userId);
  const data = { ...req.body };
  if (req.file) {
    await removeImage(current.imageUrl);
    data.imageUrl = `/uploads/${req.file.filename}`;
  }
  const item = await prisma.item.update({
    where: { id: current.id },
    data,
    include: { author: authorSelect },
  });
  res.json(item);
}

export async function deleteItem(req, res) {
  const item = await findOwnedItem(Number(req.params.id), req.userId);
  await prisma.item.delete({ where: { id: item.id } });
  await removeImage(item.imageUrl);
  res.status(204).end();
}
