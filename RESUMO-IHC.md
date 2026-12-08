# Achados e Perdidos: tecnologias e técnicas de IHC

## Tecnologias usadas

| Tecnologia | Para que serve no projeto |
|---|---|
| **JavaScript** | Linguagem do site e do servidor |
| **React** | Monta as telas com componentes reutilizáveis |
| **React Router** | Navegação entre as páginas |
| **Vite** | Roda o site no desenvolvimento e gera a versão final |
| **Tailwind CSS** | Estilos, cores da UFOP e responsividade |
| **Node.js + Express** | Servidor e API |
| **Prisma + PostgreSQL** | Acesso ao banco e armazenamento dos dados |
| **JWT + bcrypt** | Login e proteção das senhas |
| **Multer** | Upload das fotos |
| **Zod** | Validação dos dados no servidor |
| **Vitest, Testing Library, Supertest** | Testes automatizados |
| **Oxlint** | Verificação do código, incluindo regras de acessibilidade |
| **Git, GitHub e GitHub Actions** | Versionamento e verificação automática |

---

## Técnicas de IHC

### Affordance
**O elemento indica como deve ser usado.**

| Técnica | Explicação | No site |
|---|---|---|
| Affordance percebida | A aparência mostra a ação | Botões preenchidos, links sublinhados, "Escolher foto" com ícone, "Voltar" com seta |
| Affordance escondida | Só aparece após uma ação | "Pular para o conteúdo" ao apertar Tab |

### Princípios de Norman

| Princípio | Explicação | No site |
|---|---|---|
| Visibilidade | As opções podem ser vistas | Menu e filtros à mostra |
| Feedback | O sistema responde à ação | "Publicando...", prévia da foto, "Publicação criada com sucesso!" |
| Mapeamento | Controle e resultado combinam | Minhas mensagens à direita, as da outra pessoa à esquerda |
| Restrição | Impede ações inválidas | Data só entre um ano atrás e hoje, só e-mail da UFOP |
| Consistência | Coisas iguais funcionam igual | Mesmas cores, botões e cards; publicar e editar usam o mesmo formulário |

### Heurísticas de Nielsen

| Heurística | Explicação | No site |
|---|---|---|
| 1. Visibilidade do status | Informar o que está acontecendo | Página atual destacada no menu, "Carregando..." |
| 2. Mundo real | Falar a língua do usuário | "Perdi algo", "Achei algo", ícones de check (resolver), lápis (editar) e lixeira (excluir) |
| 3. Controle e liberdade | Permitir voltar ou desistir | "Voltar", "Cancelar", "Limpar filtros", "Reabrir publicação", editar a publicação, excluir conversa |
| 4. Consistência e padrões | Seguir um padrão | Vinho para ação principal, vermelho para excluir |
| 5. Prevenção de erros | Evitar o erro antes que ocorra | "Confirmar senha", confirmação antes de excluir, "Excluir" separado da ação principal, aviso "Sair sem salvar?", olho para conferir a senha, espera de 5 segundos antes de excluir a conta |
| 6. Reconhecer em vez de lembrar | Mostrar as opções | Lista de categorias, exemplos dentro dos campos |
| 7. Flexibilidade e eficiência | Ter caminhos mais rápidos | "Perdi algo" já abre o formulário marcado |
| 8. Estética minimalista | Mostrar só o necessário | Só 3 publicações recentes no Início |
| 9. Recuperação de erros | Explicar o erro e como corrigir | "As senhas não coincidem", aviso de foto maior que 5 MB, "Mensagem não enviada" sem apagar o texto |

*A heurística 10 (ajuda e documentação) não foi aplicada como página de ajuda.*

### Gestalt
**Como o olho agrupa e completa o que vê.**

| Princípio | Explicação | No site |
|---|---|---|
| Fechamento | O cérebro completa a forma | Logo da lupa incompleta |
| Proximidade | O que está perto parece relacionado | Rótulo, campo e erro juntos |
| Similaridade | O que é parecido parece do mesmo grupo | Selos "Perdido" e "Encontrado" |
| Região comum | O que está na mesma área forma um grupo | Cards e caixa de filtros |
| Continuidade | O olhar segue um alinhamento | Grade de cards, formulário em coluna |
| Figura-fundo | Separa o conteúdo do fundo | Cards brancos sobre cinza, fundo escuro no diálogo |
| Ponto focal | Um destaque atrai o olhar primeiro | Busca grande no Início |

### Leis de design

| Lei | Explicação | No site |
|---|---|---|
| Fitts | Alvo maior e mais perto é mais fácil de acertar | Botões grandes, card inteiro clicável |
| Hick | Mais opções, mais demora para decidir | Duas ações principais no Início |
| Miller (7±2) | A memória guarda poucos itens | Menu com 6 itens (7 no celular, com "Sair") |

### Estilos de interação

| Estilo | Explicação | No site |
|---|---|---|
| Menu | Escolher entre opções visíveis | Menu principal |
| Formulário | Preencher campos | Login, cadastro, publicar |
| Manipulação direta | Agir sobre o próprio objeto | Clicar no card |
| WIMP | Janelas, ícones, menus e ponteiro | Botões, ícones e diálogo |

### Acessibilidade e responsividade

| Técnica | Explicação | No site |
|---|---|---|
| Não depender só da cor | Ajuda quem é daltônico | Selos com cor **e** texto |
| Navegação por teclado | Usar sem mouse | Foco sempre visível |
| Leitor de tela | Usar sem enxergar a tela | Rótulos nos campos, texto alternativo nas fotos |
| Design responsivo | Adaptar à tela | Botão "☰ Menu" na barra cinza e uma coluna no celular |
