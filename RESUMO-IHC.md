# IHC no Achados e Perdidos: resumo para estudar e apresentar

**Frase de abertura:** "É um sistema web para a comunidade da UFOP publicar objetos perdidos e encontrados, buscar e conversar para devolver. O objetivo foi ser útil e usável: fácil de aprender, eficiente, eficaz e agradável."

**IHC** estuda o design, a avaliação e a implementação de sistemas interativos, considerando **pessoa + computador + contexto de uso**. No nosso caso: alguém com pressa, possivelmente no celular, no campus; a privacidade importa (o contato é por mensagem interna, sem expor e-mail ou telefone).

---

## 1. Roteiro de demonstração (uns 5 minutos)

| Passo | O que mostrar | O que dizer |
|---|---|---|
| 1 | Cabeçalho e logo | Cores do ufop.br (consistência externa); logo com falhas que o cérebro completa (Gestalt: fechamento) |
| 2 | Início | Uma busca grande e dois botões, "Perdi algo" e "Achei algo" (Hick, Fitts, ponto focal) |
| 3 | Cards em Objetos | Card inteiro clicável, mesmo tamanho, selo com texto e cor |
| 4 | Filtros | Filtros visíveis, "Limpar filtros", contagem de resultados |
| 5 | Publicar | Rótulos mudam conforme Perdi/Encontrei, data futura bloqueada, prévia da foto |
| 6 | Cadastro com senhas diferentes | Erro claro, ao lado do campo |
| 7 | Detalhe → mensagem → "Voltar" | Conversa interna; voltar preserva os filtros |
| 8 | Minha conta → Excluir (e **Cancelar**) | Confirmação com senha e consequências explicadas |
| 9 | Apertar Tab na página | "Pular para o conteúdo" e foco visível |

---

## 2. Affordance

Propriedades de um objeto que **indicam como usá-lo**, sem instruções. Origem em **Gibson (1979)**; levado à IHC por **Norman (1988)**. **Gaver:** affordance não é só visual (pode ser tátil ou sonora).

| Tipo | Definição | No site |
|---|---|---|
| **Percebida** | Existe a ação e há sinal dela | Botões vinho preenchidos; links sublinhados; botão "Escolher foto" com ícone de envio; "Voltar" com seta; campo de busca com exemplo; menu com destaque ao passar o mouse |
| **Escondida** | Existe a ação, mas só aparece com um evento | "Pular para o conteúdo" surge ao apertar Tab; o título do card sublinha ao passar o mouse |
| **Falsa** | Parece que dá para agir, mas não dá | Evitada: o quadro "Sem foto" e os textos informativos não imitam botão |
| **Rejeição correta** | Não há ação e nada sugere que haja | Textos de descrição, rodapé |

---

## 3. Princípios de Norman

| Princípio | Pergunta | No site |
|---|---|---|
| **Visibilidade** | Consigo ver? | Menu sempre à mostra; filtros todos visíveis |
| **Feedback** | O que está fazendo? | "Carregando...", "Publicando...", "Entrando..."; prévia da foto; contagem de resultados |
| **Affordance** | Como uso? | Seção 2 |
| **Mapeamento** | Controle e resultado se relacionam? | Minhas mensagens à direita, as da outra pessoa à esquerda; "Anterior" à esquerda, "Próxima" à direita; seta de voltar aponta para trás |
| **Restrição** | Por que não posso? | Só e-mail da UFOP; data futura bloqueada; categoria em lista; só JPG/PNG/WEBP até 5 MB; só o autor exclui; botão desativado durante o envio |
| **Consistência** | Já vi isso? | Ver abaixo |

**Os 4 tipos de consistência:**
- **Estética:** mesma paleta, cantos e sombras em todas as telas.
- **Funcional:** vermelho sempre indica ação de excluir; vinho preenchido é ação principal.
- **Interna:** mesmos componentes reutilizados (card, campo, aviso, selo).
- **Externa:** identidade do ufop.br; menu no topo; link sublinhado, como no resto da web.

---

## 4. As 10 heurísticas de Nielsen (e Molich)

