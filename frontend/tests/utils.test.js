import { describe, expect, it } from 'vitest';
import { toFieldErrors } from '../src/utils/fieldErrors.js';
import { formatDate, STATUS_LABELS, TYPE_LABELS, dateLimits } from '../src/utils/format.js';

describe('toFieldErrors', () => {
  it('converte os detalhes da API em um objeto por campo', () => {
    const err = { details: [{ field: 'email', message: 'Email inválido' }, { field: 'password', message: 'Curta' }] };
    expect(toFieldErrors(err)).toEqual({ email: 'Email inválido', password: 'Curta' });
  });

  it('devolve objeto vazio quando não há erro', () => {
    expect(toFieldErrors(null)).toEqual({});
    expect(toFieldErrors(new Error('x'))).toEqual({});
  });
});

describe('formatação', () => {
  it('formata a data no padrão brasileiro sem deslocar o dia', () => {
    expect(formatDate('2026-11-28T00:00:00.000Z')).toBe('28/11/2026');
  });

  it('tem rótulos em português', () => {
    expect(TYPE_LABELS).toEqual({ LOST: 'Perdido', FOUND: 'Encontrado' });
    expect(STATUS_LABELS.RESOLVED).toBe('Resolvido');
  });
});

describe('dateLimits', () => {
  it('vai de um ano atrás até hoje, no horário local', () => {
    // 22h: em UTC já seria o dia seguinte no Brasil
    expect(dateLimits(new Date(2026, 11, 8, 22, 0))).toEqual({ min: '2025-12-08', max: '2026-12-08' });
  });
});
