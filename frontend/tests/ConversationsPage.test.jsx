import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ConversationsPage from '../src/pages/ConversationsPage.jsx';

const conversations = vi.hoisted(() => ({ list: vi.fn(), remove: vi.fn() }));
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

    // selector: o nome também aparece no texto da confirmação de exclusão
    expect(await screen.findByText('João Lima', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText('JL')).toBeInTheDocument();
    expect(screen.getByRole('link')).toHaveTextContent('Você: Onde te encontro?');
    expect(screen.getByRole('link')).toHaveAttribute('href', '/mensagens/3');
  });

  it('exclui só depois de confirmar e avisa', async () => {
    const conversation = {
      id: 3,
      requester: { id: 1, name: 'Ana Souza' },
      item: { id: 7, title: 'Chave', type: 'FOUND', author: { id: 2, name: 'João Lima' } },
      lastMessage: { senderId: 2, content: 'Oi', createdAt: '2026-12-08T18:43:00Z' },
      unreadCount: 0,
    };
    conversations.list.mockResolvedValueOnce([conversation]).mockResolvedValue([]);
    conversations.remove.mockResolvedValue(null);
    render(<MemoryRouter><ConversationsPage /></MemoryRouter>);

    fireEvent.click(await screen.findByRole('button', { name: 'Excluir conversa com João Lima' }));
    expect(conversations.remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Sim, excluir' }));

    expect(await screen.findByText('Nenhuma conversa ainda.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Conversa excluída.');
    expect(conversations.remove).toHaveBeenCalledWith(3);
  });
});
