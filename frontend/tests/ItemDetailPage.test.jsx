import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';
import ItemDetailPage from '../src/pages/ItemDetailPage.jsx';

const api = vi.hoisted(() => ({ get: vi.fn(), remove: vi.fn(), update: vi.fn() }));
vi.mock('../src/api/services.js', () => ({ itemsApi: api }));
vi.mock('../src/contexts/AuthContext.jsx', () => ({ useAuth: () => ({ user: { id: 1 } }) }));

const item = {
  id: 7, type: 'LOST', status: 'OPEN', title: 'Carteira preta', description: 'Com documentos',
  category: 'Documentos', location: 'Biblioteca', date: '2026-12-01', author: { id: 1, name: 'Ana' },
};

function showModal() { this.open = true; }
function close() { this.open = false; }

function Destination() {
  return <p>lista: {useLocation().state?.message}</p>;
}

const openDialog = async () => {
  render(
    <MemoryRouter initialEntries={['/objetos/7']}>
      <Routes>
        <Route path="/objetos/:id" element={<ItemDetailPage />} />
        <Route path="/minhas-publicacoes" element={<Destination />} />
      </Routes>
    </MemoryRouter>,
  );
  fireEvent.click(await screen.findByRole('button', { name: 'Excluir' }));
};

describe('Excluir publicação', () => {
  beforeEach(() => {
    // O jsdom não abre <dialog> sozinho
    HTMLDialogElement.prototype.showModal = showModal;
    HTMLDialogElement.prototype.close = close;
    api.get.mockResolvedValue(item);
    api.remove.mockReset().mockResolvedValue(null);
  });

  it('pergunta antes e não apaga se cancelar', async () => {
    await openDialog();
    expect(screen.getByRole('dialog', { name: 'Tem certeza que quer excluir?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.remove).not.toHaveBeenCalled();
  });

  it('apaga só depois de confirmar', async () => {
    await openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Sim, excluir' }));
    expect(await screen.findByText('lista: Publicação excluída.')).toBeInTheDocument();
    expect(api.remove).toHaveBeenCalledWith(7);
  });

  it('confirma quando marca como resolvido', async () => {
    api.update.mockResolvedValue({});
    await openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como resolvido' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Publicação marcada como resolvida!');
  });

  it('avisa se marcar como resolvido falhar', async () => {
    api.update.mockRejectedValue(new Error('Sem conexão'));
    await openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Marcar como resolvido' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível alterar a situação. Sem conexão');
  });

  it('avisa se a exclusão falhar', async () => {
    api.remove.mockRejectedValue(new TypeError('Failed to fetch'));
    await openDialog();
    fireEvent.click(screen.getByRole('button', { name: 'Sim, excluir' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível excluir');
  });
});
