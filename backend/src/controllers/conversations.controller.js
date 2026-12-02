import { z } from 'zod';
import { prisma } from '../lib/prisma.js';
import { HttpError } from '../utils/HttpError.js';

export const messageSchema = z.object({
  content: z.string().trim().min(1, 'Mensagem vazia').max(2000),
});

const participantsInclude = {
  item: { select: { id: true, title: true, type: true, status: true, imageUrl: true, author: { select: { id: true, name: true } } } },
  requester: { select: { id: true, name: true } },
};

/** Busca a conversa e garante que o usuário é o autor do item ou o interessado. */
async function findConversationFor(id, userId) {
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: participantsInclude,
  });
  if (!conversation) throw new HttpError(404, 'Conversa não encontrada');
  if (conversation.requesterId !== userId && conversation.item.author.id !== userId) {
    throw new HttpError(403, 'Você não participa desta conversa');
  }
  return conversation;
}

/** Abre (ou reaproveita) uma conversa sobre um item, enviando a primeira mensagem. */
export async function startConversation(req, res) {
  const itemId = Number(req.params.itemId);
  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) throw new HttpError(404, 'Publicação não encontrada');
  if (item.authorId === req.userId) throw new HttpError(400, 'Você é o autor desta publicação');

  const conversation = await prisma.conversation.upsert({
    where: { itemId_requesterId: { itemId, requesterId: req.userId } },
    update: { updatedAt: new Date() },
    create: { itemId, requesterId: req.userId },
  });
  await prisma.message.create({
    data: { conversationId: conversation.id, senderId: req.userId, content: req.body.content },
  });
  res.status(201).json(conversation);
}

export async function listConversations(req, res) {
  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ requesterId: req.userId }, { item: { authorId: req.userId } }] },
    include: {
      ...participantsInclude,
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      _count: { select: { messages: { where: { readAt: null, senderId: { not: req.userId } } } } },
    },
    orderBy: { updatedAt: 'desc' },
  });
  res.json(
    conversations.map(({ messages, _count, ...c }) => ({
      ...c,
      lastMessage: messages[0] ?? null,
      unreadCount: _count.messages,
    })),
  );
}

export async function getConversation(req, res) {
  const conversation = await findConversationFor(Number(req.params.id), req.userId);
  // Marca como lidas as mensagens recebidas
  await prisma.message.updateMany({
    where: { conversationId: conversation.id, senderId: { not: req.userId }, readAt: null },
    data: { readAt: new Date() },
  });
  const messages = await prisma.message.findMany({
    where: { conversationId: conversation.id },
    orderBy: { createdAt: 'asc' },
  });
  res.json({ ...conversation, messages });
}

export async function sendMessage(req, res) {
  const conversation = await findConversationFor(Number(req.params.id), req.userId);
  const [message] = await prisma.$transaction([
    prisma.message.create({
      data: { conversationId: conversation.id, senderId: req.userId, content: req.body.content },
    }),
    prisma.conversation.update({ where: { id: conversation.id }, data: { updatedAt: new Date() } }),
  ]);
  res.status(201).json(message);
}
