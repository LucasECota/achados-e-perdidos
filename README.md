# Achados e Perdidos no Campus

Site para a comunidade da UFOP divulgar objetos perdidos e encontrados e combinar a devolução.
Projeto da disciplina de Interação Humano-Computador (IHC), criado por **Lucas Emanuel Cota
Carneiro**, aluno de Engenharia de Computação da UFOP.

![Tela inicial do site](docs/imagens/inicio.png)

## O que dá para fazer

- Entrar com o e-mail institucional da UFOP
- Publicar um objeto perdido ou encontrado, com foto
- Buscar por nome, palavra-chave, categoria e local
- Conversar com quem publicou, sem expor telefone ou e-mail
- Editar, marcar como resolvido ou excluir as próprias publicações
- Usar no computador e no celular

## Como funciona

As telas abaixo usam pessoas e objetos fictícios.

### 1. Entrar e buscar um objeto

Depois de entrar, digite o que procura na tela inicial e abra a publicação para ver os detalhes.

![Animação: login, busca por "chave" e abertura da publicação](docs/imagens/buscar.gif)

### 2. Publicar um objeto

Em **Publicar**, informe se perdeu ou encontrou, descreva o objeto, diga onde foi e, se quiser,
envie uma foto.

![Animação: preenchimento do formulário, envio da foto e publicação](docs/imagens/publicar.gif)

### 3. Falar com quem publicou

Na página do objeto, escreva uma mensagem. A conversa continua na aba **Mensagens**.

![Animação: envio de uma mensagem para quem encontrou a calculadora](docs/imagens/mensagem.gif)

## Telas

| Entrar | Busca com filtros |
|:---:|:---:|
| ![Entrar](docs/imagens/login.png) | ![Busca com filtros](docs/imagens/objetos.png) |

| Sua publicação | Minha conta |
|:---:|:---:|
| ![Sua publicação](docs/imagens/minha-publicacao.png) | ![Minha conta](docs/imagens/minha-conta.png) |

| Lista de conversas | Conversa |
|:---:|:---:|
| ![Lista de conversas](docs/imagens/mensagens.png) | ![Conversa](docs/imagens/conversa.png) |

### No celular

| Início | Menu | Conversa |
|:---:|:---:|:---:|
| <img src="docs/imagens/celular-inicio.png" alt="Tela inicial no celular" width="260"> | <img src="docs/imagens/celular-menu.png" alt="Menu aberto no celular" width="260"> | <img src="docs/imagens/celular-conversa.png" alt="Conversa no celular" width="260"> |

## Tecnologias

- **Frontend:** React, Vite e Tailwind CSS
- **Backend:** Node.js, Express e Prisma
- **Banco de dados:** PostgreSQL

As técnicas de IHC aplicadas no site estão em [RESUMO-IHC.md](RESUMO-IHC.md).

## Como rodar

É preciso ter o PostgreSQL instalado e rodando. Na primeira vez, crie o usuário e os
bancos (o segundo é usado só pelos testes). No Ubuntu/WSL:

```bash
sudo service postgresql start
```

```bash
sudo -u postgres psql -c "CREATE ROLE achados LOGIN PASSWORD 'achados' CREATEDB;"
```

```bash
sudo -u postgres createdb -O achados achados
```

```bash
sudo -u postgres createdb -O achados achados_test
```

A senha `achados` serve apenas para desenvolvimento local. Depois:

```bash
npm install
cp backend/.env.example backend/.env   # ajuste JWT_SECRET e domínios
npm run db:migrate                     # cria as tabelas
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
| GET | /api/account | Dados e atividade da conta |
| DELETE | /api/account | Exclui a conta (exige senha) |

## Qualidade de código

```bash
npm run lint       # oxlint: correção, hooks do React e acessibilidade (jsx-a11y)
npm test           # testes do backend e do frontend
npm run check      # lint + testes + build
```

- **Lint:** [oxlint](https://oxc.rs/docs/guide/usage/linter), configurado em `.oxlintrc.json`.
- **Testes da API** (`backend/tests`): Vitest + Supertest, num banco PostgreSQL
  próprio (`achados_test`, esvaziado entre os testes; outro endereço pode ser passado em
  `TEST_DATABASE_URL`). Cobrem cadastro e login,
  publicações, busca, upload, permissões, mensagens e exclusão de conta.
- **Testes do frontend** (`frontend/tests`): Vitest + Testing Library, buscando os
  elementos como um leitor de tela faria (por papel e rótulo acessível).
- **CI:** o GitHub Actions (`.github/workflows/ci.yml`) roda lint, testes e build a cada
  push na `main` e em pull requests.
