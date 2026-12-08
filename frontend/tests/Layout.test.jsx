import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import Layout from '../src/components/Layout.jsx';

const authState = vi.hoisted(() => ({ user: null, logout: () => {} }));
vi.mock('../src/contexts/AuthContext.jsx', () => ({ useAuth: () => authState }));

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="*" element={<Layout />} />
      </Routes>
    </MemoryRouter>,
  );

const menu = () => within(screen.getByRole('navigation', { name: 'Principal' }));
const activeLinks = () =>
  menu()
    .getAllByRole('link')
    .filter((a) => a.getAttribute('aria-current') === 'page')
    .map((a) => a.textContent);

describe('Layout', () => {
  beforeEach(() => {
    authState.user = { id: 1, name: 'Ana Souza', email: 'ana@aluno.ufop.edu.br' };
  });

  it('mostra o nome da UFOP e o primeiro nome do usuário', () => {
    renderAt('/');
    expect(screen.getByText('Universidade Federal de Ouro Preto')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Olá, Ana/ })).toHaveAttribute('href', '/minha-conta');
  });

  it('"Minha conta" vem logo depois de "Mensagens" no menu', () => {
    renderAt('/');
    const labels = menu().getAllByRole('link').map((a) => a.textContent);
    expect(labels).toEqual(['Início', 'Objetos', 'Publicar', 'Minhas publicações', 'Mensagens', 'Minha conta']);
  });

  // Regressão: ao abrir "Publicar", o link "Objetos" também ficava ativo
  it.each([
    ['/', ['Início']],
    ['/objetos', ['Objetos']],
    ['/objetos/novo', ['Publicar']],
    ['/mensagens/3', ['Mensagens']],
    ['/minha-conta', ['Minha conta']],
  ])('em %s destaca apenas %j', (path, expected) => {
    renderAt(path);
    expect(activeLinks()).toEqual(expected);
  });

  it('sem login, mostra apenas Entrar e Criar conta', () => {
    authState.user = null;
    renderAt('/login');
    const labels = menu().getAllByRole('link').map((a) => a.textContent);
    expect(labels).toEqual(['Entrar', 'Criar conta']);
  });

  it('o botão Menu abre e fecha o menu do celular', () => {
    renderAt('/');
    const button = screen.getByRole('button', { name: 'Menu' });
    expect(button).toHaveAttribute('aria-expanded', 'false');

    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveTextContent('Fechar');

    fireEvent.keyDown(button, { key: 'Escape' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('o menu do celular fecha ao escolher uma página', () => {
    renderAt('/');
    fireEvent.click(screen.getByRole('button', { name: 'Menu' }));
    fireEvent.click(menu().getByRole('link', { name: 'Objetos' }));
    expect(screen.getByRole('button', { name: 'Menu' })).toHaveAttribute('aria-expanded', 'false');
  });

  it('tem link para pular direto ao conteúdo', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: 'Pular para o conteúdo' })).toHaveAttribute('href', '#conteudo');
    expect(document.getElementById('conteudo').tagName).toBe('MAIN');
  });
});
