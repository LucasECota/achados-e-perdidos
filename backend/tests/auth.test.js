import { beforeEach, describe, expect, it } from 'vitest';
import { api, auth, createUser, resetDb } from './helpers.js';

beforeEach(resetDb);

describe('POST /api/auth/register', () => {
  it('cadastra com email institucional e devolve token sem expor a senha', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Maria', email: 'Maria@Aluno.UFOP.edu.br', password: '123456' })
      .expect(201);

    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toEqual({ id: expect.any(Number), name: 'Maria', email: 'maria@aluno.ufop.edu.br' });
    expect(res.body.user.passwordHash).toBeUndefined();
  });

  it('aceita o domínio de servidores (ufop.edu.br)', async () => {
    await api()
      .post('/api/auth/register')
      .send({ name: 'Prof', email: 'prof@ufop.edu.br', password: '123456' })
      .expect(201);
  });

  it('recusa email que não é institucional', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Fulano', email: 'fulano@gmail.com', password: '123456' })
      .expect(400);

    expect(res.body.details).toContainEqual({ field: 'email', message: 'Use seu email institucional' });
  });

  it('recusa senha curta e nome vazio', async () => {
    const res = await api()
      .post('/api/auth/register')
      .send({ name: '', email: 'a@aluno.ufop.edu.br', password: '123' })
      .expect(400);

    const fields = res.body.details.map((d) => d.field);
    expect(fields).toEqual(expect.arrayContaining(['name', 'password']));
  });

  it('recusa email já cadastrado', async () => {
    await createUser({ email: 'repetido@aluno.ufop.edu.br' });
    const res = await api()
      .post('/api/auth/register')
      .send({ name: 'Outro', email: 'repetido@aluno.ufop.edu.br', password: '123456' })
      .expect(409);

    expect(res.body.error).toBe('Este email já está cadastrado');
  });
});

describe('POST /api/auth/login', () => {
  it('faz login com email e senha corretos', async () => {
    const { user, password } = await createUser();
    const res = await api().post('/api/auth/login').send({ email: user.email, password }).expect(200);

    expect(res.body.user.id).toBe(user.id);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('recusa senha errada com mensagem genérica', async () => {
    const { user } = await createUser();
    const res = await api().post('/api/auth/login').send({ email: user.email, password: 'errada' }).expect(401);
    expect(res.body.error).toBe('Email ou senha incorretos');
  });

  it('recusa email inexistente com a mesma mensagem', async () => {
    const res = await api()
      .post('/api/auth/login')
      .send({ email: 'ninguem@aluno.ufop.edu.br', password: '123456' })
      .expect(401);
    expect(res.body.error).toBe('Email ou senha incorretos');
  });
});

describe('GET /api/auth/me', () => {
  it('devolve o usuário logado', async () => {
    const { user, token } = await createUser();
    const res = await api().get('/api/auth/me').set(auth(token)).expect(200);
    expect(res.body.user).toEqual(user);
  });

  it('exige token', async () => {
    await api().get('/api/auth/me').expect(401);
  });

  it('recusa token inválido', async () => {
    const res = await api().get('/api/auth/me').set(auth('token-falso')).expect(401);
    expect(res.body.error).toBe('Sessão inválida ou expirada');
  });
});
