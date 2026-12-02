import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { AuthProvider } from '../src/contexts/AuthContext.jsx';
import RegisterPage from '../src/pages/RegisterPage.jsx';

const jsonResponse = (status, body) =>
  Promise.resolve(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));

const renderRegister = () =>
  render(
    <MemoryRouter initialEntries={['/cadastro']}>
      <AuthProvider>
        <Routes>
          <Route path="/cadastro" element={<RegisterPage />} />
          <Route path="/" element={<p>Página inicial</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  );

async function fillForm(user, { password = '123456', confirmPassword = '123456' } = {}) {
  await user.type(screen.getByLabelText('Nome'), 'Maria');
  await user.type(screen.getByLabelText('Email institucional'), 'maria@aluno.ufop.edu.br');
  await user.type(screen.getByLabelText('Senha'), password);
  await user.type(screen.getByLabelText('Confirmar senha'), confirmPassword);
  await user.click(screen.getByRole('button', { name: 'Criar conta' }));
}

describe('RegisterPage', () => {
  it('mostra o exemplo de email dentro do campo', () => {
    renderRegister();
    expect(screen.getByLabelText('Email institucional')).toHaveAttribute('placeholder', 'nome@aluno.ufop.edu.br');
  });

  it('não envia quando as senhas não coincidem e mostra o erro no campo', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const user = userEvent.setup();
    renderRegister();

    await fillForm(user, { confirmPassword: '654321' });

    expect(screen.getByText('As senhas não coincidem')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirmar senha')).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('com senhas iguais, cria a conta enviando só a senha', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(() =>
      jsonResponse(201, { user: { id: 1, name: 'Maria', email: 'maria@aluno.ufop.edu.br' }, token: 'tok' }),
    );
    const user = userEvent.setup();
    renderRegister();

    await fillForm(user);

    expect(await screen.findByText('Página inicial')).toBeInTheDocument();
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toBe('/api/auth/register');
    expect(JSON.parse(options.body)).toEqual({
      name: 'Maria',
      email: 'maria@aluno.ufop.edu.br',
      password: '123456',
    });
  });
});
