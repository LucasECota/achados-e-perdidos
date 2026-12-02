import { beforeEach, describe, expect, it } from 'vitest';
import { api, auth, createItem, createUser, prisma, resetDb } from './helpers.js';

let ana;
let joao;

beforeEach(async () => {
  await resetDb();
  ana = await createUser({ name: 'Ana Souza' });
  joao = await createUser({ name: 'João' });
});

describe('GET /api/account', () => {
  it('mostra os dados e a atividade da conta', async () => {
    await createItem(ana.token, { type: 'LOST' });
    const found = await createItem(ana.token, { type: 'FOUND' });
    await api().patch(`/api/items/${found.id}`).set(auth(ana.token)).send({ status: 'RESOLVED' }).expect(200);
    await api().post(`/api/items/${found.id}/conversations`).set(auth(joao.token)).send({ content: 'Oi' }).expect(201);

    const res = await api().get('/api/account').set(auth(ana.token)).expect(200);
    expect(res.body).toMatchObject({
      name: 'Ana Souza',
      email: ana.user.email,
      createdAt: expect.any(String),
      stats: { lost: 1, found: 1, resolved: 1, conversations: 1 },
    });
    expect(res.body.passwordHash).toBeUndefined();
  });
});

describe('DELETE /api/account', () => {
  it('exige a senha', async () => {
    await api().delete('/api/account').set(auth(ana.token)).send({}).expect(400);
  });

  it('recusa senha errada e mantém a conta', async () => {
    const res = await api().delete('/api/account').set(auth(ana.token)).send({ password: 'errada' }).expect(400);
    expect(res.body.details).toContainEqual({ field: 'password', message: 'Senha incorreta' });
    await api().get('/api/account').set(auth(ana.token)).expect(200);
  });

  it('exclui a conta com publicações, conversas e mensagens', async () => {
    const item = await createItem(ana.token);
    const joaoItem = await createItem(joao.token, { title: 'Item do João' });
    await api().post(`/api/items/${item.id}/conversations`).set(auth(joao.token)).send({ content: 'Oi' }).expect(201);
    await api().post(`/api/items/${joaoItem.id}/conversations`).set(auth(ana.token)).send({ content: 'Oi' }).expect(201);

    await api().delete('/api/account').set(auth(ana.token)).send({ password: ana.password }).expect(204);

    expect(await prisma.user.findUnique({ where: { id: ana.user.id } })).toBeNull();
    expect(await prisma.item.count({ where: { authorId: ana.user.id } })).toBe(0);
    expect(await prisma.conversation.count()).toBe(0);
    expect(await prisma.message.count()).toBe(0);
    // os dados do outro usuário continuam lá
    expect(await prisma.item.count({ where: { authorId: joao.user.id } })).toBe(1);
  });

  it('o token da conta excluída deixa de funcionar', async () => {
    await api().delete('/api/account').set(auth(ana.token)).send({ password: ana.password }).expect(204);

    const res = await api().get('/api/items').set(auth(ana.token)).expect(401);
    expect(res.body.error).toBe('Conta não encontrada');
  });
});
