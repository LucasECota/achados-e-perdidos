# Achados e Perdidos no Campus

Monorepo com **backend** (Node.js + Express + Prisma/SQLite) e **frontend** (React + Vite + Tailwind).

## Como rodar

```bash
npm install
cp backend/.env.example backend/.env   # ajuste JWT_SECRET e domínios
npm run db:migrate                     # cria o banco SQLite
npm run db:seed                        # dados de exemplo (opcional)
npm run dev                            # API em :3333 e site em :5173
```

Usuários de teste (seed): `ana@aluno.ufop.edu.br` e `joao@aluno.ufop.edu.br`, senha `123456`.

## Estrutura

```
backend/
  prisma/schema.prisma      # modelos User, Item, Conversation, Message
  prisma/seed.js
  src/
    app.js / server.js      # configuração do Express e inicialização
    config/                 # variáveis de ambiente e constantes (categorias)
    controllers/            # regras de negócio + schemas de validação (zod)
    routes/                 # definição das rotas /api/*
    middlewares/            # auth (JWT), upload (multer), validação, erros
  uploads/                  # fotos enviadas (servidas em /uploads)
frontend/
  src/
    api/                    # cliente HTTP (fetch + token) e serviços
    contexts/AuthContext    # sessão do usuário
    components/             # Layout, ItemCard, SearchFilters, FormField...
    pages/                  # uma página por rota
    hooks/ utils/
```

## API

| Método | Rota | Descrição |
|---|---|---|
| POST | /api/auth/register | Cadastro (apenas emails institucionais) |
| POST | /api/auth/login | Login, retorna JWT |
| GET | /api/auth/me | Usuário logado |
| GET | /api/categories | Lista de categorias |
| GET | /api/items?q=&type=&category=&location=&status=&mine=&page= | Busca/listagem |
| GET | /api/items/:id | Detalhe |
| POST | /api/items | Cria (multipart, campo `image` opcional) |
| PATCH | /api/items/:id | Edita / marca como resolvido (só autor) |
| DELETE | /api/items/:id | Exclui (só autor) |
| POST | /api/items/:id/conversations | Inicia contato com o autor |
| GET | /api/conversations | Conversas do usuário |
| GET | /api/conversations/:id | Mensagens (marca como lidas) |
| POST | /api/conversations/:id/messages | Envia mensagem |