| # | Heurística | Aplicado | Ainda falta |
|---|---|---|---|
| 1 | Visibilidade do status | Menu marca a página atual; "Carregando/Publicando"; selos Perdido/Encontrado/Resolvido; nº de não lidas na lista de conversas | Aviso de sucesso ao publicar, resolver ou excluir; contador no menu "Mensagens" |
| 2 | Compatibilidade com o mundo real | Português do dia a dia: "Perdi algo", "Onde perdeu?"; datas no formato brasileiro | Erro de rede aparece em inglês |
| 3 | Controle e liberdade | "Voltar"; "Limpar filtros"; "Remover foto"; "Cancelar" e Esc no diálogo; "Reabrir publicação" desfaz o "Resolvido" | Editar publicação; desfazer exclusão |
| 4 | Consistência e padrões | Mesmo layout, cores e componentes | Excluir publicação usa a caixa do navegador, excluir conta usa diálogo próprio |
| 5 | Prevenção de erros | Restrições de entrada; confirmar senha; confirmação antes de excluir; senha para excluir a conta | Avisar ao sair com formulário preenchido; local com sugestões |
| 6 | Reconhecer em vez de lembrar | Categorias em lista; rótulos sempre visíveis; filtros mostram o que foi buscado; a conversa mostra sobre qual objeto é | Sugerir locais do campus |
| 7 | Flexibilidade e eficiência | "Perdi/Achei algo" já abre o formulário marcado; data de hoje preenchida; Enter busca; filtros na URL (dá para favoritar) | Ordenação, atalhos, busca salva |
| 8 | Estética minimalista | Início com uma pergunta, duas ações e só as 3 publicações mais recentes; cards cortam texto longo com "..." | Pouco a mudar |
| 9 | Reconhecer e recuperar erros | Mensagem junto ao campo, em português, dizendo o que corrigir ("A imagem tem X MB. O limite é 5 MB") | Falhas ao resolver, excluir ou enviar mensagem não mostram nada |
| 10 | Ajuda e documentação | Só dicas curtas nos campos e exemplos | **Não há página de ajuda ("Como funciona")** |

**Tempos de resposta (heurística 1):** 0,1 s parece instantâneo; 10 s é o limite de atenção.

---

## 5. Gestalt (os 7 princípios)

| Princípio | No site |
|---|---|
| **Fechamento** | Logo: lupa com o círculo interrompido e "?" |
| **Proximidade** | Rótulo, dica e erro juntos do campo |
| **Similaridade** | Selos iguais para a mesma situação; itens de menu iguais, o ativo se destaca |
| **Região comum** | Cards, caixa de filtros, área "Excluir conta" com borda vermelha |
| **Continuidade** | Grade alinhada; formulário em uma coluna, de cima para baixo |
| **Figura-fundo** | Caixas brancas sobre cinza; fundo escurecido atrás do diálogo |
| **Ponto focal** | Busca grande no início; botão principal em vinho |

---

## 6. Fatores humanos

- **Lei de Fitts** (1954): `T = a + b·log2(2D/W)`. Alvo **maior e mais perto** é mais rápido. → Busca e botões "Perdi/Achei" grandes; card inteiro clicável.
- **Lei de Hick-Hyman** (1952): `T = b·log2(n+1)`. **Mais opções, mais tempo** para decidir. → Duas ações no início; categorias agrupam os objetos.
- **Miller (7±2):** menu principal com 6 itens (no celular entra "Sair", ficando 7).
- **"Não me faça pensar":** o formulário adapta os rótulos ("Onde perdeu?" ou "Onde encontrou?").

---

## 7. Estilos de interação (Aula 12)

| Estilo | No site |
|---|---|
| **Menu** (estrutura linear) | Barra principal, rótulos curtos e distintos |
| **Formulário** | Login, cadastro, publicar, filtros; usa lista e botões de opção para digitar menos |
| **Manipulação direta** | Clicar no próprio card do objeto |
| **WIMP** (janelas, ícones, menus, ponteiro) | Botões, ícones, menu e caixa de diálogo |

