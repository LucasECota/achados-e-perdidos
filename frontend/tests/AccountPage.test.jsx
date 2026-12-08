import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import AccountPage from '../src/pages/AccountPage.jsx';

const account = vi.hoisted(() => ({ get: vi.fn(), remove: vi.fn() }));
vi.mock('../src/api/services.js', () => ({ accountApi: account }));
vi.mock('../src/contexts/AuthContext.jsx', () => ({ useAuth: () => ({ logout: () => {} }) }));

const advance = (ms) => act(() => vi.advanceTimersByTime(ms));

describe('Excluir conta', () => {
  afterEach(() => vi.useRealTimers());

  it('só libera a confirmação depois de 5 segundos', async () => {
    account.get.mockResolvedValue({
      name: 'Ana', email: 'ana@aluno.ufop.edu.br', createdAt: '2026-12-01T12:00:00Z',
      stats: { lost: 1, found: 0, resolved: 0, conversations: 0 },
    });
    render(<MemoryRouter><AccountPage /></MemoryRouter>);
    const open = await screen.findByRole('button', { name: 'Excluir minha conta' });

    vi.useFakeTimers();
    fireEvent.click(open);
    expect(screen.getByRole('dialog', { name: 'Tem certeza que quer excluir sua conta?' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Excluir conta (5)' })).toBeDisabled();

    for (let second = 0; second < 4; second += 1) advance(1000);
    expect(screen.getByRole('button', { name: 'Excluir conta (1)' })).toBeDisabled();
    advance(1000);
    expect(screen.getByRole('button', { name: 'Excluir conta' })).toBeEnabled();
    expect(account.remove).not.toHaveBeenCalled();
  });
});
