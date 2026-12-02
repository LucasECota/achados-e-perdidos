import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ImageUpload from '../src/components/ImageUpload.jsx';

const image = (name = 'carteira.png', type = 'image/png', size = 2048) =>
  new File([new Uint8Array(size)], name, { type });

beforeEach(() => {
  // jsdom não implementa URLs de objeto
  URL.createObjectURL = vi.fn(() => 'blob:previa');
  URL.revokeObjectURL = vi.fn();
});

const setup = () => {
  // applyAccept: false deixa o teste enviar arquivos fora do "accept", como um usuário poderia
  const user = userEvent.setup({ applyAccept: false });
  render(<ImageUpload />);
  return { user, input: screen.getByLabelText('Foto (opcional)') };
};

describe('ImageUpload', () => {
  it('mostra um botão para escolher a foto, ligado ao campo de arquivo', () => {
    const { input } = setup();
    expect(screen.getByText('Escolher foto').closest('label')).toHaveAttribute('for', input.id);
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAttribute('name', 'image');
    expect(screen.getByText('Nenhuma foto selecionada')).toBeInTheDocument();
  });

  it('ao escolher uma imagem, mostra o nome, o tamanho e a prévia', async () => {
    const { user, input } = setup();
    await user.upload(input, image());

    expect(screen.getByText('carteira.png (2 KB)')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Pré-visualização da foto escolhida' })).toHaveAttribute('src', 'blob:previa');
    expect(screen.getByText('Trocar foto')).toBeInTheDocument();
    expect(input.files).toHaveLength(1);
  });

  it('recusa arquivo que não é imagem', async () => {
    const { user, input } = setup();
    await user.upload(input, image('notas.pdf', 'application/pdf'));

    expect(screen.getByText(/Formato não aceito/)).toBeInTheDocument();
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input.value).toBe('');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('recusa imagem maior que 5 MB', async () => {
    const { user, input } = setup();
    await user.upload(input, image('grande.jpg', 'image/jpeg', 6 * 1024 * 1024));

    expect(screen.getByText('A imagem tem 6.0 MB. O limite é 5 MB.')).toBeInTheDocument();
    expect(input.value).toBe('');
  });

  it('"Remover foto" limpa a seleção', async () => {
    const { user, input } = setup();
    await user.upload(input, image());
    await user.click(screen.getByRole('button', { name: 'Remover foto' }));

    expect(input.value).toBe('');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Nenhuma foto selecionada')).toBeInTheDocument();
  });
});
