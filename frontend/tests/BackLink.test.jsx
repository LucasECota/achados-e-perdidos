import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Link, MemoryRouter, Route, Routes, useLocation } from 'react-router';
import BackLink from '../src/components/BackLink.jsx';

function Where() {
  const { pathname, search } = useLocation();
  return <p data-testid="url">{pathname + search}</p>;
}

const renderApp = (initialEntries, backLink = <BackLink fallback="/objetos" />) =>
  render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1}>
      <Routes>
        <Route path="/objetos/:id" element={backLink} />
        <Route path="/objetos" element={<Link to="/objetos/1">Abrir item</Link>} />
        <Route path="*" element={null} />
      </Routes>
      <Where />
    </MemoryRouter>,
  );

describe('BackLink', () => {
  it('é um link com o texto "Voltar" e o destino padrão', () => {
    renderApp(['/objetos/1']);
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/objetos');
  });

  it('volta para a página anterior, mantendo os filtros da busca', async () => {
    const user = userEvent.setup();
    renderApp(['/objetos?q=chave&type=FOUND']);

    await user.click(screen.getByRole('link', { name: 'Abrir item' }));
    expect(screen.getByTestId('url')).toHaveTextContent('/objetos/1');

    await user.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(screen.getByTestId('url')).toHaveTextContent('/objetos?q=chave&type=FOUND');
  });

  it('sem histórico no site (link aberto direto), vai para o destino padrão', async () => {
    const user = userEvent.setup();
    renderApp(['/objetos/1']);

    await user.click(screen.getByRole('link', { name: 'Voltar' }));
    expect(screen.getByTestId('url')).toHaveTextContent(/^\/objetos$/);
  });

  it('com historyBack={false}, vai sempre para o destino fixo', async () => {
    const user = userEvent.setup();
    renderApp(
      ['/inicio', '/objetos/1'],
      <BackLink fallback="/mensagens" historyBack={false}>Todas as conversas</BackLink>,
    );

    await user.click(screen.getByRole('link', { name: 'Todas as conversas' }));
    expect(screen.getByTestId('url')).toHaveTextContent('/mensagens');
  });
});