- **Ação → objeto:** "Perdi algo" (escolho a ação e depois informo o objeto).
- **Objeto → ação:** abro um objeto e depois escolho contatar, resolver ou excluir.
- **Cuidado:** o chat entre usuários **não** é o estilo "linguagem natural", porque o sistema não interpreta o texto.

---

## 8. Acessibilidade

- Todo campo tem rótulo; erros são ligados ao campo para leitores de tela.
- Navegação por teclado, foco visível e "Pular para o conteúdo".
- **Daltonismo:** laranja (perdido) e verde (encontrado) podem se confundir, por isso o selo **também tem texto**. Cor nunca é a única pista.
- Contraste do texto de exemplo ajustado; animações desligam se o sistema pedir.
- Fotos com texto alternativo; layout responsivo.
- Verificação automática de parte das regras (lint `jsx-a11y`). Isso **não** substitui teste com pessoas.

---

## 9. O que ainda pode melhorar

Análise preliminar feita só sobre o código. **Não é uma avaliação heurística formal**, que exige de 3 a 5 avaliadores. Gravidade estimada.

| Prioridade | Problema | Conceito | Solução |
|---|---|---|---|
| Alta | "Excluir" fica colado em "Marcar como resolvido" | Opostos não devem ser vizinhos (Aula 12); prevenção de erros | Separar e usar diálogo próprio |
| Alta | Falhas ao resolver, excluir ou enviar mensagem são silenciosas; erro de rede em inglês | Nielsen 9 e 2 | Mensagens claras em português |
| Alta | Pouca confirmação de sucesso | Feedback; Nielsen 1 | Aviso "Publicação criada" etc. |
| Média | Não dá para editar a publicação (o servidor já permite) | Nielsen 3 | Tela de edição |
| Média | Sem ajuda | Nielsen 10 | Página "Como funciona" |
| Média | Local em texto livre | Nielsen 5 e 6 | Sugestões de locais do campus |
| Média | Formulário de publicar em um bloco só, valida só no envio | Proximidade; formulários (Aula 12) | Seções "O quê? / Quando e onde? / Foto" e validação ao digitar |
| Média | Perde o que digitou se sair sem querer | Nielsen 5 | Aviso antes de sair |
| Baixa | Menu no topo e alguns botões pequenos no celular | Fitts, zona do polegar | Aumentar alvos |
| Baixa | Sem "mostrar senha" | Prevenção de erros | Botão de olho |

**Dois defeitos encontrados na revisão:**
1. Nos cards, o texto completo de descrição, local e categoria não aparece ao passar o mouse, porque a área clicável cobre esses textos.
2. Em "Publicar", a data de "hoje" é calculada em UTC: depois das 21h (horário de Brasília) o formulário sugere o dia seguinte.

**Métodos da disciplina que ainda não foram feitos:**
- **Personas e mapa de empatia** (Cooper; precisam se basear em pesquisa com usuários reais).
- **Avaliação heurística** com 3 a 5 avaliadores: anotar problema, local e gravidade, associar à heurística e priorizar.
- **Teste de usabilidade** com colegas: "Você perdeu sua carteira, avise no site."

Os testes automatizados do projeto verificam se o código funciona; **não medem usabilidade**.

---

## 10. Perguntas que a professora pode fazer

**Qual a diferença entre affordance e feedback?**
Affordance indica, *antes* da ação, o que posso fazer; feedback mostra, *depois*, o que aconteceu.

**Dê um exemplo de restrição.**
O calendário não deixa escolher data futura: ninguém perde um objeto amanhã.

**Por que não mostrar e-mail ou telefone?**
Privacidade, que faz parte do contexto social de uso.

**Por que o logo é incompleto?**
Princípio do fechamento; a falha também lembra algo "perdido" que se completa.

**Avaliação formativa x somativa?**
Formativa acontece durante o desenvolvimento, para melhorar; somativa no final, para julgar o resultado. Os ajustes que fiz usando o site (cards, upload, botão voltar) foram melhorias iterativas, de caráter formativo, mas informais.

**O que você melhoraria?**
Separar o "Excluir", dar mais feedback de sucesso e erro, permitir edição e criar a ajuda.
