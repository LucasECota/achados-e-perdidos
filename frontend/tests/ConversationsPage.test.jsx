import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ConversationsPage from '../src/pages/ConversationsPage.jsx';

const conversations = vi.hoisted(() => ({ list: vi.fn() }));
vi.mock('../src/api/services.js', () => ({ conversationsApi: conversations }));
vi.mock('../src/contexts/AuthContext.jsx', () => ({ useAuth: () => ({ user: { id: 1 } }) }));

describe('Lista de conversas', () => {
  it('destaca a outra pessoa e marca a última mensagem que foi minha', async () => {
    conversations.list.mockResolvedValue([
      {
        id: 3,
        requester: { id: 1, name: 'Ana Souza' },
        item: { id: 7, title: 'Chave', type: 'FOUND', author: { id: 2, name: 'João Lima' } },
        lastMessage: { senderId: 1, content: 'Onde te encontro?', createdAt: '2026-12-08T18:43:00Z' },
        unreadCount: 0,
      },
    ]);
    render(<MemoryRouter><ConversationsPage /></MemoryRouter>);

    expect(await screen.findByText('João Lima')).toBeInTheDocument();
    expect(screen.getByText('JL')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveTextContent('Você: Onde te encontro?');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/mensagens/3');
  });
});
