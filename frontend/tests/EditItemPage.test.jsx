import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { createMemoryRouter, Link, RouterProvider, useLocation } from 'react-router';
import EditItemPage from '../src/pages/EditItemPage.jsx';
import { dateLimits } from '../src/utils/format.js';

const api = vi.hoisted(() => ({ get: vi.fn(), update: vi.fn(), categories: vi.fn() }));
const auth = vi.hoisted(() => ({ user: { id: 1 } }));
vi.mock('../src/api/services.js', () => ({ itemsApi: api }));
vi.mock('../src/contexts/AuthContext.jsx', () => ({ useAuth: () => auth }));

const item = {
  id: 7, type: 'FOUND', status: 'OPEN', title: 'Carteira preta', description: 'Com documentos',
  category: 'Documentos', location: 'Biblioteca', date: '2026-12-01T00:00:00.000Z',
  imageUrl: '/uploads/carteira.jpg', author: { id: 1, name: 'Ana' },
};

function Detail() {
  return <p>detalhe: {useLocation().state?.message}</p>;
}

const renderPage = () => {
  const router = createMemoryRouter(
    [
      { path: '/objetos/:id', element: <Detail /> },
      { path: '/objetos/:id/editar', element: <><Link to="/">menu</Link><EditItemPage /></> },
      { path: '/', element: <p>início</p> },
    ],
    { initialEntries: ['/objetos/7/editar'] },
  );
  return render(<RouterProvider router={router} />);
};

const typeTitle = async (value) => {
  await screen.findByRole('option', { name: 'Documentos' });
  // Garante que o useBlocker já se registrou (ele faz isso em efeitos)
  await act(async () => {});
  fireEvent.change(screen.getByLabelText('Nome do objeto'), { target: { value } });
};

describe('Editar publicação', () => {
  beforeEach(() => {
    auth.user = { id: 1 };
    api.get.mockResolvedValue(item);
    api.categories.mockResolvedValue(['Chaves', 'Documentos']);
    api.update.mockReset().mockResolvedValue(item);
  });

  it('abre com os dados atuais já preenchidos', async () => {
    renderPage();
    expect(await screen.findByLabelText('Nome do objeto')).toHaveValue('Carteira preta');
    await screen.findByRole('option', { name: 'Documentos' });
    expect(screen.getByLabelText('Categoria')).toHaveValue('Documentos');
    expect(screen.getByLabelText('Data em que encontrou')).toHaveValue('2026-12-01');
    // O calendário não deixa escolher fora do último ano
    expect(screen.getByLabelText('Data em que encontrou')).toHaveAttribute('min', dateLimits().min);
    expect(screen.getByLabelText('Data em que encontrou')).toHaveAttribute('max', dateLimits().max);
    expect(screen.getByRole('radio', { name: 'Encontrei um objeto' })).toBeChecked();
    expect(screen.getByRole('img', { name: 'Foto atual da publicação' })).toBeInTheDocument();
  });

  it('salva as alterações sem reenviar a foto e confirma', async () => {
    renderPage();
    await screen.findByRole('option', { name: 'Documentos' });
    fireEvent.change(screen.getByLabelText('Nome do objeto'), { target: { value: 'Carteira marrom' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(await screen.findByText('detalhe: Alterações salvas!')).toBeInTheDocument();
    const [id, formData] = api.update.mock.calls[0];
    expect(id).toBe(7);
    expect(formData.get('title')).toBe('Carteira marrom');
    expect(formData.get('category')).toBe('Documentos');
    expect(formData.has('image')).toBe(false);
  });

  it('avisa antes de sair com alterações e deixa continuar sem perder nada', async () => {
    renderPage();
    await typeTitle('Carteira marrom');
    fireEvent.click(screen.getByRole('link', { name: 'menu' }));

    expect(await screen.findByRole('dialog', { name: 'Sair sem salvar?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Continuar preenchendo' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Nome do objeto')).toHaveValue('Carteira marrom');
  });

  it('sai se a pessoa escolher descartar', async () => {
    renderPage();
    await typeTitle('Carteira marrom');
    fireEvent.click(screen.getByRole('link', { name: 'menu' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Sair e descartar' }));
    expect(await screen.findByText('início')).toBeInTheDocument();
  });

  it('sem alterações, sai direto', async () => {
    renderPage();
    await screen.findByRole('option', { name: 'Documentos' });
    fireEvent.click(screen.getByRole('link', { name: 'menu' }));
    expect(await screen.findByText('início')).toBeInTheDocument();
  });

  it('quem não é o autor é mandado para a publicação', async () => {
    auth.user = { id: 2 };
    renderPage();
    expect(await screen.findByText(/detalhe:/)).toBeInTheDocument();
  });
});
