import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import ItemCard from '../src/components/ItemCard.jsx';

const item = {
  id: 7,
  type: 'FOUND',
  status: 'OPEN',
  title: 'Chave com chaveiro vermelho',
  description: 'Molho com 3 chaves',
  category: 'Chaves',
  location: 'Restaurante Universitário',
  date: '2026-11-30T00:00:00.000Z',
  imageUrl: '/uploads/chave.png',
};

const renderCard = (props) =>
  render(
    <MemoryRouter>
      <ItemCard item={{ ...item, ...props }} />
    </MemoryRouter>,
  );

describe('ItemCard', () => {
  it('mostra as informações e leva ao detalhe', () => {
    renderCard();
    expect(screen.getByRole('link', { name: item.title })).toHaveAttribute('href', '/objetos/7');
    expect(screen.getByText('Encontrado')).toBeInTheDocument();
    expect(screen.getByText('Restaurante Universitário')).toBeInTheDocument();
    expect(screen.getByText('30/11/2026')).toBeInTheDocument();
  });

  it('a foto tem texto alternativo', () => {
    renderCard();
    expect(screen.getByRole('img', { name: `Foto: ${item.title}` })).toHaveAttribute('src', '/uploads/chave.png');
  });

  it('sem foto, não mostra imagem', () => {
    renderCard({ imageUrl: null });
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('textos longos ficam em uma linha, com o texto completo disponível', () => {
    const description = 'Carteira preta com documentos, cartões, uma nota de 20 reais e uma foto 3x4';
    renderCard({ description });
    const p = screen.getByText(description);
    expect(p).toHaveClass('truncate');
    expect(p).toHaveAttribute('title', description);
  });

  it('marca itens resolvidos', () => {
    renderCard({ status: 'RESOLVED' });
    expect(screen.getByText('Resolvido')).toBeInTheDocument();
  });
});
