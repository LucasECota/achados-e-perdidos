import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { api, auth, createItem, createUser, resetDb, validItem } from './helpers.js';

// Um PNG de 1x1 pixel
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
);

let ana;
let joao;

const search = (query) => api().get('/api/items').query(query).set(auth(ana.token)).expect(200);
const titles = (res) => res.body.items.map((i) => i.title).toSorted();

beforeEach(async () => {
  await resetDb();
  ana = await createUser({ name: 'Ana' });
  joao = await createUser({ name: 'João' });
});

describe('GET /api/categories', () => {
  it('lista as categorias sem precisar de login', async () => {
    const res = await api().get('/api/categories').expect(200);
    expect(res.body).toContain('Eletrônicos');
  });
});

describe('POST /api/items', () => {
  it('exige login', async () => {
    await api().post('/api/items').send(validItem()).expect(401);
  });

  it('cria uma publicação com o autor logado', async () => {
    const item = await createItem(ana.token);
    expect(item).toMatchObject({
      type: 'LOST',
      status: 'OPEN',
      title: 'Garrafa térmica azul',
      imageUrl: null,
      author: { id: ana.user.id, name: 'Ana' },
    });
  });

  it('valida os campos obrigatórios', async () => {
    const res = await api()
      .post('/api/items')
      .set(auth(ana.token))
      .send({ type: 'OUTRO', title: '', category: 'Inexistente' })
      .expect(400);

    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['type', 'title', 'description', 'category', 'location', 'date']));
  });

  it('recusa data no futuro', async () => {
    const res = await api()
      .post('/api/items')
      .set(auth(ana.token))
      .send(validItem({ date: '2999-01-01' }))
      .expect(400);
    expect(res.body.details).toContainEqual({ field: 'date', message: 'A data não pode estar no futuro' });
  });

  it('salva a foto enviada', async () => {
    const req = api().post('/api/items').set(auth(ana.token));
    for (const [k, v] of Object.entries(validItem())) req.field(k, v);
    const res = await req.attach('image', PNG, { filename: 'foto.png', contentType: 'image/png' }).expect(201);

    expect(res.body.imageUrl).toMatch(/^\/uploads\/.+\.png$/);
    const saved = path.join(process.env.UPLOAD_DIR, path.basename(res.body.imageUrl));
    expect(fs.existsSync(saved)).toBe(true);
  });

  it('recusa arquivo que não é imagem', async () => {
    const req = api().post('/api/items').set(auth(ana.token));
    for (const [k, v] of Object.entries(validItem())) req.field(k, v);
    const res = await req
      .attach('image', Buffer.from('não sou imagem'), { filename: 'x.txt', contentType: 'text/plain' })
      .expect(400);
    expect(res.body.error).toMatch(/Formato de imagem inválido/);
  });
});

describe('GET /api/items (busca)', () => {
  beforeEach(async () => {
    await createItem(ana.token, { title: 'Garrafa azul', category: 'Garrafas e utensílios', location: 'Biblioteca' });
    await createItem(joao.token, {
      type: 'FOUND',
      title: 'Chave com chaveiro',
      description: 'Molho de chaves',
      category: 'Chaves',
      location: 'Restaurante Universitário',
    });
    await createItem(joao.token, {
      type: 'FOUND',
      title: 'Calculadora',
      description: 'Casio azul',
      category: 'Eletrônicos',
      location: 'Biblioteca',
    });
  });

  it('lista tudo, do mais recente para o mais antigo', async () => {
    const res = await search({});
    expect(res.body.total).toBe(3);
    expect(res.body.items[0].title).toBe('Calculadora');
  });

  it('busca por palavra-chave no nome e na descrição', async () => {
    expect(titles(await search({ q: 'azul' }))).toEqual(['Calculadora', 'Garrafa azul']);
  });

  it('a busca não diferencia maiúsculas de minúsculas', async () => {
    expect(titles(await search({ q: 'CHAVE' }))).toEqual(['Chave com chaveiro']);
  });

  it('filtra por tipo, categoria e local', async () => {
    expect(titles(await search({ type: 'FOUND' }))).toEqual(['Calculadora', 'Chave com chaveiro']);
    expect(titles(await search({ category: 'Chaves' }))).toEqual(['Chave com chaveiro']);
    expect(titles(await search({ location: 'Biblio' }))).toEqual(['Calculadora', 'Garrafa azul']);
  });

  it('filtra as publicações do próprio usuário', async () => {
    expect(titles(await search({ mine: 'true' }))).toEqual(['Garrafa azul']);
  });

  it('pagina os resultados', async () => {
    const res = await search({ pageSize: 2, page: 2 });
    expect(res.body).toMatchObject({ total: 3, page: 2, pageSize: 2, totalPages: 2 });
    expect(res.body.items).toHaveLength(1);
  });

  it('esconde itens resolvidos por padrão', async () => {
    const { items } = (await search({ q: 'Garrafa' })).body;
    await api().patch(`/api/items/${items[0].id}`).set(auth(ana.token)).send({ status: 'RESOLVED' }).expect(200);

    expect((await search({ q: 'Garrafa' })).body.total).toBe(0);
    expect((await search({ q: 'Garrafa', status: 'RESOLVED' })).body.total).toBe(1);
  });
});

describe('GET/PATCH/DELETE /api/items/:id', () => {
  it('mostra o detalhe ou 404', async () => {
    const item = await createItem(ana.token);
    const res = await api().get(`/api/items/${item.id}`).set(auth(joao.token)).expect(200);
    expect(res.body.author.name).toBe('Ana');

    await api().get('/api/items/99999').set(auth(joao.token)).expect(404);
  });

  it('só o autor pode editar', async () => {
    const item = await createItem(ana.token);
    await api().patch(`/api/items/${item.id}`).set(auth(joao.token)).send({ status: 'RESOLVED' }).expect(403);

    const res = await api().patch(`/api/items/${item.id}`).set(auth(ana.token)).send({ status: 'RESOLVED' }).expect(200);
    expect(res.body.status).toBe('RESOLVED');
  });

  it('só o autor pode excluir', async () => {
    const item = await createItem(ana.token);
    await api().delete(`/api/items/${item.id}`).set(auth(joao.token)).expect(403);
    await api().delete(`/api/items/${item.id}`).set(auth(ana.token)).expect(204);
    await api().get(`/api/items/${item.id}`).set(auth(ana.token)).expect(404);
  });
});

const daysAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString().slice(0, 10);

describe('Limite de um ano na data', () => {
  const tooOld = { field: 'date', message: 'A data deve ser de no máximo 1 ano atrás' };
  let token;

  beforeEach(async () => {
    await resetDb();
    ({ token } = await createUser());
  });

  it('aceita quase um ano atrás e recusa mais que isso', async () => {
    await api().post('/api/items').set(auth(token)).send(validItem({ date: daysAgo(360) })).expect(201);
    const res = await api().post('/api/items').set(auth(token)).send(validItem({ date: daysAgo(370) })).expect(400);
    expect(res.body.details).toContainEqual(tooOld);
  });

  it('também vale ao mudar a data na edição', async () => {
    const item = await createItem(token);
    const res = await api().patch(`/api/items/${item.id}`).set(auth(token)).send({ date: daysAgo(370) }).expect(400);
    expect(res.body.details).toContainEqual(tooOld);
  });
});
