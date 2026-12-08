import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import FormField from '../src/components/FormField.jsx';

describe('FormField', () => {
  it('associa o rótulo ao campo', () => {
    render(<FormField label="Email institucional" type="email" />);
    expect(screen.getByLabelText('Email institucional')).toHaveAttribute('type', 'email');
  });

  it('sem erro, o campo não fica marcado como inválido', () => {
    render(<FormField label="Nome" />);
    expect(screen.getByLabelText('Nome')).toHaveAttribute('aria-invalid', 'false');
  });

  it('anuncia o erro e a dica para leitores de tela', () => {
    render(<FormField label="Senha" hint="Mínimo de 6 caracteres" error="Senha muito curta" />);
    const input = screen.getByLabelText('Senha');

    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Mínimo de 6 caracteres Senha muito curta');
  });

  it('pode ser um select com opções', () => {
    render(
      <FormField label="Categoria" as="select" defaultValue="Chaves">
        <option>Chaves</option>
        <option>Outros</option>
      </FormField>,
    );
    expect(screen.getByLabelText('Categoria')).toHaveValue('Chaves');
  });
});

describe('FormField de senha', () => {
  it('o olho mostra e volta a esconder a senha', () => {
    render(<FormField label="Senha" type="password" defaultValue="segredo1" />);
    const input = screen.getByLabelText('Senha');
    expect(input).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Mostrar senha' }));
    expect(input).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'Ocultar senha' }));
    expect(input).toHaveAttribute('type', 'password');
  });

  it('campos comuns não têm o botão', () => {
    render(<FormField label="Nome" />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
