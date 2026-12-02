import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthProvider } from '../src/contexts/AuthContext.jsx';
import LoginPage from '../src/pages/LoginPage.jsx';

const jsonResponse = (status, body) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

const renderLogin = () =>
  render(
    <MemoryRouter initialEntries={['/login']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/" element={<p>Página inicial</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

describe('LoginPage', () => {
  it('faz login, guarda o token e vai para a página inicial', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      jsonResponse(200, { user: { id: 1, name: 'Ana', email: 'ana@aluno.ufop.edu.br' }, token: 'tok123' }),
    );
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email institucional'), 'ana@aluno.ufop.edu.br');
    await user.type(screen.getByLabelText('Senha'), '123456');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Página inicial')).toBeInTheDocument();
    expect(localStorage.getItem('ap_token')).toBe('tok123');

    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/login');
    expect(JSON.parse(options.body)).toEqual({ email: 'ana@aluno.ufop.edu.br', password: '123456' });
  });

  it('mostra a mensagem de erro da API em um alerta', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() => jsonResponse(401, { error: 'Email ou senha incorretos' }));
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email institucional'), 'ana@aluno.ufop.edu.br');
    await user.type(screen.getByLabelText('Senha'), 'errada');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou senha incorretos');
    expect(localStorage.getItem('ap_token')).toBeNull();
  });

  it('mostra o erro de validação junto do campo', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      jsonResponse(400, { error: 'Dados inválidos', details: [{ field: 'email', message: 'Email inválido' }] }),
    );
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByLabelText('Email institucional'), 'xx');
    await user.type(screen.getByLabelText('Senha'), '1');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Email inválido')).toBeInTheDocument();
    expect(screen.getByLabelText('Email institucional')).toHaveAttribute('aria-invalid', 'true');
  });
});
