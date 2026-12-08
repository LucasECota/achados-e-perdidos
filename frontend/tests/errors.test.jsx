import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { api } from '../src/api/client.js';
import ConversationPage from '../src/pages/ConversationPage.jsx';

const conversations = vi.hoisted(() => ({ get: vi.fn(), send: vi.fn() }));
vi.mock('../src/api/services.js', () => ({ conversationsApi: conversations }));
vi.mock('../src/contexts/AuthContext.jsx', () => ({ useAuth: () => ({ user: { id: 1 } }) }));

describe('Mensagens de erro', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('falha de rede vira uma mensagem em português', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    await expect(api('/items')).rejects.toThrow('Não foi possível conectar ao servidor');
  });

  it('servidor sem resposta válida também é explicado', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('', { status: 502 })));
    await expect(api('/items')).rejects.toThrow('O servidor não respondeu');
  });

  it('mensagem que não foi enviada avisa e mantém o texto', async () => {
    conversations.get.mockResolvedValue({
      requester: { id: 1, name: 'Ana' },
      item: { id: 7, title: 'Carteira', author: { id: 2, name: 'João' } },
      messages: [],
    });
    conversations.send.mockRejectedValue(new Error('Sem conexão'));
    render(
      <MemoryRouter initialEntries={['/mensagens/3']}>
        <Routes><Route path="/mensagens/:id" element={<ConversationPage />} /></Routes>
      </MemoryRouter>,
    );

    const field = await screen.findByLabelText('Nova mensagem');
    fireEvent.change(field, { target: { value: 'Oi, é minha' } });
    fireEvent.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Mensagem não enviada. Sem conexão');
    expect(field).toHaveValue('Oi, é minha');
  });
});
