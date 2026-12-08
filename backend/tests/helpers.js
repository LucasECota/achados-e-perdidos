import request from 'supertest';
import { app } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

export const api = () => request(app);

/** Apaga todos os dados entre os testes (a ordem respeita as chaves estrangeiras). */
export async function resetDb() {
  // Trava de segurança: só apaga um banco cujo nome termine em "_test"
  if (!new URL(process.env.DATABASE_URL).pathname.endsWith('_test')) {
    throw new Error('Os testes só podem rodar em um banco com nome terminado em "_test"');
  }
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.item.deleteMany();
  await prisma.user.deleteMany();
}

let counter = 0;

/** Cria um usuário pela API e devolve { user, token, password }. */
export async function createUser(overrides = {}) {
  counter += 1;
  const data = {
    name: `Usuário ${counter}`,
    email: `usuario${counter}@aluno.ufop.edu.br`,
    password: 'senha-de-teste',
    ...overrides,
  };
  const res = await api().post('/api/auth/register').send(data).expect(201);
  return { ...res.body, password: data.password };
}

export const auth = (token) => ({ Authorization: `Bearer ${token}` });

export const validItem = (overrides = {}) => ({
  type: 'LOST',
  title: 'Garrafa térmica azul',
  description: 'Garrafa de inox azul com adesivo',
  category: 'Garrafas e utensílios',
  location: 'Biblioteca',
  date: new Date().toISOString().slice(0, 10),
  ...overrides,
});

/** Cria um item pela API (multipart, como o frontend envia). */
export async function createItem(token, overrides = {}) {
  const req = api().post('/api/items').set(auth(token));
  for (const [key, value] of Object.entries(validItem(overrides))) req.field(key, value);
  const res = await req.expect(201);
  return res.body;
}

export { prisma };
