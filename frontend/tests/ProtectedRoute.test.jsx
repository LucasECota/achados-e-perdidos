import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import ProtectedRoute from '../src/components/ProtectedRoute.jsx';

const authState = vi.hoisted(() => ({ user: null, loading: false }));
vi.mock('../src/contexts/AuthContext.jsx', () => ({ useAuth: () => authState }));

const renderApp = () =>
  render(
    <MemoryRouter initialEntries={['/minha-conta']}>
      <Routes>
        <Route path="/login" element={<p>Tela de login</p>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/minha-conta" element={<p>Área restrita</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe('ProtectedRoute', () => {
  it('redireciona para o login quem não está logado', () => {
    Object.assign(authState, { user: null, loading: false });
    renderApp();
    expect(screen.getByText('Tela de login')).toBeInTheDocument();
  });

  it('mostra "Carregando" enquanto restaura a sessão', () => {
    Object.assign(authState, { user: null, loading: true });
    renderApp();
    expect(screen.getByRole('status')).toHaveTextContent('Carregando...');
  });

  it('libera a página para quem está logado', () => {
    Object.assign(authState, { user: { id: 1, name: 'Ana' }, loading: false });
    renderApp();
    expect(screen.getByText('Área restrita')).toBeInTheDocument();
  });
});
