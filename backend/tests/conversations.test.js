import { beforeEach, describe, expect, it } from 'vitest';
import { api, auth, createItem, createUser, resetDb } from './helpers.js';

let dono;
let interessado;
let intruso;
let item;

beforeEach(async () => {
  await resetDb();
  dono = await createUser({ name: 'Dono' });
  interessado = await createUser({ name: 'Interessado' });
  intruso = await createUser({ name: 'Intruso' });
  item = await createItem(dono.token, { type: 'FOUND', title: 'Carteira preta' });
});

const contact = (token, content = 'Acho que é minha!') =>
  api().post(`/api/items/${item.id}/conversations`).set(auth(token)).send({ content });

describe('Contato entre usuários', () => {
  it('o interessado inicia uma conversa com a primeira mensagem', async () => {
    const res = await contact(interessado.token).expect(201);
    expect(res.body).toMatchObject({ itemId: item.id, requesterId: interessado.user.id });

    const conv = await api().get(`/api/conversations/${res.body.id}`).set(auth(dono.token)).expect(200);
    expect(conv.body.messages.map((m) => m.content)).toEqual(['Acho que é minha!']);
  });

  it('o autor não pode abrir conversa com o próprio item', async () => {
    const res = await contact(dono.token).expect(400);
    expect(res.body.error).toBe('Você é o autor desta publicação');
  });

  it('contatar de novo reaproveita a mesma conversa', async () => {
    const first = await contact(interessado.token, 'Oi').expect(201);
    const second = await contact(interessado.token, 'Oi de novo').expect(201);
    expect(second.body.id).toBe(first.body.id);
  });

  it('recusa mensagem vazia', async () => {
    const res = await contact(interessado.token, '   ').expect(400);
    expect(res.body.details).toContainEqual({ field: 'content', message: 'Mensagem vazia' });
  });

  it('quem não participa não vê nem escreve na conversa', async () => {
    const { body: conv } = await contact(interessado.token).expect(201);
    await api().get(`/api/conversations/${conv.id}`).set(auth(intruso.token)).expect(403);
    await api()
      .post(`/api/conversations/${conv.id}/messages`)
      .set(auth(intruso.token))
      .send({ content: 'Oi' })
      .expect(403);
  });

  it('as duas partes trocam mensagens e veem a conversa na lista', async () => {
    const { body: conv } = await contact(interessado.token).expect(201);
    await api()
      .post(`/api/conversations/${conv.id}/messages`)
      .set(auth(dono.token))
      .send({ content: 'Qual a cor do zíper?' })
      .expect(201);

    for (const { token } of [dono, interessado]) {
      const list = await api().get('/api/conversations').set(auth(token)).expect(200);
      expect(list.body).toHaveLength(1);
      expect(list.body[0].lastMessage.content).toBe('Qual a cor do zíper?');
    }
    const intrusoList = await api().get('/api/conversations').set(auth(intruso.token)).expect(200);
    expect(intrusoList.body).toHaveLength(0);
  });

  it('conta mensagens não lidas e zera ao abrir a conversa', async () => {
    const { body: conv } = await contact(interessado.token).expect(201);

    let list = await api().get('/api/conversations').set(auth(dono.token)).expect(200);
    expect(list.body[0].unreadCount).toBe(1);

    // quem enviou não tem mensagem não lida
    const own = await api().get('/api/conversations').set(auth(interessado.token)).expect(200);
    expect(own.body[0].unreadCount).toBe(0);

    await api().get(`/api/conversations/${conv.id}`).set(auth(dono.token)).expect(200);
    list = await api().get('/api/conversations').set(auth(dono.token)).expect(200);
    expect(list.body[0].unreadCount).toBe(0);
  });
});
